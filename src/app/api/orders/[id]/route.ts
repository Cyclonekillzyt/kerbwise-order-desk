import { ordersApiFetch } from "@/lib/orders-api";
import { NextRequest, NextResponse } from "next/server";
import { withoutPhone } from "@/lib/orders-sanitize";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const response = await ordersApiFetch(`/orders/${id}`);

    if (!response.ok) {
      console.error(
        "Orders provider returned an error:",
        response.status,
        response.statusText,
      );
      return NextResponse.json(
        {
          error: "Unable to retrieve orders from the provider",
        },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(withoutPhone(data));
  } catch (error) {
    console.error("Unexpected error forwarding request:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      { status: 500 },
    );
  }
}

const ALLOWED_STATUSES = new Set(["fulfilled", "cancelled"]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Request must be a json object" },
        { status: 400 },
      );
    }

    const { status, version } = body as Record<string, unknown>;

    if (typeof status !== "string" || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Status must be fulfilled or cancelled" },
        { status: 400 },
      );
    }

    if (
      typeof version !== "number" ||
      !Number.isInteger(version) ||
      version < 0
    ) {
      return NextResponse.json(
        { error: "Version must be a non-negative integer." },
        { status: 400 },
      );
    }

    const response = await ordersApiFetch(`/orders/${id}`);

    if (!response.ok) {
      console.error(
        "Orders provider returned an error:",
        response.status,
        response.statusText,
      );
      return NextResponse.json(
        {
          error: "Unable to retrieve orders from the provider",
        },
        { status: response.status },
      );
    }

    const data = await response.json();
    
    if (data.version !== version) {
      return NextResponse.json(
        { error: "This order has changed. Refresh it before trying again." },
        { status: 409 },
      );
    }

    if (status === "fulfilled" && String(data.status).toLowerCase() !== "paid") {
      return NextResponse.json(
        { error: "Only paid orders can be fulfilled." },
        { status: 422 },
      );
    }

    const updateResponse = await ordersApiFetch(`/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: status,
        version: version,
      }),
    });

    if (!updateResponse.ok) {
      console.error(
        "Order update failed:",
        updateResponse.status,
        updateResponse.statusText,
      );

      const messages: Record<number, string> = {
        404: "Order not found.",
        409: "This order has changed. Refresh it before trying again.",
        422: "The requested order status change is not allowed.",
        429: "Too many requests. Please try again shortly.",
      };

      return NextResponse.json(
        {
          error: messages[updateResponse.status] ?? "Unable to update order",
        },
        { status: updateResponse.status },
      );
    }

    const updatedOrder = await updateResponse.json();
    return NextResponse.json(withoutPhone(updatedOrder));
  } catch (error) {
    console.error("Unexpected error updating order:", error);
    return NextResponse.json(
      {
        error: "Something went wrong while updating the order.",
      },
      { status: 500 },
    );
  }
}
