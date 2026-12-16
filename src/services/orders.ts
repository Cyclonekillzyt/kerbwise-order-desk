import type { OrdersResponse, OrderFilters, OrderDetails } from "@/types/Order";

export async function fetchOrders(filters: OrderFilters = {}): Promise<OrdersResponse>{
  const params = new URLSearchParams();

  if (filters.q && filters.q.trim() !== "") {
    params.set("q", filters.q.trim())
  }

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status)
  }

  if (filters.page !== undefined && filters.page > 0 ) {
    params.set("page", String(filters.page))
  }

  if (
    filters.size !== undefined &&
    Number.isInteger(filters.size) &&
    filters.size >= 1 &&
    filters.size <= 50
  ) {
    params.set("pageSize", String(filters.size));
  }

  if (filters.sort && filters.dir) {
    params.set("sort", filters.sort);
    params.set("dir", filters.dir);
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/api/orders?${queryString}` : "/api/orders";

  const response = await fetch(endpoint);

  if (!response.ok) {
    let errorMessage = `Failed to fetch orders (status ${response.status})`;

    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.error === "string") {
        errorMessage = errorData.error;
      } else if (errorData && typeof errorData.message === "string") {
        errorMessage = errorData.message;
      }
    } catch {
     
    }

    throw new Error(errorMessage);
  }

  return response.json() as Promise<OrdersResponse>;

}

async function readOrder(response: Response): Promise<OrderDetails> {
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const error = new Error(data?.error ?? "Something went wrong.");
    error.name = String(response.status);
    if (response.status === 404) error.message = "Order not found.";
    throw error;
  }
  return response.json();
}

export async function fetchOrder(id: string) {
  return readOrder(await fetch(`/api/orders/${encodeURIComponent(id)}`));
}

export async function fulfilOrder(id: string, version: number) {
  const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "fulfilled", version }),
  });
  return readOrder(response);
}
