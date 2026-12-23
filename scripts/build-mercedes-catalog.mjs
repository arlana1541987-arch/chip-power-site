import { readFile, writeFile } from "node:fs/promises";

const raw = (await readFile("data/ref-price-catalog.csv", "utf8")).replace(/^\uFEFF/, "");
const lines = raw.trim().split(/\r?\n/).slice(1);

function parseCsvLine(line) {
  const cols = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      quoted = !quoted;
      continue;
    }
    if (ch === ";" && !quoted) {
      cols.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  cols.push(cur);
  return cols;
}

function labelFromUrl(url, fallback) {
  const slug = url.split("/").pop() ?? "";
  const marker = slug.replace(/^chip-tyuning-Mercedes-/, "");
  const hp = marker.match(/-(\d+)-l-s/i);
  let label = fallback;
  if (hp && !/\d+\s*л\.с/i.test(label)) {
    label = `${label} ${hp[1]} л.с.`;
  }
  const extras = [];
  if (/Kompressor/i.test(marker) && !/Kompressor/i.test(label)) extras.push("Kompressor");
  if (/Turbo/i.test(marker) && !/Turbo/i.test(label)) extras.push("Turbo");
  const vol = marker.match(/-(\d)-(\d)(?:-|$)/);
  if (vol && !label.includes(`${vol[1]}.${vol[2]}`)) extras.push(`${vol[1]}.${vol[2]}`);
  const engineCode = marker.match(/-(OM\d+|M\d+)$/i);
  if (engineCode && !label.includes(engineCode[1])) extras.push(engineCode[1]);
  if (extras.length) label = `${label} ${extras.join(" ")}`;
  return label.replace(/\s+/g, " ").trim();
}

const rows = lines.map((line) => {
  const [brand, model, generation, engine, price, url] = parseCsvLine(line);
  let gen = generation;
  let eng = engine;
  // Broken scrape row: generation landed in the engine column.
  if (!gen && /^\w+\s+-\s+\d{4}/.test(eng)) {
    gen = eng;
    eng = model;
  }
  return {
    brand,
    model,
    generation: gen || model,
    engine: eng,
    price: Number(price),
    url,
  };
});

const models = [];
for (const row of rows) {
  let model = models.find((m) => m.model === row.model);
  if (!model) {
    model = { model: row.model, generations: [] };
    models.push(model);
  }
  let gen = model.generations.find((g) => g.name === row.generation);
  if (!gen) {
    gen = { name: row.generation, engines: [] };
    model.generations.push(gen);
  }
  gen.engines.push(row);
}

for (const model of models) {
  for (const gen of model.generations) {
    const counts = new Map();
    for (const e of gen.engines) counts.set(e.engine, (counts.get(e.engine) ?? 0) + 1);
    for (const e of gen.engines) {
      e.label = counts.get(e.engine) > 1 || !/\d+\s*л\.с/i.test(e.engine)
        ? labelFromUrl(e.url, e.engine)
        : e.engine;
    }
    const labels = new Map();
    for (const e of gen.engines) labels.set(e.label, (labels.get(e.label) ?? 0) + 1);
    for (const e of gen.engines) {
      if (labels.get(e.label) > 1) e.label = labelFromUrl(e.url, e.engine);
    }
  }
}

const out = `import type { CarModel } from "./cars";

/** Mercedes Stage 1 prices from data/ref-price-catalog.csv (${rows.length} positions). */
export const mercedesModels: CarModel[] = ${JSON.stringify(
  models.map((model) => ({
    model: model.model,
    generations: model.generations.map((gen) => ({
      name: gen.name,
      engines: gen.engines.map((e) => ({
        engine: e.label,
        stage1: e.price,
      })),
    })),
    engines: model.generations.flatMap((gen) =>
      gen.engines.map((e) => ({
        engine: `${gen.name} · ${e.label}`,
        stage1: e.price,
      })),
    ),
  })),
  null,
  2,
)};
`;

await writeFile("src/data/mercedesPrices.ts", out);
console.log("models", models.length, "rows", rows.length);
for (const model of models) {
  console.log(model.model, model.generations.map((g) => `${g.name}:${g.engines.length}`).join(", "));
}
