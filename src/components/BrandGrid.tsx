import { useEffect, useState } from "react";
import { brands, type CarBrand } from "@/data/cars";
import { BrandMark } from "./BrandMark";
import { BrandCatalog } from "./BrandCatalog";
import { MercedesCatalog } from "./MercedesCatalog";

export function BrandGrid() {
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState<CarBrand | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function openBrand(next: CarBrand) {
    setBrand(next);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setTimeout(() => {
      setBrand(null);
    }, 200);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {brands.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => openBrand(item)}
            className="brand-tile group"
          >
            <div className="flex h-16 w-full items-center justify-center px-2">
              <BrandMark brand={item} size={56} />
            </div>
            <div className="mt-2 text-center text-xs font-bold uppercase tracking-wide text-neutral-900 sm:text-sm">
              {item.name}
            </div>
          </button>
        ))}
      </div>

      {open && brand?.slug === "mercedes" && (
        <MercedesCatalog brand={brand} onClose={close} />
      )}

      {open && brand && brand.slug !== "mercedes" && (
        <BrandCatalog brand={brand} onClose={close} />
      )}
    </>
  );
}
