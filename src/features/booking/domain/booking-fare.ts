const audFormatter = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  currencyDisplay: "code",
});

export function formatBookingFare(cents: number) {
  return audFormatter.format(cents / 100);
}

export function isBookingFareCents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
