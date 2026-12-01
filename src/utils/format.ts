const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return priceFormatter.format(value).replace(/\u00a0/g, " ");
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function formatHours(branch: { openTime: string; closeTime: string }): string {
  return `${branch.openTime} – ${branch.closeTime}`;
}

export function formatWeekdays(days: number[]): string {
  const labels = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const sorted = [...days].sort((a, b) => (a === 0 ? 7 : a) - (b === 0 ? 7 : b));
  if (sorted.length === 6 && !sorted.includes(0)) return "Lunes a sábado";
  if (sorted.length === 5 && !sorted.includes(0) && !sorted.includes(6)) return "Lunes a viernes";
  if (sorted.length === 1) return labels[sorted[0]];
  return sorted.map((d) => labels[d]).join(" · ");
}
