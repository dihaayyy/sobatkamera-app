export const DEPOSIT_RATE = 0.3;

export const depositFor = (rentTotal: number) => Math.round(rentTotal * DEPOSIT_RATE);

export const toDateInput = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

export const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + days);
  return toDateInput(date);
};
