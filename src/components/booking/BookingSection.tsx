import { AlertCircle, ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, X } from "lucide-react";
import { useBooking, type BookingRequest } from "../../hooks/useBooking";
import type { Catalog } from "../../hooks/useCatalog";
import { formatDateLong } from "../../utils/dates";
import { Confirmation } from "./Confirmation";
import { StepBranch } from "./StepBranch";
import { StepDate } from "./StepDate";
import { StepDetails } from "./StepDetails";
import { StepTime } from "./StepTime";

interface BookingSectionProps {
  bookingRequest: BookingRequest | null;
  catalog: Catalog;
}

const steps = [
  { id: 1, label: "Sucursal", hint: "Elegí una sucursal para continuar" },
  { id: 2, label: "Fecha", hint: "Seleccioná una fecha disponible" },
  { id: 3, label: "Horario", hint: "Elegí un horario" },
  { id: 4, label: "Datos", hint: "Completá tus datos para revisar la cita" },
];

/** Orquesta los 4 pasos, la barra de progreso y la pantalla de revisión final. */
export function BookingSection({ bookingRequest, catalog }: BookingSectionProps) {
  const booking = useBooking(bookingRequest, catalog);

  return (
    <section className="section booking" id="reserva">
      <div className="container">
        <div className="section__heading section__heading--center">
          <span className="eyebrow"><span className="eyebrow__dot" /> RESERVA ONLINE</span>
          <h2 className="section__title">Agenda tu <span>cita.</span></h2>
          <p className="section__lead section__lead--center">
            Cuatro pasos simples y listo. Elegí dónde, cuándo y a qué hora; nosotros preparamos todo.
          </p>
        </div>

        {catalog.error && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={17} /> No se pudo cargar la agenda: {catalog.error}
          </div>
        )}

        {booking.notice && (
          <div className="notice" role="status">
            <Check size={16} /> {booking.notice}
            <button onClick={booking.dismissNotice} aria-label="Cerrar aviso"><X size={15} /></button>
          </div>
        )}

        {booking.confirmation ? (
          <Confirmation
            appointment={booking.confirmation}
            branch={booking.selectedBranch}
            service={booking.selectedService}
            onEdit={booking.edit}
            onReset={booking.reset}
          />
        ) : (
          <div className="booking__shell">
            <div className="booking__meta">
              <span className="booking__provider"><span className="dot dot--green" /> Validación de datos en el navegador</span>
              <span className="booking__secure">Sin registro ni costo · Envía por WhatsApp</span>
            </div>

            <div className="stepper-wrap">
              <ol className="stepper">
              {steps.map((item) => {
                const status = item.id < booking.step ? "done" : item.id === booking.step ? "active" : "upcoming";
                return (
                  <li key={item.id} className={`stepper__item stepper__item--${status}`}>
                    <button
                      type="button"
                      onClick={() => booking.goToStep(item.id)}
                      disabled={item.id > booking.step}
                      aria-current={status === "active" ? "step" : undefined}
                    >
                      <span className="stepper__number">{status === "done" ? <Check size={15} strokeWidth={3} /> : item.id}</span>
                      <span className="stepper__label">{item.label}</span>
                    </button>
                  </li>
                );
              })}
              </ol>
              <div className="stepper-progress" aria-hidden="true">
                <span className="stepper-progress__fill" style={{ width: `${((booking.step - 1) / 3) * 100}%` }} />
              </div>
            </div>

            {(booking.selectedBranch || booking.date || booking.time) && (
              <div className="booking__summary">
                {booking.selectedBranch && (
                  <span><MapPin size={14} /> {booking.selectedBranch.name}</span>
                )}
                {booking.date && <span><CalendarDays size={14} /> {formatDateLong(booking.date)}</span>}
                {booking.time && <span><Clock3 size={14} /> {booking.time}</span>}
              </div>
            )}

            <div className="booking__card" key={booking.step}>
              {booking.step === 1 && (
                <StepBranch branches={booking.branches} selectedId={booking.branchId} onSelect={booking.selectBranch} />
              )}
              {booking.step === 2 && booking.selectedBranch && (
                <StepDate branch={booking.selectedBranch} selectedDate={booking.date} onSelect={booking.selectDate} />
              )}
              {booking.step === 3 && booking.selectedBranch && (
                <StepTime
                  branch={booking.selectedBranch}
                  date={booking.date}
                  bookedSlots={booking.bookedSlots}
                  bookedLoading={booking.bookedLoading}
                  selectedTime={booking.time}
                  onSelect={booking.setTime}
                />
              )}
              {booking.step === 4 && (
                <StepDetails form={booking.form} services={booking.services} onChange={booking.updateForm} />
              )}

            </div>

            <div className="booking__footer">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => booking.goToStep(booking.step - 1)}
                disabled={booking.step === 1}
              >
                <ArrowLeft size={16} /> Atrás
              </button>

              <div className="booking__footer-right">
                <span className="booking__hint">
                  {booking.stepValid ? "Todo listo para continuar" : steps[booking.step - 1].hint}
                </span>
                {booking.step < 4 ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => booking.goToStep(booking.step + 1)}
                    disabled={!booking.stepValid}
                  >
                    Continuar <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={booking.submit}
                    disabled={!booking.stepValid}
                  >
                    Revisar cita <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
