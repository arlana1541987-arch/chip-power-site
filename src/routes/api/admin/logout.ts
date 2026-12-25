import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookie } from "@/server/admin-auth";

export const Route = createFileRoute("/api/admin/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        return Response.json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookie(request) } });
      },
    },
  },
});
