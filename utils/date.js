export function formatDate(date, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(new Date(date));
}
