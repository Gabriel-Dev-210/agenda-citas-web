import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import type { Branch } from "../types";
import { formatHours, formatWeekdays } from "../utils/format";
import { SmartImage } from "./SmartImage";

interface BranchesProps {
  branches: Branch[];
  onBook: (branchId?: string) => void;
}

/** Tarjetas de sucursales con foto. "Agendar" pasa el id para preseleccionar en el paso 1. */
export function Branches({ branches, onBook }: BranchesProps) {
  return (
    <section className="section branches" id="sucursales">
      <div className="container">
        <div className="section__heading section__heading--center">
          <span className="eyebrow"><span className="eyebrow__dot" /> DÓNDE ESTAMOS</span>
          <h2 className="section__title">Elegí tu <span>sucursal.</span></h2>
          <p className="section__lead section__lead--center">
            Tres espacios, la misma pasión por el oficio. Encontrá el más cercano y reservá tu turno.
          </p>
        </div>

        <div className="branches__grid">
          {branches.map((branch, index) => (
            <article className="branch-card" key={branch.id}>
              <SmartImage
                className="branch-card__media"
                src={branch.image}
                alt={`${branch.name}${branch.neighborhood ? ` · ${branch.neighborhood}` : ` ${index + 1}`}`}
              />
              <div className="branch-card__body">
                <div className="branch-card__head">
                  <h3>{branch.name}</h3>
                  <span className="badge">{branch.city}</span>
                </div>

                <p className="branch-card__address">
                  <MapPin size={15} /> {branch.address}, {branch.neighborhood}
                </p>

                <div className="branch-card__info">
                  <div className="branch-card__row">
                    <Clock3 size={16} />
                    <span>{formatWeekdays(branch.openDays)}</span>
                    <strong>{formatHours(branch)}</strong>
                  </div>
                  <div className="branch-card__row">
                    <CalendarDays size={16} />
                    <span>Bloques de {branch.slotMinutes} min</span>
                    <strong>{branch.capacity} sillas</strong>
                  </div>
                </div>

                <div className="branch-card__availability">
                  <span className="dot dot--green" /> {branch.availabilityLabel}
                </div>

                <div className="branch-card__actions">
                  <button className="btn btn--primary btn--sm" onClick={() => onBook(branch.id)}>
                    Agendar <ArrowRight size={15} />
                  </button>
                  <a
                    className="btn btn--outline btn--sm"
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver mapa <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
