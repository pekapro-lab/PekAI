import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn, signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const { user, isPending } = useCurrentUserState();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(providerId: string) {
    setError(null);
    setBusy(providerId);
    try {
      await signIn(providerId, { callbackURL: "/login", errorCallbackURL: "/login?error=1" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar sesión");
    } finally {
      setBusy(null);
    }
  }

  async function handleSignOut() {
    setError(null);
    setBusy("signout");
    try {
      await signOut("/login");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cerrar la sesión");
      setBusy(null);
    }
  }

  const urlError =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("error");

  return (
    <main className="grid min-h-screen place-items-center bg-stone-950 p-6 text-stone-100">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-stone-800 bg-stone-900/60 p-6">
        <h1 className="text-2xl font-bold">Entrar en PekAI</h1>

        {!authEnabled ? (
          <p className="text-sm text-stone-400">El inicio de sesión está desactivado.</p>
        ) : isPending ? (
          <p className="text-sm text-stone-400">Comprobando sesión…</p>
        ) : user ? (
          <div className="space-y-3" data-testid="signed-in">
            <p className="text-sm text-stone-400">Has iniciado sesión como:</p>
            <div className="flex items-center gap-3">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-10 w-10 place-items-center rounded-full bg-stone-700 font-semibold">
                  {(user.displayName ?? user.primaryEmail ?? "?").charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{user.displayName ?? "Sin nombre"}</p>
                <p className="truncate text-sm text-stone-400">
                  {user.primaryEmail ?? "Sin email"}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleSignOut()}
              className="w-full cursor-pointer rounded-lg border border-stone-700 px-4 py-2 hover:bg-stone-800 disabled:cursor-wait disabled:opacity-60"
            >
              {busy === "signout" ? "Cerrando sesión…" : "Cerrar sesión"}
            </button>
          </div>
        ) : (
          <div className="space-y-3" data-testid="signed-out">
            {GROK_PROVIDERS.map((p) => (
              <button
                key={p.providerId}
                type="button"
                disabled={busy !== null}
                onClick={() => void handleSignIn(p.providerId)}
                className="w-full cursor-pointer rounded-lg bg-stone-100 px-4 py-2 font-medium text-stone-900 hover:bg-white disabled:cursor-wait disabled:opacity-60"
              >
                {busy === p.providerId ? "Abriendo…" : `Entrar con ${p.label}`}
              </button>
            ))}
          </div>
        )}

        {(error || urlError) && (
          <p role="alert" className="text-sm text-red-400">
            {error ?? "El inicio de sesión no se completó. Inténtalo de nuevo."}
          </p>
        )}

        <Link
          to="/"
          className="block text-center text-sm text-stone-400 underline-offset-4 hover:underline"
        >
          Volver a PekAI
        </Link>
      </div>
    </main>
  );
}
