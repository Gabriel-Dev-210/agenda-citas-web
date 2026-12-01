import { ArrowUpRight, CalendarDays, MessageCircle } from "lucide-react";
import { brandName } from "../config/site";
import { getDefaultWhatsAppUrl } from "../utils/whatsapp";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  onBook: (branchId?: string) => void;
}

/** Footer con enlaces internos, WhatsApp y política de privacidad (#privacidad). */
export function Footer({ onBook }: FooterProps) {
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div className="footer__intro">
          <BrandMark light />
          <p>
            Barbería de barrio con estándar de ciudad. Cortes, barbas y buenas conversaciones
            desde hace más de 10 años.
          </p>
        </div>

        <div className="footer__column">
          <h4>Explorar</h4>
          <a href="#servicios">Servicios</a>
          <a href="#sucursales">Sucursales</a>
          <a href="#reserva">Agendar</a>
        </div>

        <div className="footer__column">
          <h4>Contacto</h4>
          <a href={getDefaultWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={15} /> WhatsApp
          </a>
          <button onClick={() => onBook()}>
            <CalendarDays size={15} /> Reservar turno
          </button>
          <a href="#sucursales">Ver sucursales <ArrowUpRight size={13} /></a>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} {brandName}. Todos los derechos reservados.</span>
        <div className="footer__legal">
          <a href={getDefaultWhatsAppUrl()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <details id="privacidad" className="footer__privacy">
            <summary>Privacidad</summary>
            <p>
              Usamos tus datos únicamente para gestionar y confirmar tu cita. No los compartimos con
              terceros. Podés pedir su eliminación escribiéndonos por WhatsApp.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}
