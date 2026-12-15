import type { OrdersResponse, OrderFilters } from "@/types/Order";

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