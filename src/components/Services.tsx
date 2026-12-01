import { Clock3 } from "lucide-react";
import { images } from "../config/site";
import type { Service } from "../types";
import { formatDuration, formatPrice } from "../utils/format";
import { SmartImage } from "./SmartImage";

interface ServicesProps {
  services: Service[];
}

/** Menú de servicios estilo carta de barbería: consume el catálogo cargado por useCatalog. */
export function Services({ services }: ServicesProps) {
  return (
    <section className="section services" id="servicios">
      <div className="container services__grid">
        <div className="services__visual">
          <SmartImage src={images.services} alt="Herramientas de barbería sobre una mesa" />
          <div className="services__visual-badge">
            <strong>{services.length}</strong>
            <span>servicios<br />para elegir</span>
          </div>
          <div className="services__visual-caption">
            <span className="eyebrow eyebrow--light">NUESTRA FIRMA</span>
            <p>El detalle está en el terminado.</p>
          </div>
        </div>

        <div className="services__content">
          <span className="eyebrow"><span className="eyebrow__dot" /> LO QUE HACEMOS</span>
          <h2 className="section__title">Cada detalle, <span>bien hecho.</span></h2>
          <p className="section__lead">
            Cortes con técnica, barbas con carácter y una experiencia pensada para que salgas
            sintiéndote como querés. Precios orientativos, siempre claros.
          </p>

          <div className="services__list">
            {services.map((service) => (
              <article className="menu-row" key={service.id}>
                <div className="menu-row__top">
                  <h3 className="menu-row__name">{service.name}</h3>
                  <span className="menu-row__leader" aria-hidden="true" />
                  <span className="menu-row__price">{formatPrice(service.price)}</span>
                </div>
                <div className="menu-row__meta">
                  <span className="menu-row__chip">
                    <Clock3 size={13} /> {formatDuration(service.durationMinutes)}
                  </span>
                  <span className="menu-row__note">Precio orientativo</span>
                  <p>{service.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
