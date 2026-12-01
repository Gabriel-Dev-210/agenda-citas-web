import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import type { Branch } from "../../types";
import {
  fromISODate,
  getCalendarCells,
  isOpenDay,
  isPastDate,
  monthLabel,
  shiftMonth,
  todayISO,
  weekdayLabels,
} from "../../utils/dates";
import { formatHours, formatWeekdays } from "../../utils/format";

interface StepDateProps {
  branch: Branch;
  selectedDate: string;
  onSelect: (date: string) => void;
}

/** Paso 2: calendario mensual. Deshabilita fechas pasadas y días cerrados del branch. */
export function StepDate({ branch, selectedDate, onSelect }: StepDateProps) {
  const initial = fromISODate(selectedDate || todayISO());
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const cells = useMemo(() => getCalendarCells(view.year, view.month), [view.year, view.month]);

  const current = new Date();
  const canGoBack =
    view.year > current.getFullYear() ||
    (view.year === current.getFullYear() && view.month > current.getMonth());

  const changeMonth = (delta: number) => setView((value) => shiftMonth(value.year, value.month, delta));

  return (
    <div className="step-panel">
      <div className="step-panel__head">
        <span className="step-badge">PASO 2</span>
        <h3>¿Qué día te viene bien?</h3>
        <p>
          Turnos en {branch.name}: {formatWeekdays(branch.openDays)}, {formatHours(branch)}.
          Los días cerrados y las fechas pasadas aparecen deshabilitados.
        </p>
      </div>

      <div className="calendar">
        <div className="calendar__header">
          <button
            type="button"
            className="calendar__nav"
            onClick={() => changeMonth(-1)}
            disabled={!canGoBack}
            aria-label="Mes anterior"
          >
            <ChevronLeft size={19} />
          </button>
          <div className="calendar__month">
            <CalendarDays size={17} />
            <strong>{monthLabel(view.year, view.month)}</strong>
          </div>
          <button
            type="button"
            className="calendar__nav"
            onClick={() => changeMonth(1)}
            aria-label="Mes siguiente"
          >
            <ChevronRight size={19} />
          </button>
        </div>

        <div className="calendar__weekdays">
          {weekdayLabels.map((label) => <span key={label}>{label}</span>)}
        </div>

        <div className="calendar__grid">
          {cells.map((cell) => {
            const selectable = cell.inMonth && !isPastDate(cell.iso) && isOpenDay(branch, cell.iso);
            const selected = cell.iso === selectedDate;
            const today = cell.iso === todayISO();
            return (
              <button
                type="button"
                key={cell.iso}
                disabled={!selectable}
                onClick={() => onSelect(cell.iso)}
                className={[
                  "calendar__day",
                  cell.inMonth ? "" : "calendar__day--outside",
                  selected ? "calendar__day--selected" : "",
                  today ? "calendar__day--today" : "",
                ].filter(Boolean).join(" ")}
                aria-pressed={selected}
              >
                {cell.day}
                {selectable && !selected && <span className="calendar__dot" />}
              </button>
            );
          })}
        </div>

        <div className="calendar__footer">
          <span><i className="legend-dot legend-dot--available" /> Disponible</span>
          <span><i className="legend-dot legend-dot--closed" /> Cerrado / sin turnos</span>
        </div>
      </div>

      <div className="step-tip">
        <Clock3 size={16} />
        <span>Los turnos se liberan en bloques de {branch.slotMinutes} minutos.</span>
      </div>
    </div>
  );
}
