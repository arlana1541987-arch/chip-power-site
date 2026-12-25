import { createFileRoute } from "@tanstack/react-router";
import { isApplicationStatus } from "@/lib/applications";
import { isAdminRequest } from "@/server/admin-auth";
import { updateApplicationStatus } from "@/server/applications-store";

export const Route = createFileRoute("/api/applications/$id")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        if (!isAdminRequest(request)) {
          return Response.json({ error: "Нужна авторизация" }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Некорректные данные" }, { status: 400 });
        }

        const status = body && typeof body === "object" ? (body as { status?: unknown }).status : undefined;
        if (!isApplicationStatus(status)) {
          return Response.json({ error: "Неизвестный статус" }, { status: 400 });
        }

        const application = await updateApplicationStatus(params.id, status);
        if (!application) {
          return Response.json({ error: "Заявка не найдена" }, { status: 404 });
        }

        return Response.json({ application });
      },
    },
  },
});
