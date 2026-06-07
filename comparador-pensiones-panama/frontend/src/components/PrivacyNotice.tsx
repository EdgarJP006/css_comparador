import { ShieldCheck } from "lucide-react";

export function PrivacyNotice() {
  return (
    <section className="privacy-notice">
      <ShieldCheck size={20} />
      <p>
        Este sistema no almacena tu PDF ni tus datos personales. El archivo se procesa
        temporalmente y se elimina al finalizar.
      </p>
    </section>
  );
}
