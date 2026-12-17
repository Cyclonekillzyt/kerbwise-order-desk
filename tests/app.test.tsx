import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OrderModal from "@/components/OrderModal";
import Pagination from "@/components/Pagination";
import ThemeToggle from "@/components/ThemeToggle";
import Toasts from "@/components/Toast";
import { useToasts } from "@/hooks/useToast";
import { useOrders } from "@/hooks/useOrders";
import { fetchOrder, fetchOrders, fulfilOrder } from "@/services/orders";
import { formatAddress } from "@/utlis/orders";
import { renderHook } from "@testing-library/react";
import type { OrderDetails } from "@/types/Order";

vi.mock("@/services/orders", () => ({
  fetchOrder: vi.fn(),
  fetchOrders: vi.fn(),
  fulfilOrder: vi.fn(),
}));

const order: OrderDetails = {
  id: "ord_1", number: 2201, customerName: "Ben Wright", status: "paid", total: 43, itemCount: 2,
  createdAt: "2026-11-12T13:30:00Z", channel: "web", version: 1, notes: "Ring the bell",
  address: { line1: "1 Mare Street", area: "Hackney" },
  lines: [{ name: "Bread", qty: 2, lineTotal: 43 }],
};

beforeEach(() => {
  vi.resetAllMocks();
});

function renderModal() {
  const props = { onClose: vi.fn(), onUpdated: vi.fn(), showToast: vi.fn() };
  render(<OrderModal orderId="ord_1" {...props} />);
  return props;
}
const fulfilButton = () => screen.findByRole("button", { name: "Mark as fulfilled" });

describe("OrderModal", () => {
  it("shows the details without multiplying the line total", async () => {
    vi.mocked(fetchOrder).mockResolvedValue(order);
    renderModal();
    expect(await screen.findByText("Address: 1 Mare Street, Hackney")).toBeInTheDocument();
    expect(screen.getByText("Notes: Ring the bell")).toBeInTheDocument();
    expect(screen.getByText("£43.00")).toBeInTheDocument();
    expect(screen.queryByText("£86.00")).not.toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    vi.mocked(fetchOrder).mockRejectedValue(new Error("Order not found."));
    renderModal();
    expect(await screen.findByRole("alert")).toHaveTextContent("Order not found.");
  });

  it.each(["new", "fulfilled", "cancelled"] as const)("cannot fulfil a %s order", async (status) => {
    vi.mocked(fetchOrder).mockResolvedValue({ ...order, status });
    renderModal();
    await screen.findByText("Order #2201");
    expect(screen.queryByRole("button", { name: "Mark as fulfilled" })).not.toBeInTheDocument();
  });

  it("fulfils a paid order", async () => {
    vi.mocked(fetchOrder).mockResolvedValue(order);
    vi.mocked(fulfilOrder).mockResolvedValue({ ...order, status: "fulfilled" });
    const props = renderModal();
    await userEvent.click(await fulfilButton());
    expect(fulfilOrder).toHaveBeenCalledWith("ord_1", 1);
    expect(props.showToast).toHaveBeenCalledWith("Order successfully fulfilled.", "success");
    expect(props.onUpdated).toHaveBeenCalled();
  });

  it("reloads the order after a conflict", async () => {
    vi.mocked(fetchOrder).mockResolvedValueOnce(order).mockResolvedValue({ ...order, status: "cancelled" });
    vi.mocked(fulfilOrder).mockRejectedValue(Object.assign(new Error("Changed"), { name: "409" }));
    const props = renderModal();
    await userEvent.click(await fulfilButton());
    expect(props.showToast).toHaveBeenCalledWith("Another user updated this order.", "info");
    expect(screen.queryByRole("button", { name: "Mark as fulfilled" })).not.toBeInTheDocument();
  });

  it("closes with the Close button", async () => {
    vi.mocked(fetchOrder).mockResolvedValue(order);
    const props = renderModal();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(props.onClose).toHaveBeenCalled();
  });
});

describe("useOrders", () => {
  const page = (total: number) => ({ orders: [order], page: 1, pageSize: 25, total });
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it("loads orders, then polls", async () => {
    vi.useFakeTimers();
    vi.mocked(fetchOrders).mockResolvedValue(page(1));
    const onNewOrder = vi.fn();
    const { result, unmount } = renderHook(() => useOrders(onNewOrder));
    await wait(0);
    expect(result.current.orders).toHaveLength(1);
    await wait(12000);
    expect(fetchOrders).toHaveBeenCalledTimes(4);
    unmount();
    await wait(30000);
    expect(fetchOrders).toHaveBeenCalledTimes(4);
  });

  it("announces a new order", async () => {
    vi.useFakeTimers();
    let total = 1;
    vi.mocked(fetchOrders).mockImplementation(async () => page(total));
    const onNewOrder = vi.fn();
    renderHook(() => useOrders(onNewOrder));
    await wait(0);
    total = 2;
    await wait(12000);
    expect(onNewOrder).toHaveBeenCalled();
  });
});

describe("toasts", () => {
  it("adds, dismisses and expires", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useToasts());
    act(() => result.current.showToast("One"));
    act(() => result.current.dismissToast(result.current.toasts[0].id));
    expect(result.current.toasts).toHaveLength(0);
    act(() => result.current.showToast("Two"));
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.toasts).toHaveLength(0);
  });

  it("has a dismiss button", async () => {
    const onDismiss = vi.fn();
    render(<Toasts toasts={[{ id: 1, message: "Saved", type: "success" }]} onDismiss={onDismiss} />);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledWith(1);
  });
});

describe("other parts", () => {
  it("disables Previous on the first page", () => {
    render(<Pagination currentPage={1} totalPages={3} loading={false} pageInput="1"
      onPrevious={vi.fn()} onNext={vi.fn()} onPageInputChange={vi.fn()} onPageInputBlur={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("switches and saves the theme", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByRole("button"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("copes with a missing address", () => {
    expect(formatAddress(undefined)).toBe("");
  });
});
