export const HOLIDAY_START_MONTH = 11; // Diciembre
export const HOLIDAY_START_DAY = 1;
export const HOLIDAY_END_MONTH = 0; // Enero
export const HOLIDAY_END_DAY = 6;

/**
 * Indica si la fecha cae dentro de la temporada navideña (1 dic – 6 ene).
 * Usa la fecha/hora local del dispositivo.
 */
export function isHolidaySeason(now: Date = new Date()): boolean {
  const month = now.getMonth();
  const day = now.getDate();

  if (month === HOLIDAY_START_MONTH) return day >= HOLIDAY_START_DAY;
  if (month === HOLIDAY_END_MONTH) return day <= HOLIDAY_END_DAY;
  return false;
}
