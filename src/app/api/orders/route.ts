import { ordersApiFetch } from "@/lib/orders-api";
import { NextRequest, NextResponse } from "next/server";
import { withoutPhone } from "@/lib/orders-sanitize";

const ALLOWED_STATUSES = new Set(["new", "paid", "fulfilled", "cancelled"]);
const ALLOWED_SORTS = new Set(["createdAt", "total", "customer", "status"]);
const ALLOWED_DIRS = new Set(["asc", "desc"]);
const ALLOWED_PARAMS = new Set([
  "page",
  "pageSize",
  "q",
  "status",
  "sort",
  "dir",
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cleanParams = new URLSearchParams();

    for (const param of ALLOWED_PARAMS) {
      if (searchParams.getAll(param).length > 1) {
        return NextResponse.json(
          { error: `Duplicate query parameter: ${param}` },
          { status: 400 },
        );
      }
    }

    const page = searchParams.get("page");

    if (page !== null) {
      const parsedPage = Number(page);

      if (!Number.isInteger(parsedPage) || parsedPage <= 0) {
        return NextResponse.json(
          { error: "Page must be a positive integer." },
          { status: 400 },
        );
      }

      cleanParams.set("page", String(parsedPage));
    }

    const pageSize = searchParams.get("pageSize");

    if (pageSize !== null) {
      const parsedSize = Number(pageSize);

      if (!Number.isInteger(parsedSize) || parsedSize <= 0 || parsedSize > 50) {
        return NextResponse.json(
          { error: "Page size must be between 1 and 50." },
          { status: 400 },
        );
      }

      cleanParams.set("pageSize", String(parsedSize));
    }

    const q = searchParams.get("q");

    if (q !== null) {
      if (q.trim().length === 0) {
        return NextResponse.json(
          { error: "Search query cannot be empty." },
          { status: 400 },
        );
      }

      cleanParams.set("q", q.trim());
    }

    const status = searchParams.get("status");

    if (status !== null) {
      if (!ALLOWED_STATUSES.has(status)) {
        return NextResponse.json(
          { error: "Invalid order status." },
          { status: 400 },
        );
      }

      cleanParams.set("status", status);
    }

    const sort = searchParams.get("sort");

    if (sort !== null) {
      if (!ALLOWED_SORTS.has(sort)) {
        return NextResponse.json(
          { error: "Invalid sort field." },
          { status: 400 },
        );
      }

      cleanParams.set("sort", sort);
    }

    const dir = searchParams.get("dir");

    if (dir !== null) {
      if (!ALLOWED_DIRS.has(dir)) {
        return NextResponse.json(
          { error: "Invalid sort direction." },
          { status: 400 },
        );
      }

      cleanParams.set("dir", dir);
    }

    const queryString = cleanParams.toString();
    const endpoint = queryString ? `/orders?${queryString}` : "/orders";

    const response = await ordersApiFetch(endpoint);

    if (!response.ok) {
      console.error(
        "Orders provider returned an error:",
        response.status,
        response.statusText,
      );
      return NextResponse.json(
        {
          error: "Unable to retrieve orders from the provider"
        },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json({...data, orders: data.orders.map(withoutPhone)});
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
