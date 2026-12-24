export function safeBack(back: unknown) {
  return typeof back === "string" &&
    /^\/(account|movies|shows|bookings)(\/[a-zA-Z0-9-]+)?$/.test(back)
    ? back
    : "/account";
}
