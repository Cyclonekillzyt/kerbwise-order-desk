import { Order } from "@/types/Order";

export function formatCustomerName(name: unknown): string {
  if (typeof name !== "string") {
    return "Unknown customer";
  }

  const trimmedName = name
    .replace(/[-/.]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

  if (trimmedName === "") {
    return "Unknown customer";
  }
  return trimmedName;
}

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function formatCurrency(amount: unknown): string {
  let value: number;

  if (typeof amount === "number") {
    value = amount;
  } else if (typeof amount === "string") {
    const trimmed = amount.trim().replaceAll(",", "");
    if (trimmed === "") {
      return "Unavailable";
    }
    value = Number(trimmed);
  } else {
    return "Unavailable";
  }

  if (!Number.isFinite(value)) {
    return "Unavailable";
  }

  return currencyFormatter.format(value);
}

export function formatDate(iso: unknown): string {
  if (iso === null || iso === undefined || iso === "") {
    return "Unavailable";
  }

  let value: string | number;

  if (typeof iso === "number") {
    value = convertUnixTimestamp(iso);
  } else if (typeof iso === "string") {
    const trimmed = iso.trim();

    if (trimmed === "") {
      return "Unavailable";
    }

    if (/^[+-]?\d+(\.\d+)?$/.test(trimmed)) {
      value = convertUnixTimestamp(Number(trimmed));
    } else {
      value = trimmed;
    }
  } else {
    return "Unavailable";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleDateString("en-GB");
}

function convertUnixTimestamp(ts: number): number {
  if (!Number.isFinite(ts)) {
    return Number.NaN;
  }
  return Math.abs(ts) < 1e12 ? ts * 1000 : ts;
}

export function formatAddress(address: unknown): string {
  if (typeof address === "string") return address.trim();
  if (typeof address !== "object" || address === null) return "";

  const { line1, area } = address as { line1?: string; area?: string };
  return [line1, area].filter(Boolean).join(", ");
}

export function getPaymentStatus(order: Order) {
  const status = order.status.toLowerCase();

  switch (status) {
    case "fulfilled":
    case "paid":
      return "Paid";
    case "new":
      return "Unpaid";
    case "on_hold":
    case "on hold":
      return "On Hold";
    case "cancelled":
      return "Cancelled";
    default: return "unknown"
  }
}

export function getFulfilmentStatus(order: Order) {
  if (order.status.toLowerCase() === "fulfilled") return "Fulfilled";
  if (order.status.toLowerCase() === "cancelled") return "Cancelled";
  return "Not fulfilled";
}

export function canFulfil(order: Order) {
  return order.status.toLowerCase() === "paid";
}

export function toClassName(label: string) {
  return label.toLowerCase().replace(/\s+/g, "-");
}
