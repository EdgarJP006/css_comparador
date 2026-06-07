import type { ExtractedData } from "../types";

type ExtractedDataPreviewProps = {
  data: ExtractedData | null;
  onChange: (data: ExtractedData) => void;
};

export function ExtractedDataPreview({ data, onChange }: ExtractedDataPreviewProps) {
  if (!data) {
    return (
      <div className="empty-state">
        <h2>Vista previa editable</h2>
        <p>Los datos extraidos apareceran aqui despues de subir el PDF.</p>
      </div>
    );
  }

  function updatePersonal(field: keyof ExtractedData["personalData"], value: string) {
    if (!data) return;
    onChange({
      ...data,
      personalData: {
        ...data.personalData,
        [field]: value || null,
      },
    });
  }

  function updateContribution(
    field: "reportedQuotasTotal" | "reportedSalariesTotal",
    value: string,
  ) {
    if (!data) return;
    onChange({
      ...data,
      contributions: {
        ...data.contributions,
        [field]: value === "" ? null : Number(value),
      },
    });
  }

  function updateSalaryRow(index: number, field: "year" | "salary", value: string) {
    if (!data) return;
    const nextRows = data.contributions.salaryByYear.map((row, rowIndex) =>
      rowIndex === index ? { ...row, [field]: Number(value) } : row,
    );

    onChange({
      ...data,
      contributions: {
        ...data.contributions,
        salaryByYear: nextRows,
      },
    });
  }

  return (
    <div>
      <div className="section-title">
        <h2>Vista previa editable</h2>
        <span>{data.metadata.confidence}</span>
      </div>
      <p className="helper-text">{data.metadata.message}</p>

      <div className="form-grid">
        <label>
          Nombre completo
          <input
            value={data.personalData.fullName ?? ""}
            onChange={(event) => updatePersonal("fullName", event.target.value)}
          />
        </label>
        <label>
          Cedula
          <input
            value={data.personalData.nationalId ?? ""}
            onChange={(event) => updatePersonal("nationalId", event.target.value)}
          />
        </label>
        <label>
          Fecha de nacimiento
          <input
            value={data.personalData.birthDate ?? ""}
            onChange={(event) => updatePersonal("birthDate", event.target.value)}
          />
        </label>
        <label>
          Total de cuotas
          <input
            type="number"
            min="0"
            value={data.contributions.reportedQuotasTotal ?? ""}
            onChange={(event) => updateContribution("reportedQuotasTotal", event.target.value)}
          />
        </label>
        <label>
          Total de salarios
          <input
            type="number"
            min="0"
            step="0.01"
            value={data.contributions.reportedSalariesTotal ?? ""}
            onChange={(event) => updateContribution("reportedSalariesTotal", event.target.value)}
          />
        </label>
      </div>

      <div className="salary-table">
        <h3>Salarios por ano</h3>
        {data.contributions.salaryByYear.length === 0 ? (
          <p className="helper-text">No se detectaron filas de salario por ano.</p>
        ) : (
          <div className="table-grid">
            <strong>Ano</strong>
            <strong>Salario</strong>
            {data.contributions.salaryByYear.map((row, index) => (
              <div className="table-row" key={`${row.year}-${index}`}>
                <input
                  type="number"
                  value={row.year}
                  onChange={(event) => updateSalaryRow(index, "year", event.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.salary}
                  onChange={(event) => updateSalaryRow(index, "salary", event.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
