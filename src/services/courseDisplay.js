export function courseDurationLabel(value) {
  const hours = Number(value);
  return Number.isFinite(hours) && hours > 0 ? `${hours.toLocaleString('it-IT')} ore` : 'Durata da definire';
}
