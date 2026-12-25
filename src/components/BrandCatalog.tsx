import { useState } from "react";
import type { CarBrand, CarModel, EnginePrice } from "@/data/cars";
import { BrandMark } from "./BrandMark";
import { formatRub } from "@/lib/format";
import { sitePath } from "@/lib/siteBase";

type Step = "model" | "engine" | "price";

export function BrandCatalog({
  brand,
  onClose,
  initialModel,
  initialEngine,
}: {
  brand: CarBrand;
  onClose: () => void;
  initialModel?: string;
  initialEngine?: string;
}) {
  const startModel = brand.models.find((item) => item.model === initialModel) ?? null;
  const startEngine = startModel?.engines.find((item) => item.engine === initialEngine) ?? null;
  const [step, setStep] = useState<Step>(startEngine ? "price" : startModel ? "engine" : "model");
  const [model, setModel] = useState<CarModel | null>(startModel);
  const [engine, setEngine] = useState<EnginePrice | null>(startEngine);

  const card = (
    <div
      className="card-surface w-full max-w-2xl overflow-hidden rounded-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-3 border-b border-border p-4">
        {step !== "model" && (
          <button
            type="button"
            onClick={() => setStep(step === "price" ? "engine" : "model")}
            className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}
        <BrandMark brand={brand} size={44} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-lg font-bold">{brand.name}</div>
          <div className="truncate text-xs text-muted-foreground">
            {step === "model" && "Выберите модель"}
            {step === "engine" && model?.model}
            {step === "price" && `${model?.model} · ${engine?.engine}`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="max-h-[65vh] overflow-y-auto p-4">
        {step === "model" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {brand.models.map((item) => (
              <button
                key={item.model}
                type="button"
                onClick={() => {
                  setModel(item);
                  setEngine(null);
                  setStep("engine");
                }}
                className="flex items-center justify-between rounded-xl border border-border bg-background/40 p-4 text-left transition hover:border-primary/60 hover:bg-primary/5"
              >
                <div>
                  <div className="font-semibold">{item.model}</div>
                  <div className="text-xs text-muted-foreground">{item.engines.length} двигателей</div>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            ))}
          </div>
        )}

        {step === "engine" && model && (
          <div className="grid gap-2">
            {model.engines.map((item) => (
              <button
                key={item.engine}
                type="button"
                onClick={() => {
                  setEngine(item);
                  setStep("price");
                }}
                className="flex items-center justify-between rounded-xl border border-border bg-background/40 p-4 text-left transition hover:border-primary/60 hover:bg-primary/5"
              >
                <div className="font-medium">{item.engine}</div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    от <span className="font-semibold text-foreground">{formatRub(item.stage1)}</span>
                  </span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === "price" && engine && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-primary/40 bg-primary/5 p-6 text-center">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Стоимость услуги</div>
              <div className="mt-2 text-5xl font-bold text-gradient-fire">{formatRub(engine.stage1)}</div>
              <div className="mt-1 text-sm text-muted-foreground">Stage 1 · «под ключ» с гарантией</div>
              {engine.stage2 && (
                <div className="mt-4 border-t border-border pt-4">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Stage 2</div>
                  <div className="text-2xl font-bold">{formatRub(engine.stage2)}</div>
                </div>
              )}
            </div>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {["Гарантия на прошивку", "Возврат стока по запросу", "Диагностика в подарок", "Оплата после замера"].map((item) => (
                <li key={item} className="flex items-center gap-2 rounded-lg border border-border bg-background/40 p-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-primary">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={sitePath("#zayavka")}
              onClick={onClose}
              className="btn-fire block w-full rounded-xl py-3.5 text-center font-semibold"
            >
              Оставить заявку на тюнинг
            </a>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      {card}
    </div>
  );
}
