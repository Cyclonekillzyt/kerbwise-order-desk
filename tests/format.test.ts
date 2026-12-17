import { describe, expect, it } from "vitest";
import {
  canFulfil,
  formatCurrency,
  formatCustomerName,
  formatDate,
  getPaymentStatus,
} from "@/utlis/orders";
import type { Order } from "@/types/Order";

const order = (status: string) => ({ status }) as Order;

describe("formatCustomerName", () => {
  it.each([
    ["Ben Wright", "Ben Wright"],
    ["Mary-Jane", "Mary Jane"],
    ["Ben/Wright.Jr", "Ben Wright Jr"],
    ["  Ben    Wright  ", "Ben Wright"],
    [null, "Unknown customer"],
    ["", "Unknown customer"],
  ])("formats %j", (input, expected) => {
    expect(formatCustomerName(input)).toBe(expected);
  });
});

describe("formatCurrency", () => {
  it.each([
    [176.99, "£176.99"],
    ["43", "£43.00"],
    ["1,065.90", "£1,065.90"],
    [null, "Unavailable"],
    ["abc", "Unavailable"],
  ])("formats %j", (input, expected) => {
    expect(formatCurrency(input)).toBe(expected);
  });
});

describe("formatDate", () => {
  it.each([
    ["2026-11-12T13:30:00Z", "12/11/2026"],
    [1794490200, "12/11/2026"],
    ["1794490200000", "12/11/2026"],
    ["not a date", "Unavailable"],
  ])("formats %j", (input, expected) => {
    expect(formatDate(input)).toBe(expected);
  });
});

describe("statuses", () => {
  it("accepts an uppercase status", () => {
    expect(getPaymentStatus(order("PAID"))).toBe("Paid");
    expect(canFulfil(order("PAID"))).toBe(true);
  });

  it("never treats an unknown status as paid", () => {
    expect(getPaymentStatus(order("refunded"))).toBe("unknown");
    expect(canFulfil(order("refunded"))).toBe(false);
  });
});
