import { createFileRoute } from "@tanstack/react-router";
import { createSessionToken, passwordsMatch, sessionCookie } from "@/server/admin-auth";

export const Route = createFileRoute("/api/admin/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Некорректные данные" }, { status: 400 });
        }

        const password =
          body && typeof body === "object" && typeof (body as { password?: unknown }).password === "string"
            ? (body as { password: string }).password
            : "";

        if (!passwordsMatch(password)) {
          return Response.json({ error: "Неверный пароль" }, { status: 401 });
        }

        return Response.json(
          { ok: true },
          { headers: { "Set-Cookie": sessionCookie(request, createSessionToken(), 60 * 60 * 24 * 7) } },
        );
      },
    },
  },
});
