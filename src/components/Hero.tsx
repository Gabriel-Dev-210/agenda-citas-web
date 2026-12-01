import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, MessageCircle, Sparkles, Star } from "lucide-react";
import { brandTagline, images } from "../config/site";
import type { Branch } from "../types";
import { getDefaultWhatsAppUrl } from "../utils/whatsapp";
import { SmartImage } from "./SmartImage";

interface HeroProps {
  onBook: (branchId?: string) => void;
  /** Sucursal de referencia para la tarjeta de horario (viene del catálogo, no está hardcodeada). */
  branch?: Branch;
}

/** Hero asimétrico. Ambos CTA reciben onBook desde App.tsx. */
export function Hero({ onBook, branch }: HeroProps) {
  return (
    <section className="hero" id="inicio">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="hero__badge">
            <span className="hero__badge-dot" aria-hidden="true" /> Agenda abierta hoy
          </span>

          <span className="eyebrow">
            <span className="eyebrow__dot" /> {brandTagline}
          </span>

          <h1 className="hero__title">
            Tu corte, <span>tu manera.</span>
          </h1>

          <p className="hero__lead">
            Elegí sucursal, fecha y horario en menos de un minuto. Nosotros nos encargamos del resto:
            tijera, navaja y ese detalle que hace la diferencia.
          </p>

          <div className="hero__actions">
            <button className="btn btn--primary btn--lg" onClick={() => onBook()}>
              <CalendarDays size={18} /> Agendar cita <ArrowRight size={17} />
            </button>
            <a
              className="btn btn--outline btn--lg"
              href={getDefaultWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} /> WhatsApp
            </a>
          </div>

          <div className="hero__stats">
            <div className="stat-card">
              <span className="stat-card__icon"><MapPin size={19} /></span>
              <div><strong>3 sucursales</strong><small>Cerca tuyo</small></div>
            </div>
            <div className="stat-card">
              <span className="stat-card__icon"><Sparkles size={19} /></span>
              <div><strong>Atención</strong><small>100% personalizada</small></div>
            </div>
            <div className="stat-card">
              <span className="stat-card__icon"><CalendarDays size={19} /></span>
              <div><strong>Agenda</strong><small>Abierta 24/7</small></div>
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__image-card">
            <SmartImage src={images.hero} alt="Barbero profesional trabajando en la barbería" />
            <div className="hero__rating">
              <Star size={15} fill="currentColor" /> 4.9 · +2.000 cortes
            </div>
            <div className="hero__image-overlay">
              <div>
                {branch && (
                  <div className="hero__float-card">
                    <Clock3 size={16} />
                    <span>Hoy abierto · {branch.openTime}–{branch.closeTime}</span>
                  </div>
                )}
                <span className="hero__overlay-kicker">LA EXPERIENCIA</span>
                <p>Silla lista. Barbero listo. Vos también.</p>
              </div>
              <button onClick={() => onBook()} aria-label="Reservar tu turno">
                <ArrowUpRight size={22} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
