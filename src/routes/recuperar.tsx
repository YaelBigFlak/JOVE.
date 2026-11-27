import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/recuperar")({
  head: () => meta("Recuperar acceso", "Restablece el acceso seguro a la administración JOVE."),
  component: Reset,
});
function Reset() {
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(!!session);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <div className="container-jove auth-box">
      <h1>Recupera tu acceso</h1>
      {ready ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.updateUser({ password });
            setBusy(false);
            setMessage(
              error ? error.message : "Contraseña actualizada. Ya puedes volver a administración.",
            );
          }}
        >
          <label className="form-label">
            Nueva contraseña
            <input
              className="field"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy}>
            Guardar contraseña
          </Button>
        </form>
      ) : (
        <p className="message mt-5">
          Abre el enlace de recuperación que recibiste por correo para continuar.
        </p>
      )}
      {message && (
        <p className="message mt-5" role="status">
          {message}
        </p>
      )}
      <Button asChild variant="link" className="mt-5">
        <Link to="/admin">Volver a administración</Link>
      </Button>
    </div>
  );
}
