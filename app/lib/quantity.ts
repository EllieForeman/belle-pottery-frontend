// Basket quantities come from the browser, so check them before charging.
export function parseQuantity(value: unknown): number {
  const quantity = Number(value ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error(`Invalid quantity: ${value}`);
  }
  return quantity;
}
