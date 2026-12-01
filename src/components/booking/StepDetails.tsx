import { Clock3, MessageCircle, ShieldCheck } from "lucide-react";
import type { Service } from "../../types";
import type { BookingForm } from "../../hooks/useBooking";
import { formatDuration, formatPrice } from "../../utils/format";

interface StepDetailsProps {
  form: BookingForm;
  services: Service[];
  onChange: (patch: Partial<BookingForm>) => void;
}

/** Paso 4: datos del cliente y consentimiento. La validación vive en useBooking. */
export function StepDetails({ form, services, onChange }: StepDetailsProps) {
  const chosen = services.find((service) => service.id === form.serviceId);

  return (
    <div className="step-panel">
      <div className="step-panel__head">
        <span className="step-badge">PASO 4</span>
        <h3>¿Quién viene a la silla?</h3>
        <p>Solo lo necesario para guardar tu turno. Te vamos a confirmar por WhatsApp.</p>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Nombre completo <i>*</i></span>
          <input
            type="text"
            autoComplete="name"
            placeholder="Ej. Martín González"
            value={form.customerName}
            onChange={(event) => onChange({ customerName: event.target.value })}
          />
        </label>

        <label className="field">
          <span>WhatsApp / Teléfono <i>*</i></span>
          <input
            type="tel"
            autoComplete="tel"
            placeholder="Ej. 11 2345 6789"
            value={form.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
          />
        </label>

        <label className="field field--full">
          <span>Servicio / Motivo de la cita <i>*</i></span>
          <select
            value={form.serviceId}
            onChange={(event) => onChange({ serviceId: event.target.value })}
          >
            <option value="">Seleccioná un servicio…</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} · {formatDuration(service.durationMinutes)} · {formatPrice(service.price)}
              </option>
            ))}
          </select>
          {chosen && (
            <small className="field__hint">
              <Clock3 size={13} /> Duración estimada: {formatDuration(chosen.durationMinutes)}
            </small>
          )}
        </label>

        <label className="field field--full">
          <span>Nota adicional <em>(opcional)</em></span>
          <textarea
            rows={3}
            placeholder="Contanos si querés un estilo puntual, cómo lo usás, o cualquier detalle…"
            value={form.notes}
            onChange={(event) => onChange({ notes: event.target.value })}
          />
        </label>
      </div>

      <label className="consent">
        <input
          type="checkbox"
          checked={form.privacyAccepted}
          onChange={(event) => onChange({ privacyAccepted: event.target.checked })}
        />
        <span className="consent__box" aria-hidden="true" />
        <span>
          Acepto el uso de mis datos para gestionar y confirmar esta cita por WhatsApp.
          Ver <a href="#privacidad">política de privacidad</a>.
        </span>
      </label>

      <div className="step-tip">
        <ShieldCheck size={16} /> <MessageCircle size={16} />
        <span>Tus datos no se comparten con terceros. La agenda se actualiza en tiempo real.</span>
      </div>
    </div>
  );
}
