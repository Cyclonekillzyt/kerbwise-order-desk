import "server-only";

const API_URL = process.env.ORDERS_API_URL;
const API_KEY = process.env.ORDERS_API_KEY;

export async function ordersApiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  if (!API_KEY || !API_URL) {
    throw new Error("Orders API environment variable are missing.");
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${API_KEY}`);
  headers.set("Accept", "application/json");

  const response = await fetch(`${API_URL.replace(/\/+$/, "")}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
  return response;
}


