import { useMemo, useState } from "react";
import type { CarBrand, CarGeneration, CarModel, EnginePrice } from "@/data/cars";
import { formatRub } from "@/lib/format";
import { sitePath } from "@/lib/siteBase";

type Step = "model" | "generation" | "engine" | "price";

const PHONE_HREF = "tel:+78121234567";

type CompareRow = {
  param: string;
  stock: string;
  tuned: string;
  diff: string;
};

const A160_CDI_W169_COMPARE: Record<"stage1" | "stage2", CompareRow[]> = {
  stage1: [
    { param: "Объем двигателя", stock: "2.0 M640", tuned: "", diff: "" },
    { param: "Мощность", stock: "82 л.с.", tuned: "138 л.с.", diff: "+56 л.с." },
    { param: "Крутящий момент", stock: "180 Нм", tuned: "310 Нм", diff: "+130 Нм" },
  ],
  stage2: [
    { param: "Объем двигателя", stock: "2.0 M640", tuned: "", diff: "" },
    { param: "Мощность", stock: "82 л.с.", tuned: "-", diff: "-" },
    { param: "Крутящий момент", stock: "180 Нм", tuned: "-", diff: "-" },
  ],
};

function prettyGeneration(name: string) {
  return name.replace(/^(\S+)\s+-\s+/, "$1 ");
}

function isA160CdiW169(generation: CarGeneration | null, engine: EnginePrice | null) {
  return Boolean(generation?.name.startsWith("W169") && engine?.engine === "A160 CDI 82 л.с");
}

