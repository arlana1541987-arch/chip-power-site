import { createFileRoute } from "@tanstack/react-router";
import { isAdminRequest } from "@/server/admin-auth";
import { parseApplicationInput } from "@/server/application-input";
import { createApplication, listApplications } from "@/server/applications-store";

export const Route = createFileRoute("/api/applications")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isAdminRequest(request)) {
          return Response.json({ error: "Нужна авторизация" }, { status: 401 });
        }
        return Response.json({ applications: await listApplications() });
      },
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Некорректные данные заявки" }, { status: 400 });
        }

        const input = parseApplicationInput(body);
        if (!input) {
          return Response.json({ error: "Заполните обязательные поля" }, { status: 400 });
        }

        const application = await createApplication(input);
        return Response.json({ application }, { status: 201 });
      },
    },
  },
});
