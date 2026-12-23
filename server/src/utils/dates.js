import { env } from '../config/env.js';

const DAY_MS = 86_400_000;
const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: env.APP_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});

/** YYYY-MM-DD in the app time zone. */
export const dateString = (at = new Date()) => formatter.format(at);

export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY_MS).toISOString().slice(0, 10);

/** 1 on the start date; below 1 before the test starts. */
export const dayNumber = (startDate, date = dateString()) =>
  Math.round((Date.parse(date) - Date.parse(startDate)) / DAY_MS) + 1;
