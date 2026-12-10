import { createFileRoute, Link } from "@tanstack/react-router";
import App from "@/pekai/App";
import { authEnabled } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      {authEnabled && <AccountPill />}
      <App />
    </>
  );
}

/** Acceso discreto a /login: "Entrar" o el nombre de quien ha iniciado sesión. */
function AccountPill() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return null;
  const label = user ? (user.displayName ?? user.primaryEmail ?? "Mi cuenta") : "Entrar";
  return (
    <Link
      to="/login"
      className="fixed top-3 right-3 z-50 max-w-[12rem] truncate rounded-full border border-stone-700 bg-stone-900/80 px-3 py-1 text-xs text-stone-100 backdrop-blur hover:bg-stone-800"
    >
      {label}
    </Link>
  );
}
