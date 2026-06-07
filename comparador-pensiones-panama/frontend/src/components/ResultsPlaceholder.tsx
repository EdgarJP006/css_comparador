import type { ProjectionResult } from "../types";

type ResultsPlaceholderProps = {
  projection: ProjectionResult | null;
};

const labels = {
  sebd: "SEBD",
  mixto: "Sistema Mixto",
  sucgs: "SUCGS",
};

export function ResultsPlaceholder({ projection }: ResultsPlaceholderProps) {
  return (
    <div>
      <h2>Resultados</h2>
      {!projection ? (
        <p className="helper-text">Completa la proyeccion para preparar la comparacion.</p>
      ) : (
        <div className="result-grid">
          {Object.entries(projection).map(([key, value]) => (
            <div className="result-card" key={key}>
              <strong>{labels[key as keyof typeof labels]}</strong>
              <span>{value.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
