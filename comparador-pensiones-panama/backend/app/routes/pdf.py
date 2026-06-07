from fastapi import APIRouter, File, HTTPException, UploadFile

from app.services.pdf_extractor import PdfExtractionError, extract_pdf_data


router = APIRouter(prefix="/api/pdf", tags=["pdf"])

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024


@router.post("/extract")
async def extract_pdf(file: UploadFile = File(...)):
    if file.content_type not in {"application/pdf", "application/x-pdf"}:
        raise HTTPException(status_code=400, detail="El archivo debe ser un PDF.")

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="El archivo debe tener extension .pdf.")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="El archivo PDF esta vacio.")

    if not content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="El archivo no parece ser un PDF valido.")

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="El PDF supera el limite de 10 MB.")

    try:
        return extract_pdf_data(content)
    except PdfExtractionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="No se pudo procesar el PDF. Intenta nuevamente.",
        ) from exc
