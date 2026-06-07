import { Upload } from "lucide-react";
import type { ChangeEvent } from "react";

type UploadPdfProps = {
  isLoading: boolean;
  onUpload: (file: File) => void;
};

export function UploadPdf({ isLoading, onUpload }: UploadPdfProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      onUpload(file);
      event.target.value = "";
    }
  }

  return (
    <div className="upload-box">
      <div>
        <h2>Subir PDF CSS</h2>
        <p>Selecciona un PDF de aportaciones para extraer una vista previa editable.</p>
      </div>
      <label className="upload-button">
        <Upload size={18} />
        <span>{isLoading ? "Procesando..." : "Seleccionar PDF"}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={isLoading}
          onChange={handleChange}
        />
      </label>
    </div>
  );
}
