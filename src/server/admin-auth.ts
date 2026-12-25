import { createHash, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "chip_admin_session";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "chip-power";
}

export function createSessionToken(): string {
  return createHash("sha256").update(`chip-power-admin:${getAdminPassword()}`).digest("hex");
}

export function passwordsMatch(input: string): boolean {
  const expected = Buffer.from(getAdminPassword());
  const actual = Buffer.from(input);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function isAdminRequest(request: Request): boolean {
  const token = readCookie(request, COOKIE_NAME);
  if (!token) return false;
  const expected = createSessionToken();
  const left = Buffer.from(token);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function sessionCookie(request: Request, token: string, maxAge: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearSessionCookie(request: Request): string {
  return sessionCookie(request, "", 0);
}
