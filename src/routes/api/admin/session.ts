import { createFileRoute } from "@tanstack/react-router";
import { isAdminRequest } from "@/server/admin-auth";

export const Route = createFileRoute("/api/admin/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        return Response.json({ authenticated: isAdminRequest(request) });
      },
    },
  },
});
