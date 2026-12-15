import { Order } from "@/types/Order";

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function formatCurrency(amount: number) {
  return currencyFormatter.format(amount);
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB");
}

export function getPaymentStatus(order: Order) {
  if (order.status === "cancelled") return "Cancelled";
  return order.status === "new" ? "Unpaid" : "Paid";
}

export function getFulfilmentStatus(order: Order) {
  if (order.status === "fulfilled") return "Fulfilled";
  if (order.status === "cancelled") return "Cancelled";
  return "Not fulfilled";
}

export function canFulfil(order: Order) {
  return order.status === "paid";
}

export function toClassName(label: string) {
  return label.toLowerCase().replace(/\s+/g, "-");
}
