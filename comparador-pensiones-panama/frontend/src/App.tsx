import { useState } from "react";
import { Calculator } from "lucide-react";
import { extractPdf } from "./api";
import { ExtractedDataPreview } from "./components/ExtractedDataPreview";
import { PrivacyNotice } from "./components/PrivacyNotice";
import { ProjectionForm } from "./components/ProjectionForm";
import { ResultsPlaceholder } from "./components/ResultsPlaceholder";
import { UploadPdf } from "./components/UploadPdf";
import { calculateProjection } from "./projections";
import type { ExtractedData, ProjectionInput, ProjectionResult } from "./types";

export function App() {
  const [data, setData] = useState<ExtractedData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projection, setProjection] = useState<ProjectionResult | null>(null);

  async function handleUpload(file: File) {
    setIsLoading(true);
    setError(null);
    setProjection(null);

    try {
      const extracted = await extractPdf(file);
      setData(extracted);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Ocurrio un error inesperado.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleProjectionSubmit(values: ProjectionInput) {
    setProjection(calculateProjection(values));
  }

  return (
    <main className="app-shell">
      <section className="app-header">
        <div>
          <p className="eyebrow">Primera version</p>
          <h1>Comparador de Pensiones Panama</h1>
          <p className="subtitle">
            Carga tu PDF de aportaciones CSS, revisa los datos detectados y prepara
            una proyeccion editable sin guardar informacion personal.
          </p>
        </div>
        <div className="header-icon" aria-hidden="true">
          <Calculator size={32} />
        </div>
      </section>

      <PrivacyNotice />

      <div className="workspace">
        <section className="panel">
          <UploadPdf onUpload={handleUpload} isLoading={isLoading} />
          {error && <div className="error-box">{error}</div>}
        </section>

        <section className="panel">
          <ExtractedDataPreview data={data} onChange={setData} />
        </section>

        <section className="panel">
          <ProjectionForm data={data} onSubmit={handleProjectionSubmit} />
        </section>

        <section className="panel">
          <ResultsPlaceholder projection={projection} />
        </section>
      </div>
    </main>
  );
}
