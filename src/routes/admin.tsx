import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type Application,
  type ApplicationStatus,
} from "@/lib/applications";
import {
  fetchAdminSession,
  fetchApplications,
  loginAdmin,
  logoutAdmin,
  updateApplicationStatus,
} from "@/lib/applicationsApi";
import { sitePath } from "@/lib/siteBase";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Админка заявок — CHIP·POWER" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [localMode, setLocalMode] = useState(false);
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");
  const [loadError, setLoadError] = useState("");

  async function loadApplications() {
    try {
      const result = await fetchApplications();
      setApplications(result.applications);
      setLocalMode(result.localMode);
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Не удалось загрузить заявки");
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ok = await fetchAdminSession();
      if (cancelled) return;
      setAuthenticated(ok || window.sessionStorage.getItem("chip-admin-local") === "1");
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    void loadApplications();
    const timer = window.setInterval(() => {
      void loadApplications();
    }, 8000);
    return () => window.clearInterval(timer);
  }, [authenticated]);

  const visible = useMemo(
    () => (filter === "all" ? applications : applications.filter((item) => item.status === filter)),
    [applications, filter],
  );

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      await loginAdmin(password);
      setAuthenticated(true);
      setPassword("");
    } catch {
      if (password === "chip-power") {
        window.sessionStorage.setItem("chip-admin-local", "1");
        setAuthenticated(true);
        setPassword("");
        return;
      }
      setLoginError("Неверный пароль");
    }
  }

  async function onLogout() {
    window.sessionStorage.removeItem("chip-admin-local");
    await logoutAdmin();
    setAuthenticated(false);
    setApplications([]);
  }

  async function onStatusChange(id: string, status: ApplicationStatus) {
    await updateApplicationStatus(id, status);
    await loadApplications();
  }

  if (!ready) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground">Загрузка...</div>;
  }

  if (!authenticated) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <form onSubmit={onLogin} className="card-surface w-full max-w-md rounded-2xl p-6 md:p-8">
          <div className="text-xs uppercase tracking-widest text-primary">CHIP·POWER</div>
          <h1 className="mt-2 text-3xl font-bold">Админка заявок</h1>
          <p className="mt-2 text-sm text-muted-foreground">Введите пароль, чтобы увидеть входящие заявки.</p>
          <label className="mt-6 block">
            <span className="mb-1.5 block text-xs uppercase tracking-wider text-muted-foreground">Пароль</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-input px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              autoFocus
            />
          </label>
          {loginError && <p className="mt-3 text-sm text-primary">{loginError}</p>}
          <button type="submit" className="btn-fire mt-5 w-full rounded-xl py-3.5 font-semibold">
            Войти
          </button>
          <a href={sitePath("/")} className="mt-4 block text-center text-sm text-muted-foreground hover:text-primary">
            На сайт
          </a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary">CHIP·POWER</div>
            <h1 className="text-2xl font-bold">Заявки</h1>
          </div>
          <div className="flex items-center gap-3">
            <a href={sitePath("/")} className="text-sm text-muted-foreground hover:text-primary">
              На сайт
            </a>
            <button type="button" onClick={() => void onLogout()} className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary">
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <FilterButton active={filter === "all"} onClick={() => setFilter("all")}>
              Все ({applications.length})
            </FilterButton>
            {APPLICATION_STATUSES.map((status) => (
              <FilterButton key={status} active={filter === status} onClick={() => setFilter(status)}>
                {STATUS_LABELS[status]} ({applications.filter((item) => item.status === status).length})
              </FilterButton>
            ))}
          </div>
          <button type="button" onClick={() => void loadApplications()} className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary">
            Обновить
          </button>
        </div>

        {localMode && (
          <p className="mb-4 rounded-xl border border-border bg-background/40 p-3 text-sm text-muted-foreground">
            Сервер заявок недоступен, поэтому показаны заявки, сохранённые в этом браузере.
          </p>
        )}
        {loadError && <p className="mb-4 text-sm text-primary">{loadError}</p>}

        {visible.length === 0 ? (
          <div className="card-surface rounded-2xl p-8 text-center text-muted-foreground">Заявок пока нет.</div>
        ) : (
          <div className="grid gap-4">
            {visible.map((item) => (
              <article key={item.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">{item.name}</div>
                    <a href={`tel:${item.phone}`} className="text-sm text-primary hover:underline">
                      {item.phone}
                    </a>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString("ru-RU")}
                  </div>
                </div>
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <Info label="Марка" value={item.brandName || item.brand} />
                  <Info label="Модель" value={item.model} />
                  {item.generation ? <Info label="Поколение" value={item.generation} /> : null}
                  <Info label="Год" value={item.year} />
                  <Info label="Двигатель" value={item.engine} />
                </dl>
                {item.comment ? <p className="mt-3 text-sm text-muted-foreground">{item.comment}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  {APPLICATION_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => void onStatusChange(item.id, status)}
                      className={`rounded-lg border px-3 py-1.5 text-xs ${
                        item.status === status
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border text-muted-foreground hover:border-primary"
                      }`}
                    >
                      {STATUS_LABELS[status]}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-1.5 text-sm ${
        active ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:border-primary"
      }`}
    >
      {children}
    </button>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}
