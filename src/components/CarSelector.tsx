import { useEffect, useMemo, useState } from "react";
import { brands, type CarBrand } from "@/data/cars";
import { BrandCatalog } from "./BrandCatalog";
import { MercedesCatalog } from "./MercedesCatalog";

type PriceSelection = {
  brand: CarBrand;
  model: string;
  generation: string;
  engine: string;
};

export function CarSelector() {
  const [brandSlug, setBrandSlug] = useState("");
  const [model, setModel] = useState("");
  const [generation, setGeneration] = useState("");
  const [engine, setEngine] = useState("");
  const [selection, setSelection] = useState<PriceSelection | null>(null);

  const brand = useMemo(() => brands.find(b => b.slug === brandSlug), [brandSlug]);
  const models = brand?.models ?? [];
  const selectedModel = models.find(m => m.model === model);
  const generations = selectedModel?.generations ?? [];
  const engines = useMemo(() => {
    if (generations.length) {
      return generations.find(g => g.name === generation)?.engines ?? [];
    }
    return selectedModel?.engines ?? [];
  }, [generations, generation, selectedModel]);

  useEffect(() => {
    if (!selection) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelection(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selection]);

  function openPriceWindow(nextEngine: string) {
    if (!brand || !model || !nextEngine) return;
    if (generations.length && !generation) return;
    setEngine(nextEngine);
    setSelection({
      brand,
      model,
      generation,
      engine: nextEngine,
    });
  }

  return (
    <>
      <div className="card-surface rounded-2xl p-6 md:p-8">
        <div className="mb-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs uppercase tracking-widest text-primary">
            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
            Онлайн-калькулятор
          </div>
          <h3 className="mt-3 text-2xl md:text-3xl font-bold">Узнайте стоимость чип-тюнинга</h3>
          <p className="mt-1 text-muted-foreground text-sm">Выберите марку, модель и двигатель — откроется окно с ценой именно этого автомобиля.</p>
        </div>
        <div className={`grid gap-3 ${generations.length ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          <Select label="Марка" value={brandSlug} onChange={(v) => { setBrandSlug(v); setModel(""); setGeneration(""); setEngine(""); }}
            options={brands.map(b => ({ value: b.slug, label: b.name }))} placeholder="Выберите марку" />
          <Select label="Модель" value={model} onChange={(v) => { setModel(v); setGeneration(""); setEngine(""); }}
            options={models.map(m => ({ value: m.model, label: m.model }))} placeholder="Выберите модель" disabled={!brand} />
          {generations.length > 0 && (
            <Select label="Поколение" value={generation} onChange={(v) => { setGeneration(v); setEngine(""); }}
              options={generations.map(g => ({ value: g.name, label: g.name }))} placeholder="Выберите поколение" disabled={!model} />
          )}
          <Select label="Двигатель" value={engine} onChange={openPriceWindow}
            options={engines.map(e => ({ value: e.engine, label: e.engine }))} placeholder="Выберите двигатель" disabled={!model || (generations.length > 0 && !generation)} />
        </div>
      </div>

      {selection?.brand.slug === "mercedes" && (
        <MercedesCatalog
          key={`${selection.brand.slug}-${selection.model}-${selection.generation}-${selection.engine}`}
          brand={selection.brand}
          initialModel={selection.model}
          initialGeneration={selection.generation}
          initialEngine={selection.engine}
          onClose={() => setSelection(null)}
        />
      )}

      {selection && selection.brand.slug !== "mercedes" && (
        <BrandCatalog
          key={`${selection.brand.slug}-${selection.model}-${selection.engine}`}
          brand={selection.brand}
          initialModel={selection.model}
          initialEngine={selection.engine}
          onClose={() => setSelection(null)}
        />
      )}
    </>
  );
}

function Select({ label, value, onChange, options, placeholder, disabled }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder: string; disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="relative">
        <select
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-border bg-input px-4 py-3 pr-9 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
    </label>
  );
}
