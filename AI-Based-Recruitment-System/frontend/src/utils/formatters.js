export function formatDateTime(value) {
  if (!value) {
    return "--";
  }
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatNumber(value) {
  return new Intl.NumberFormat().format(value ?? 0);
}
