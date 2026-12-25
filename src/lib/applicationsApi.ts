import type { Application, ApplicationInput, ApplicationStatus } from "@/lib/applications";
import { getSiteBase } from "@/lib/siteBase";

const LOCAL_KEY = "chip-power-applications";
const COMPANY_EMAIL = "info@chip-tuning-spb.ru";

function apiUrl(path: string): string {
  return `${getSiteBase()}${path.replace(/^\//, "")}`;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function submitApplication(input: ApplicationInput): Promise<void> {
  const response = await fetch(apiUrl("/api/applications"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (response.ok) return;

  if (response.status === 404 || response.status === 405) {
    saveLocalApplication(input);
    openMailtoFallback(input);
    return;
  }

  const payload = (await readJson(response)) as { error?: string } | null;
  throw new Error(payload?.error || "Не удалось отправить заявку");
}

export async function fetchAdminSession(): Promise<boolean> {
  try {
    const response = await fetch(apiUrl("/api/admin/session"), { credentials: "include" });
    if (!response.ok) return false;
    const payload = (await readJson(response)) as { authenticated?: boolean } | null;
    return Boolean(payload?.authenticated);
  } catch {
    return false;
  }
}

export async function loginAdmin(password: string): Promise<void> {
  const response = await fetch(apiUrl("/api/admin/login"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!response.ok) {
    const payload = (await readJson(response)) as { error?: string } | null;
    throw new Error(payload?.error || "Не удалось войти");
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch(apiUrl("/api/admin/logout"), { method: "POST", credentials: "include" });
}

export async function fetchApplications(): Promise<{ applications: Application[]; localMode: boolean }> {
  try {
    const response = await fetch(apiUrl("/api/applications"), { credentials: "include" });
    if (response.ok) {
      const payload = (await readJson(response)) as { applications?: Application[] } | null;
      return { applications: payload?.applications ?? [], localMode: false };
    }
    if (response.status === 401) {
      throw new Error("Нужна авторизация");
    }
  } catch (error) {
    if (error instanceof Error && error.message === "Нужна авторизация") throw error;
  }

  return { applications: readLocalApplications(), localMode: true };
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  const response = await fetch(apiUrl(`/api/applications/${id}`), {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (response.ok) return;

  if (response.status === 404 || response.status === 405) {
    const items = readLocalApplications().map((item) => (item.id === id ? { ...item, status } : item));
    writeLocalApplications(items);
    return;
  }

  const payload = (await readJson(response)) as { error?: string } | null;
  throw new Error(payload?.error || "Не удалось обновить статус");
}

function openMailtoFallback(input: ApplicationInput): void {
  const subject = `Заявка на чип-тюнинг: ${input.brandName} ${input.model}`.trim();
  const body = [
    `Имя: ${input.name}`,
    `Телефон: ${input.phone}`,
    `Марка: ${input.brandName || input.brand}`,
    `Модель: ${input.model}`,
    input.generation ? `Поколение: ${input.generation}` : "",
    `Год выпуска: ${input.year}`,
    `Двигатель: ${input.engine}`,
    `Комментарий: ${input.comment}`,
  ]
    .filter(Boolean)
    .join("\n");
  window.location.href = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function saveLocalApplication(input: ApplicationInput): void {
  const application: Application = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: "new",
  };
  writeLocalApplications([application, ...readLocalApplications()]);
}

function readLocalApplications(): Application[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    const parsed = raw ? (JSON.parse(raw) as Application[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalApplications(items: Application[]): void {
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
}
