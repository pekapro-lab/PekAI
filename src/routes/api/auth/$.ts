import { createFileRoute } from "@tanstack/react-router";
import { auth } from "@/lib/auth/server";

// Better Auth en /api/auth/* (aquí aterriza el callback del broker de Grok).
export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => auth.handler(request),
    },
  },
});
