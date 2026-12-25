export const APPLICATION_STATUSES = ["new", "in_progress", "done"] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type Application = {
  id: string;
  createdAt: string;
  status: ApplicationStatus;
  name: string;
  phone: string;
  brand: string;
  brandName: string;
  model: string;
  generation: string;
  year: string;
  engine: string;
  comment: string;
};

export type ApplicationInput = Omit<Application, "id" | "createdAt" | "status">;

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Закрыта",
};

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === "string" && APPLICATION_STATUSES.includes(value as ApplicationStatus);
}
