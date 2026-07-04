import { NextRequest, NextResponse } from "next/server";
import { processPendingOrders, updateOrderStatuses } from "@/lib/providers/order-processor";

/**
 * Cron endpoint for processing orders.
 * Set up in vercel.json to run every 2 minutes.
 * Can also be called manually by admin.
 * 
 * Security: Protected by CRON_SECRET header.
 */
export async function GET(req: NextRequest) {
  // Verify cron secret (Vercel sends this automatically for cron jobs)
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Process pending orders (send to providers)
    await processPendingOrders();

    // Update statuses of in-progress orders
    await updateOrderStatuses();

    return NextResponse.json({ 
      message: "Orders processed successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      { error: "Processing failed", details: error.message },
      { status: 500 }
    );
  }
}
