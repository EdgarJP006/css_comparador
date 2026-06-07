import re
import tempfile
from pathlib import Path
from typing import Any

import pdfplumber


class PdfExtractionError(Exception):
    """Error esperado durante la extraccion del PDF."""


def extract_pdf_data(pdf_content: bytes) -> dict[str, Any]:
    with tempfile.TemporaryDirectory(prefix="css_pdf_") as temp_dir:
        pdf_path = Path(temp_dir) / "aporte-css.pdf"

        try:
            pdf_path.write_bytes(pdf_content)
            text, tables = _read_pdf(pdf_path)
            if not text.strip() and not tables:
                raise PdfExtractionError("No se encontro texto legible en el PDF.")

            return {
                "personalData": {
                    "fullName": _find_full_name(text),
                    "nationalId": _find_national_id(text),
                    "birthDate": _find_birth_date(text),
                },
                "contributions": {
                    "reportedQuotasTotal": _find_reported_quotas(text),
                    "reportedSalariesTotal": _find_reported_salaries_total(text),
                    "salaryByYear": _find_salary_by_year(text, tables),
                },
                "metadata": {
                    "source": "pdf",
                    "confidence": "low",
                    "message": "Revise y corrija los datos extraidos antes de usarlos.",
                },
            }
        except PdfExtractionError:
            raise
        except Exception as exc:
            raise PdfExtractionError("No se pudo leer el PDF cargado.") from exc
        finally:
            if pdf_path.exists():
                pdf_path.unlink(missing_ok=True)


def _read_pdf(pdf_path: Path) -> tuple[str, list[list[list[str | None]]]]:
    pages_text: list[str] = []
    tables: list[list[list[str | None]]] = []

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            pages_text.append(page.extract_text() or "")
            for table in page.extract_tables() or []:
                tables.append(table)

    return "\n".join(pages_text), tables


def _find_full_name(text: str) -> str | None:
    patterns = [
        r"(?:nombre(?:\s+completo)?|asegurado)\s*:?\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s,.'-]{5,})",
        r"(?:trabajador|cotizante)\s*:?\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s,.'-]{5,})",
    ]
    return _first_text_match(text, patterns)


def _find_national_id(text: str) -> str | None:
    patterns = [
        r"(?:cedula|c[eé]dula|identificaci[oó]n)\s*:?\s*([A-Z0-9]{1,3}-\d{1,4}-\d{1,6})",
        r"\b(PE-\d{1,4}-\d{1,6}|E-\d{1,4}-\d{1,6}|N-\d{1,4}-\d{1,6})\b",
    ]
    return _first_text_match(text, patterns)


def _find_birth_date(text: str) -> str | None:
    patterns = [
        r"(?:fecha\s+de\s+nacimiento|nacimiento)\s*:?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})",
        r"(?:fecha\s+de\s+nacimiento|nacimiento)\s*:?\s*(\d{4}-\d{2}-\d{2})",
    ]
    return _first_text_match(text, patterns)


def _find_reported_quotas(text: str) -> int | None:
    patterns = [
        r"(?:total\s+de\s+cuotas|cuotas\s+reportadas|total\s+cuotas)\s*:?\s*(\d{1,4})",
        r"(?:cuotas)\s*:?\s*(\d{1,4})",
    ]
    value = _first_text_match(text, patterns)
    return int(value) if value else None


def _find_reported_salaries_total(text: str) -> float | None:
    patterns = [
        r"(?:total\s+de\s+salarios|salarios\s+reportados|total\s+salarios)\s*:?\s*B?/?.?\s*([\d,]+(?:\.\d{2})?)",
    ]
    value = _first_text_match(text, patterns)
    return _to_float(value) if value else None


def _find_salary_by_year(text: str, tables: list[list[list[str | None]]]) -> list[dict[str, int | float]]:
    from_tables = _salary_rows_from_tables(tables)
    if from_tables:
        return from_tables

    rows: list[dict[str, int | float]] = []
    for match in re.finditer(r"\b(19\d{2}|20\d{2})\b[^\n\d]{0,20}([\d,]+(?:\.\d{2})?)", text):
        year = int(match.group(1))
        amount = _to_float(match.group(2))
        if amount is not None:
            rows.append({"year": year, "salary": amount})

    return _dedupe_salary_rows(rows)


def _salary_rows_from_tables(tables: list[list[list[str | None]]]) -> list[dict[str, int | float]]:
    rows: list[dict[str, int | float]] = []

    for table in tables:
        for row in table:
            cells = [str(cell or "").strip() for cell in row]
            row_text = " ".join(cells)
            year_match = re.search(r"\b(19\d{2}|20\d{2})\b", row_text)
            if not year_match:
                continue

            amounts = [_to_float(value) for value in cells]
            amounts = [value for value in amounts if value is not None]
            if amounts:
                rows.append({"year": int(year_match.group(1)), "salary": max(amounts)})

    return _dedupe_salary_rows(rows)


def _dedupe_salary_rows(rows: list[dict[str, int | float]]) -> list[dict[str, int | float]]:
    by_year: dict[int, float] = {}
    for row in rows:
        year = int(row["year"])
        salary = float(row["salary"])
        by_year[year] = max(by_year.get(year, 0), salary)

    return [{"year": year, "salary": salary} for year, salary in sorted(by_year.items())]


def _first_text_match(text: str, patterns: list[str]) -> str | None:
    normalized_text = _strip_accents_for_regex(text)
    for pattern in patterns:
        match = re.search(pattern, normalized_text, flags=re.IGNORECASE)
        if match:
            return _clean_value(match.group(1))
    return None


def _strip_accents_for_regex(text: str) -> str:
    replacements = str.maketrans("ÁÉÍÓÚáéíóú", "AEIOUaeiou")
    return text.translate(replacements)


def _clean_value(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip(" :.-\n\t")


def _to_float(value: str | None) -> float | None:
    if not value:
        return None
    cleaned = re.sub(r"[^\d.]", "", value.replace(",", ""))
    if not cleaned:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None