export function MercedesCatalog({
  brand,
  onClose,
  initialModel,
  initialGeneration,
  initialEngine,
}: {
  brand: CarBrand;
  onClose: () => void;
  initialModel?: string;
  initialGeneration?: string;
  initialEngine?: string;
}) {
  const startModel = brand.models.find((item) => item.model === initialModel) ?? null;
  const startGeneration = startModel?.generations?.find((item) => item.name === initialGeneration) ?? null;
  const startEngine = startGeneration?.engines.find((item) => item.engine === initialEngine) ?? null;
  const [step, setStep] = useState<Step>(
    startEngine ? "price" : startGeneration ? "engine" : startModel ? "generation" : "model",
  );
  const [model, setModel] = useState<CarModel | null>(startModel);
  const [generation, setGeneration] = useState<CarGeneration | null>(startGeneration);
  const [engine, setEngine] = useState<EnginePrice | null>(startEngine);
  const [stage, setStage] = useState<"stage1" | "stage2">("stage1");

  const generations = model?.generations ?? [];
  const engines = generation?.engines ?? [];

  const title = useMemo(() => {
    if (step === "model") return "Чип тюнинг Mercedes в Санкт-Петербурге";
    if (step === "generation") return `Чип тюнинг Mercedes ${model?.model} в Санкт-Петербурге`;
    if (step === "engine") {
      return `Чип тюнинг Mercedes ${prettyGeneration(generation?.name ?? "").split(" ")[0]} ${model?.model} в Санкт-Петербурге`;
    }
    return `Чип тюнинг Mercedes ${model?.model} ${engine?.engine}`;
  }, [step, model, generation, engine]);

  function openModel(next: CarModel) {
    setModel(next);
    setGeneration(null);
    setEngine(null);
    const gens = next.generations ?? [];
    if (gens.length === 1 && gens[0].engines.length === 1) {
      setGeneration(gens[0]);
      setEngine(gens[0].engines[0]);
      setStep("price");
      return;
    }
    if (gens.length === 1) {
      setGeneration(gens[0]);
      setStep("engine");
      return;
    }
    setStep("generation");
  }

  function back() {
    if (step === "price") {
      setEngine(null);
      setStep(generation && (model?.generations?.length ?? 0) <= 1 && engines.length === 1 ? "model" : "engine");
      return;
    }
    if (step === "engine") {
      setGeneration(null);
      setStep((model?.generations?.length ?? 0) > 1 ? "generation" : "model");
      return;
    }
    if (step === "generation") {
      setModel(null);
      setStep("model");
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-black">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="text-sm text-black">
            <button type="button" onClick={onClose} className="hover:underline">
              Чип тюнинг
            </button>
            <span className="mx-1 text-neutral-400">/</span>
            <span>Mercedes</span>
            {model && (
              <>
                <span className="mx-1 text-neutral-400">/</span>
                <span>{model.model}</span>
              </>
            )}
            {generation && step !== "generation" && (
              <>
                <span className="mx-1 text-neutral-400">/</span>
                <span>{prettyGeneration(generation.name)}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-black hover:bg-neutral-50"
          >
            Закрыть
          </button>
        </div>

        <div className="mb-6">
          {step !== "model" && (
            <button
              type="button"
              onClick={back}
              className="mb-3 rounded-md border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-50"
            >
              Назад
            </button>
          )}
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
          {step !== "price" && (
            <p className="mt-2 border-b-2 border-red-600 pb-1 text-lg font-medium">
              {step === "model" && "Выберите модель"}
              {step === "generation" && "Выберите вашу модель:"}
              {step === "engine" && "Выберите двигатель"}
            </p>
          )}
        </div>

        {step === "model" && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {brand.models.map((item) => (
              <button
                key={item.model}
                type="button"
                onClick={() => openModel(item)}
                className="flex min-h-[132px] flex-col items-center justify-center rounded-xl border border-neutral-300 bg-white px-3 py-5 text-center shadow-sm transition hover:border-neutral-500 hover:shadow-md"
              >
                <span className="text-sm font-semibold uppercase tracking-wide">{item.model}</span>
              </button>
            ))}
          </div>
        )}

        {step === "generation" && (
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {generations.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setGeneration(item);
                  setEngine(null);
                  setStep(item.engines.length === 1 ? "price" : "engine");
                  if (item.engines.length === 1) setEngine(item.engines[0]);
                }}
                className="rounded-lg bg-neutral-200 px-5 py-3 text-left text-[15px] text-black transition hover:bg-neutral-300"
              >
                Mercedes {model?.model} {prettyGeneration(item.name)}
              </button>
            ))}
          </div>
        )}

        {step === "engine" && (
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {engines.map((item) => (
              <button
                key={item.engine}
                type="button"
                onClick={() => {
                  setEngine(item);
                  setStage("stage1");
                  setStep("price");
                }}
                className="flex items-center justify-between gap-4 rounded-lg bg-neutral-200 px-5 py-3 text-left text-[15px] text-black transition hover:bg-neutral-300"
              >
                <span>
                  Mercedes {model?.model} {prettyGeneration(generation?.name ?? "").split(" ")[0]} {item.engine}
                </span>
                <span className="shrink-0 text-sm font-semibold text-black">{formatRub(item.stage1)}</span>
              </button>
            ))}
          </div>
        )}

        {step === "price" && engine && (
          <div className="space-y-5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStage("stage1")}
                className={`rounded-md px-5 py-2 text-sm font-semibold ${
                  stage === "stage1" ? "bg-red-600 text-white" : "border border-neutral-300 bg-white"
                }`}
              >
                Stage 1
              </button>
              <button
                type="button"
                onClick={() => setStage("stage2")}
                className={`rounded-md px-5 py-2 text-sm font-semibold ${
                  stage === "stage2" ? "bg-red-600 text-white" : "border border-neutral-300 bg-white"
                }`}
              >
                Stage 2
              </button>
            </div>

            {isA160CdiW169(generation, engine) && (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-lg">
                  <table className="w-full border-collapse text-center text-xs text-black sm:text-sm">
                    <thead>
                      <tr className="bg-black text-white">
                        <th className="px-1.5 py-2 font-semibold sm:px-4 sm:py-3">Параметр</th>
                        <th className="px-1.5 py-2 font-semibold sm:px-4 sm:py-3">Заводские</th>
                        <th className="px-1.5 py-2 font-semibold sm:px-4 sm:py-3">Тюнинг*</th>
                        <th className="px-1.5 py-2 font-semibold sm:px-4 sm:py-3">Разница</th>
                      </tr>
                    </thead>
                    <tbody>
                      {A160_CDI_W169_COMPARE[stage].map((row) => (
                        <tr key={row.param} className="bg-neutral-200">
                          <td className="px-1.5 py-2 sm:px-4 sm:py-3">{row.param}</td>
                          <td className="px-1.5 py-2 sm:px-4 sm:py-3">{row.stock}</td>
                          <td className="px-1.5 py-2 sm:px-4 sm:py-3">{row.tuned}</td>
                          <td className="px-1.5 py-2 font-semibold text-red-600 sm:px-4 sm:py-3">{row.diff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="rounded-lg bg-neutral-300 px-4 py-3 text-sm text-black">
                  *Вышеуказанные показатели гарантируются только при условии заправки качественного топлива и на
                  полностью исправном, своевременно обслуживаемом автомобиле.
                </p>
              </div>
            )}

            <div className="rounded-md bg-black px-5 py-4 text-white md:flex md:items-center md:justify-between">
              <div className="text-2xl font-semibold">
                {stage === "stage1" ? (
                  <>Стоимость: {formatRub(engine.stage1)}</>
                ) : (
                  <>Stage 2: цена по запросу</>
                )}
              </div>
              <div className="mt-3 flex gap-2 md:mt-0">
                <a
                  href={sitePath("#zayavka")}
                  onClick={onClose}
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Записаться
                </a>
                <a
                  href={PHONE_HREF}
                  className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-red-600"
                >
                  Позвонить
                </a>
              </div>
            </div>

            <div>
              <h3 className="border-b-2 border-red-600 pb-1 text-xl font-semibold">В результате:</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  "Выше тяга — прирост момента с низких оборотов",
                  "Лучше подхват — оптимизация переключений АКПП",
                  "Быстрее отклик — ускорение реакции педали газа",
                ].map((item) => (
                  <li key={item} className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
