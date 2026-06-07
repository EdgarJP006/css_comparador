import { useMemo, useState } from "react";
import type { ExtractedData, ProjectionInput } from "../types";

type ProjectionFormProps = {
  data: ExtractedData | null;
  onSubmit: (values: ProjectionInput) => void;
};

export function ProjectionForm({ data, onSubmit }: ProjectionFormProps) {
  const latestSalary = useMemo(() => {
    const rows = data?.contributions.salaryByYear ?? [];
    return rows.length ? rows[rows.length - 1].salary / 12 : 0;
  }, [data]);

  const [values, setValues] = useState<ProjectionInput>({
    currentMonthlySalary: 0,
    annualGrowth: 2,
    retirementAge: 62,
    currentQuotas: 0,
  });

  function setNumber(field: keyof ProjectionInput, value: string) {
    setValues((current) => ({
      ...current,
      [field]: Number(value),
    }));
  }

  function applyExtractedDefaults() {
    setValues((current) => ({
      ...current,
      currentMonthlySalary: latestSalary,
      currentQuotas: data?.contributions.reportedQuotasTotal ?? 0,
    }));
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(values);
      }}
    >
      <div className="section-title">
        <h2>Proyeccion basica</h2>
        <button type="button" className="text-button" onClick={applyExtractedDefaults} disabled={!data}>
          Usar extraidos
        </button>
      </div>

      <div className="form-grid">
        <label>
          Salario mensual actual
          <input
            type="number"
            min="0"
            step="0.01"
            value={values.currentMonthlySalary}
            onChange={(event) => setNumber("currentMonthlySalary", event.target.value)}
          />
        </label>
        <label>
          Crecimiento anual (%)
          <input
            type="number"
            step="0.1"
            value={values.annualGrowth}
            onChange={(event) => setNumber("annualGrowth", event.target.value)}
          />
        </label>
        <label>
          Edad de retiro
          <input
            type="number"
            min="0"
            value={values.retirementAge}
            onChange={(event) => setNumber("retirementAge", event.target.value)}
          />
        </label>
        <label>
          Cuotas actuales
          <input
            type="number"
            min="0"
            value={values.currentQuotas}
            onChange={(event) => setNumber("currentQuotas", event.target.value)}
          />
        </label>
      </div>

      <button className="primary-button" type="submit">
        Preparar comparacion
      </button>
    </form>
  );
}
