import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/seguimiento")({
  head: () =>
    meta(
      "Seguimiento de pedido",
      "Consulta el estado y la guía de envío de tu pedido JOVE con tu folio y correo.",
    ),
  component: Tracking,
});
function Tracking() {
  const [folio, setFolio] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ folio: string; status: string; tracking: string } | null>(
    null,
  );
  return (
    <div className="container-jove content-page">
      <PackageSearch className="text-primary mb-5" size={30} />
      <h1>Tu ritual está en camino</h1>
      <p>Consulta tu pedido con el folio y el correo utilizado al comprar.</p>
      <form
        className="form-grid mt-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMessage("");
          setResult(null);
          const { data, error } = await supabase.rpc("track_order", {
            _folio: folio.trim().toUpperCase(),
            _email: email.trim(),
          });
          setBusy(false);
          const row = data?.[0];
          if (error || !row) {
            setMessage("No encontramos un pedido con esos datos. Verifica tu folio y correo.");
            return;
          }
          setResult(row);
        }}
      >
        <label className="form-label">
          Folio de pedido
          <input
            className="field"
            required
            value={folio}
            onChange={(e) => setFolio(e.target.value)}
            placeholder="JV-…"
          />
        </label>
        <label className="form-label">
          Correo electrónico
          <input
            type="email"
            className="field"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy}>
          {busy ? "Consultando…" : "Consultar mi pedido"}
        </Button>
      </form>
      {message && (
        <p className="error-message" role="status">
          {message}
        </p>
      )}
      {result && (
        <div className="message mt-8">
          <strong>{result.folio}</strong>
          <p>Estado: {result.status}</p>
          <p>Guía: {result.tracking || "Aún no asignada"}</p>
        </div>
      )}
    </div>
  );
}
