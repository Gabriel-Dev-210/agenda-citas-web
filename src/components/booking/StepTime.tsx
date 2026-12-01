import { useMemo } from "react";
import { CalendarDays, LoaderCircle, Moon, Sun, Sunset } from "lucide-react";
import type { Branch } from "../../types";
import { getDaySlots, groupSlots } from "../../utils/availability";
import { formatDateLong } from "../../utils/dates";

interface StepTimeProps {
  branch: Branch;
  date: string;
  bookedSlots: string[];
  bookedLoading: boolean;
  selectedTime: string;
  onSelect: (time: string) => void;
}

const periodIcons = { Mañana: Sun, Tarde: Sunset, Noche: Moon };

/** Paso 3: bloques horarios agrupados por mañana / tarde / noche. */
export function StepTime({
  branch,
  date,
  bookedSlots,
  bookedLoading,
  selectedTime,
  onSelect,
}: StepTimeProps) {
  const groups = useMemo(
    () => groupSlots(getDaySlots(branch, date || "", bookedSlots)),
    [branch, date, bookedSlots],
  );

  if (!date) {
    return (
      <div className="step-panel">
        <div className="step-panel__head">
          <span className="step-badge">PASO 3</span>
          <h3>¿A qué hora te esperamos?</h3>
        </div>
        <div className="empty-state">
          <span className="empty-state__icon"><CalendarDays size={28} /></span>
          <strong>Todavía no elegiste una fecha</strong>
          <p>Volvé al paso 2 y seleccioná un día para ver los horarios disponibles.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="step-panel">
      <div className="step-panel__head">
        <span className="step-badge">PASO 3</span>
        <h3>¿A qué hora te esperamos?</h3>
        <p>Horarios disponibles para {formatDateLong(date)} en {branch.name}.</p>
      </div>

      <div className="slots">
        {bookedLoading && (
          <div className="slots__loading"><LoaderCircle size={16} className="spin" /> Actualizando disponibilidad…</div>
        )}
        {groups.map((group) => {
          const Icon = periodIcons[group.label as keyof typeof periodIcons] ?? Sun;
          const free = group.slots.filter((slot) => slot.available).length;
          return (
            <div className="slots__group" key={group.label}>
              <div className="slots__group-head">
                <span><Icon size={16} /> {group.label}</span>
                <small>{free} disponible{free === 1 ? "" : "s"}</small>
              </div>
              <div className="slots__grid">
                {group.slots.map((slot) => (
                  <button
                    type="button"
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => onSelect(slot.time)}
                    className={`slot ${selectedTime === slot.time ? "slot--selected" : ""}`}
                    title={slot.reason === "booked" ? "Turno reservado" : slot.reason === "past" ? "Horario ya pasado" : undefined}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="calendar__footer">
        <span><i className="legend-dot legend-dot--available" /> Disponible</span>
        <span><i className="legend-dot legend-dot--closed" /> Ocupado o ya pasó</span>
      </div>
    </div>
  );
}
