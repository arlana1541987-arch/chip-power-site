import type { ApplicationInput } from "@/lib/applications";

function asTrimmed(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function parseApplicationInput(body: unknown): ApplicationInput | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;
  const input: ApplicationInput = {
    name: asTrimmed(data.name),
    phone: asTrimmed(data.phone),
    brand: asTrimmed(data.brand),
    brandName: asTrimmed(data.brandName),
    model: asTrimmed(data.model),
    generation: asTrimmed(data.generation),
    year: asTrimmed(data.year),
    engine: asTrimmed(data.engine),
    comment: asTrimmed(data.comment),
  };

  if (!input.name || !input.phone || !input.brand || !input.model || !input.year || !input.engine) {
    return null;
  }

  return input;
}
