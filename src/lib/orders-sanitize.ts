export function withoutPhone<T extends { phone?: string }>(order: T) {
  const copy = { ...order };
  delete copy.phone;
  return copy;
}
