import { Check, Clock3, MapPin } from "lucide-react";
import type { Branch } from "../../types";
import { formatHours, formatWeekdays } from "../../utils/format";

interface StepBranchProps {
  branches: Branch[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Paso 1: selección de sucursal (tarjetas con aria-pressed). */
export function StepBranch({ branches, selectedId, onSelect }: StepBranchProps) {
  return (
    <div className="step-panel">
      <div className="step-panel__head">
        <span className="step-badge">PASO 1</span>
        <h3>¿En qué sucursal te atendemos?</h3>
        <p>Elegí el local que mejor te quede. Después vas a poder elegir día y horario.</p>
      </div>

      <div className="branch-picker">
        {branches.map((branch) => {
          const selected = branch.id === selectedId;
          return (
            <button
              type="button"
              key={branch.id}
              className={`pick-card ${selected ? "pick-card--selected" : ""}`}
              onClick={() => onSelect(branch.id)}
              aria-pressed={selected}
            >
              <span className="pick-card__check"><Check size={14} strokeWidth={3} /></span>
              <span className="pick-card__head">
                <MapPin size={17} />
                <strong>{branch.name}</strong>
              </span>
              <span className="pick-card__address">{branch.address}, {branch.neighborhood}</span>
              <span className="pick-card__meta">
                <Clock3 size={14} /> {formatWeekdays(branch.openDays)} · {formatHours(branch)}
              </span>
              <span className="pick-card__tag"><span className="dot dot--green" /> {branch.availabilityLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
