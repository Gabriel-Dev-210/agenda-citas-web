import { Scissors } from "lucide-react";
import { brandName } from "../config/site";

/** Marca reutilizable en navbar (sobre crema) y footer (sobre oscuro). */
export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <a href="#inicio" className={`brand ${light ? "brand--light" : ""}`} aria-label={`${brandName} — inicio`}>
      <span className="brand__mark">
        <Scissors size={19} strokeWidth={2.3} />
      </span>
      <span className="brand__text">
        <strong>{brandName}</strong>
        <small>Barbería & estilo</small>
      </span>
    </a>
  );
}
