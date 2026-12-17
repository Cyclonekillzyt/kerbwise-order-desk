import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import OrdersTable from "@/components/OrdersTable";
import OrdersToolbar from "@/components/OrdersToolbar";
import type { Order } from "@/types/Order";

const longName = "Alexandria Bartholomew Constantine Okafor Hughes";
const order: Order = {
  id: "ord_1", number: 2201, customerName: longName, status: "paid", total: 43,
  itemCount: 1, createdAt: "2026-11-12T13:30:00Z", channel: "web", version: 1,
};

function renderTable(props = {}) {
  const handlers = { onSort: vi.fn(), onSelect: vi.fn() };
  render(
    <OrdersTable orders={[order]} loading={false} error={null} emptyMessage="No orders found."
      sortField={null} sortDir="desc" {...handlers} {...props} />,
  );
  return handlers;
}

describe("OrdersTable", () => {
  it.each([
    [{ loading: true }, "Loading orders..."],
    [{ error: "Server down" }, "Server down"],
    [{ orders: [] }, "No orders found."],
  ])("shows a message for %j", (props, message) => {
    renderTable(props);
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it("shows the order with its statuses written out", () => {
    renderTable();
    expect(screen.getByText("£43.00")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByText("Not fulfilled")).toBeInTheDocument();
  });

  it("keeps the full name for the tooltip", () => {
    renderTable();
    expect(screen.getByText(longName).parentElement).toHaveAttribute("data-tooltip", longName);
  });

  it("sorts and opens an order", async () => {
    const { onSort, onSelect } = renderTable();
    await userEvent.click(screen.getByRole("button", { name: "Total" }));
    await userEvent.click(screen.getByText("ord_1"));
    expect(onSort).toHaveBeenCalledWith("total");
    expect(onSelect).toHaveBeenCalledWith("ord_1");
  });
});

describe("OrdersToolbar", () => {
  it("handles typing, Enter and the status list", async () => {
    const onSearchChange = vi.fn();
    const onSearchSubmit = vi.fn((e) => e.preventDefault());
    const onStatusChange = vi.fn();
    render(
      <OrdersToolbar searchInput="" statusFilter="all" onSearchChange={onSearchChange}
        onSearchSubmit={onSearchSubmit} onStatusChange={onStatusChange} />,
    );
    await userEvent.type(screen.getByRole("searchbox"), "2{Enter}");
    await userEvent.selectOptions(screen.getByRole("combobox"), "paid");
    expect(onSearchChange).toHaveBeenCalled();
    expect(onSearchSubmit).toHaveBeenCalled();
    expect(onStatusChange).toHaveBeenCalled();
  });
});
