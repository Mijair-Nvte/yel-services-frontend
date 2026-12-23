/** La empresa trabaja con la hora de Chicago, sin importar dónde esté quien consulta. */
const timeZone = "America/Chicago";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const formatMoney = (amount: number) => usd.format(amount);

/** Día de un momento exacto, en hora de la empresa. */
export const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("es-MX", {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("es-MX", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

/** Fecha sin hora ("2027-01-15"): se muestra tal cual, sin convertir de zona. */
export const formatPlainDate = (value: string) =>
  new Date(`${value}T12:00:00Z`).toLocaleDateString("es-MX", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Hoy en la empresa, como "2027-01-15". */
export const companyToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone });
