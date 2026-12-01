import { useCallback, useEffect, useMemo, useState } from "react";
import { appointmentsService } from "../services/appointmentsService";
import type { BookingSummary } from "../types";
import { isOpenDay, isPastDate } from "../utils/dates";
import type { Catalog } from "./useCatalog";

export interface BookingForm {
  customerName: string;
  phone: string;
  serviceId: string;
  notes: string;
  privacyAccepted: boolean;
}

const emptyForm: BookingForm = {
  customerName: "",
  phone: "",
  serviceId: "",
  notes: "",
  privacyAccepted: false,
};

export interface BookingRequest {
  branchId?: string;
  nonce: number;
}

/**
 * Estado central del reservador: pasos, selección, validación y resumen final.
 * El envío no persiste datos; la persistencia es opcional (ver `src/services/`).
 */
export function useBooking(bookingRequest: BookingRequest | null, catalog: Catalog) {
  const { branches, services } = catalog;

  const [step, setStep] = useState(1);
  const [branchId, setBranchId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [bookedLoading, setBookedLoading] = useState(false);
  const [form, setForm] = useState<BookingForm>(emptyForm);
  const [confirmation, setConfirmation] = useState<BookingSummary | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Preselección de sucursal al llegar desde una tarjeta "Agendar".
  useEffect(() => {
    if (!bookingRequest) return;
    if (bookingRequest.branchId) {
      setBranchId(bookingRequest.branchId);
      setDate("");
      setTime("");
      setConfirmation(null);
      setStep(1);
      const branch = branches.find((item) => item.id === bookingRequest.branchId);
      setNotice(branch ? `Preseleccionamos ${branch.name}. Confirmá el paso 1 para continuar.` : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingRequest?.nonce]);

  // Disponibilidad del día elegido: se consulta al repositorio activo.
  useEffect(() => {
    if (!branchId || !date || isPastDate(date)) {
      setBookedSlots([]);
      return;
    }
    let alive = true;
    setBookedLoading(true);
    appointmentsService
      .getBookedSlots(branchId, date)
      .then((slots) => {
        if (alive) setBookedSlots(slots);
      })
      .catch(() => {
        if (alive) setBookedSlots([]);
      })
      .finally(() => {
        if (alive) setBookedLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [branchId, date]);

  const selectedBranch = useMemo(
    () => branches.find((branch) => branch.id === branchId),
    [branches, branchId],
  );
  const selectedService = useMemo(
    () => services.find((service) => service.id === form.serviceId),
    [services, form.serviceId],
  );

  const selectBranch = useCallback((id: string) => {
    setBranchId(id);
    setDate("");
    setTime("");
    setNotice(null);
  }, []);

  const selectDate = useCallback((value: string) => {
    setDate(value);
    setTime("");
  }, []);

  const updateForm = useCallback((patch: Partial<BookingForm>) => {
    setForm((current) => ({ ...current, ...patch }));
  }, []);

  const stepValid = useMemo(() => {
    switch (step) {
      case 1:
        return Boolean(branchId);
      case 2:
        return Boolean(date) && !isPastDate(date) && Boolean(selectedBranch && isOpenDay(selectedBranch, date));
      case 3:
        return Boolean(time);
      case 4:
        return (
          form.customerName.trim().length >= 3 &&
          form.phone.replace(/\D/g, "").length >= 8 &&
          Boolean(form.serviceId) &&
          form.privacyAccepted
        );
      default:
        return false;
    }
  }, [step, branchId, date, selectedBranch, time, form]);

  const goToStep = useCallback(
    (target: number) => {
      setNotice(null);
      if (target < step) {
        setStep(target);
        return;
      }
      if (target === step + 1 && stepValid) setStep(target);
    },
    [step, stepValid],
  );

  /**
   * El botón final solo valida y arma el resumen. No guarda nada: la pantalla
   * de revisión es la confirmación y desde ahí se envía por WhatsApp.
   */
  const submit = useCallback(() => {
    if (!selectedBranch || !date || !time || !form.serviceId) return;
    setConfirmation({
      branchId: selectedBranch.id,
      date,
      time,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      serviceId: form.serviceId,
      notes: form.notes.trim(),
    });
  }, [selectedBranch, date, time, form]);

  /** Vuelve al formulario sin perder los datos ya cargados. */
  const edit = useCallback(() => {
    setConfirmation(null);
    setStep(4);
  }, []);

  const reset = useCallback(() => {
    setConfirmation(null);
    setStep(1);
    setBranchId("");
    setDate("");
    setTime("");
    setBookedSlots([]);
    setForm(emptyForm);
    setNotice(null);
  }, []);

  return {
    branches,
    services,
    step,
    branchId,
    date,
    time,
    bookedSlots,
    bookedLoading,
    form,
    confirmation,
    notice,
    selectedBranch,
    selectedService,
    stepValid,
    selectBranch,
    selectDate,
    setTime,
    updateForm,
    goToStep,
    submit,
    edit,
    reset,
    dismissNotice: () => setNotice(null),
  };
}
