/**
 * Date utilities that respect local timezone (Colombia UTC-5)
 * Always use these functions instead of toISOString() to avoid timezone shift issues
 */

export const getLocalDateString = (date = null) => {
  const d = date ? new Date(date) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTodayString = () => getLocalDateString();

/**
 * Convierte un timestamp ISO (ej. "2026-11-30T00:00:00.000Z") o un Date al
 * formato yyyy-mm-dd que espera <input type="date">, sin correr el día al
 * aplicar el timezone local (Colombia UTC-5).
 */
export const toDateInputValue = (value) => {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
};

/**
 * Formatea fechas guardadas como medianoche UTC (new Date('YYYY-MM-DD')).
 * Usar toLocaleDateString() sin timeZone en Colombia (UTC-5) muestra el día
 * anterior; este helper muestra exactamente la fecha stored.
 */
export const formatStoredDate = (value) => {
  const datePart = toDateInputValue(value);
  if (!datePart) return '';
  const [year, month, day] = datePart.split('-');
  return `${day}/${month}/${year}`;
};

export const formatDateSpanish = (dateStr) => {
  if (!dateStr) return '...';
  try {
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return dateStr;
  }
};

export const toLocaleDateString = (date, format = 'en-CA') => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString(format === 'en-CA' ? 'en-CA' : format);
};
