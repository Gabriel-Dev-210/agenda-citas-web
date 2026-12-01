import { MessageCircle } from "lucide-react";
import { useSectionVisible } from "../hooks/useSectionVisible";
import { getDefaultWhatsAppUrl } from "../utils/whatsapp";

/**
 * Botón flotante: usa el mismo número y mensaje que el resto del sitio.
 * Mientras #reserva está visible: en móvil se oculta; en escritorio se atenúa (CSS).
 */
export function WhatsAppButton() {
  const inBooking = useSectionVisible("reserva");

  return (
    <a
      className={`wa-float ${inBooking ? "wa-float--in-booking" : ""}`.trim()}
      href={getDefaultWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Abrir chat de WhatsApp"
      title="Escribinos por WhatsApp"
    >
      <MessageCircle size={24} strokeWidth={2} />
      <span className="wa-float__pulse" />
    </a>
  );
}
