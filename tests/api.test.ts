import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as listOrders } from "@/app/api/orders/route";
import { GET as getOrder, PATCH } from "@/app/api/orders/[id]/route";
import { ordersApiFetch } from "@/lib/orders-api";
import { fetchOrders } from "@/services/orders";
import { fetchOrder, fulfilOrder } from "@/services/orders";

vi.mock("@/lib/orders-api", () => ({ ordersApiFetch: vi.fn() }));

const provider = vi.mocked(ordersApiFetch);
const order = {
  id: "ord_1",
  status: "paid",
  phone: "+447000000000",
  version: 2,
};
const orderFilled = {
  id: "ord_1",
  status: "fulfilled",
  phone: "+447000000000",
  version: 3,
};
const request = (
  query = "",
  init?: ConstructorParameters<typeof NextRequest>[1],
) => new NextRequest(`http://test/api/orders${query}`, init);
const context = { params: Promise.resolve({ id: "ord_1" }) };
const patch = (body: object) =>
  request("/ord_1", { method: "PATCH", body: JSON.stringify(body) });

beforeEach(() => {
  provider.mockReset();
});

describe("API routes", () => {
  it("forwards query parameters and removes phone numbers", async () => {
    provider.mockResolvedValue(Response.json({ orders: [order], total: 1 }));
    const response = await listOrders(
      request("?q=ben&status=paid&page=2&sort=total&dir=asc"),
    );
    expect(provider).toHaveBeenCalledWith(
      "/orders?page=2&q=ben&status=paid&sort=total&dir=asc",
    );
    expect((await response.json()).orders[0]).not.toHaveProperty("phone");
  });

  it.each([
    "?page=0",
    "?pageSize=51",
    "?status=x",
    "?sort=phone",
    "?dir=up",
    "?q=%20",
    "?page=1&page=2",
  ])("rejects %s", async (query) => {
    expect((await listOrders(request(query))).status).toBe(400);
    expect(provider).not.toHaveBeenCalled();
  });

  it("removes the phone number from one order", async () => {
    provider.mockResolvedValue(Response.json(order));
    const response = await getOrder(request(), context);
    expect(await response.json()).not.toHaveProperty("phone");
  });

  it("passes on a missing order", async () => {
    provider.mockResolvedValue(Response.json({}, { status: 404 }));
    expect((await getOrder(request(), context)).status).toBe(404);
  });

  it("sends the version and removes the phone after fulfilling", async () => {
    provider
      .mockResolvedValueOnce(Response.json(order))
      .mockResolvedValueOnce(Response.json(orderFilled));
    const response = await PATCH(
      patch({ status: "fulfilled", version: 2 }),
      context,
    );
    expect(provider.mock.calls[1][1]?.body).toBe(
      '{"status":"fulfilled","version":2}',
    );
    expect(response.status).toBe(200);
    expect(await response.json()).not.toHaveProperty("phone");
  });

  it.each([404, 409, 422, 429])(
    "passes on a %i when fulfilling",
    async (status) => {
      provider.mockResolvedValue(Response.json({}, { status }));
      const response = await PATCH(
        patch({ status: "fulfilled", version: 2 }),
        context,
      );
      expect(response.status).toBe(status);
    },
  );

  it("rejects a request without a version", async () => {
    expect((await PATCH(patch({ status: "fulfilled" }), context)).status).toBe(
      400,
    );
  });
});

describe("services", () => {
  const stubFetch = (body: object, status = 200) => {
    const fake = vi.fn().mockResolvedValue(Response.json(body, { status }));
    vi.stubGlobal("fetch", fake);
    return fake;
  };

  it("leaves out empty filters", async () => {
    const fake = stubFetch({});
    await fetchOrders({ q: "  ", status: "all" });
    expect(fake).toHaveBeenCalledWith("/api/orders");
  });

  it("shows the API error message", async () => {
    stubFetch({ error: "Too busy" }, 500);
    await expect(fetchOrders()).rejects.toThrow("Too busy");
  });

  it("reports a missing order", async () => {
    stubFetch({}, 404);
    await expect(fetchOrder("nope")).rejects.toThrow("Order not found.");
  });

  it("keeps the status code on a conflict", async () => {
    const fake = stubFetch({ error: "Changed" }, 409);
    await expect(fulfilOrder("ord_1", 2)).rejects.toMatchObject({
      name: "409",
    });
    expect(JSON.parse(fake.mock.calls[0][1].body)).toEqual({
      status: "fulfilled",
      version: 2,
    });
  });
});
