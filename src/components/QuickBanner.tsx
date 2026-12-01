import { ArrowRight, CalendarDays } from "lucide-react";

interface QuickBannerProps {
  onBook: (branchId?: string) => void;
}

/** Bloque de conversión intermedio hacia el reservador. */
export function QuickBanner({ onBook }: QuickBannerProps) {
  return (
    <section className="quick-banner">
      <div className="container quick-banner__inner">
        <div>
          <span className="eyebrow eyebrow--light">AGENDA RÁPIDA</span>
          <h2>Tu próximo corte empieza aquí.</h2>
          <p>Sin llamadas, sin esperas. Elegí tu horario y te esperamos con la silla lista.</p>
        </div>
        <button className="btn btn--gold btn--lg" onClick={() => onBook()}>
          <CalendarDays size={18} /> Agendar cita <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
