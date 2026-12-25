import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Application, ApplicationInput, ApplicationStatus } from "@/lib/applications";

const filePath = join(process.cwd(), "data", "applications.json");

let memoryStore: Application[] = [];
let writeQueue = Promise.resolve();

async function readFromDisk(): Promise<Application[] | null> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Application[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    return null;
  }
}

async function writeToDisk(items: Application[]): Promise<boolean> {
  try {
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, `${JSON.stringify(items, null, 2)}\n`, "utf8");
    return true;
  } catch {
    return false;
  }
}

async function loadAll(): Promise<Application[]> {
  const disk = await readFromDisk();
  if (disk) {
    memoryStore = disk;
    return disk;
  }
  return memoryStore;
}

async function saveAll(items: Application[]): Promise<void> {
  memoryStore = items;
  await writeToDisk(items);
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function listApplications(): Promise<Application[]> {
  const items = await loadAll();
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createApplication(input: ApplicationInput): Promise<Application> {
  return enqueue(async () => {
    const items = await loadAll();
    const application: Application = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: "new",
    };
    await saveAll([application, ...items]);
    return application;
  });
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<Application | null> {
  return enqueue(async () => {
    const items = await loadAll();
    const index = items.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const updated = { ...items[index], status };
    const next = [...items];
    next[index] = updated;
    await saveAll(next);
    return updated;
  });
}
