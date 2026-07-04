/**
 * Order Processor
 * Handles sending orders to external providers and updating statuses.
 * In production, this would run as a background job (e.g., with Vercel Cron or BullMQ).
 */

import prisma from "@/lib/prisma";
import { SMMProviderClient } from "./smm-provider";

/**
 * Process a single pending order - send it to the provider
 */
export async function processOrder(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      service: {
        include: { provider: true },
      },
    },
  });

  if (!order || order.status !== "PENDING") return;

  // If service has no provider, keep it pending (manual fulfillment)
  if (!order.service.provider || !order.service.providerServiceId) {
    return;
  }

  const provider = order.service.provider;
  if (!provider.status) return;

  const client = new SMMProviderClient(provider.apiUrl, provider.apiKey);

  try {
    // Send order to provider
    const result = await client.createOrder({
      service: order.service.providerServiceId,
      link: order.link,
      quantity: order.quantity,
    });

    // Update order with provider order ID
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "PROCESSING",
        providerOrderId: String(result.order),
      },
    });
  } catch (error: any) {
    console.error(`Failed to process order ${orderId}:`, error.message);
    // Don't mark as failed immediately - retry logic would go here
  }
}

/**
 * Update statuses of orders that are in progress
 */
export async function updateOrderStatuses(): Promise<void> {
  // Get all orders that are processing or in progress with provider order IDs
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ["PROCESSING", "IN_PROGRESS"] },
      providerOrderId: { not: null },
    },
    include: {
      service: {
        include: { provider: true },
      },
    },
    take: 100,
  });

  // Group orders by provider
  const ordersByProvider = new Map<string, typeof orders>();
  for (const order of orders) {
    if (!order.service.provider) continue;
    const providerId = order.service.provider.id;
    if (!ordersByProvider.has(providerId)) {
      ordersByProvider.set(providerId, []);
    }
    ordersByProvider.get(providerId)!.push(order);
  }

  // Process each provider's orders
  for (const [providerId, providerOrders] of ordersByProvider) {
    const provider = providerOrders[0].service.provider!;
    const client = new SMMProviderClient(provider.apiUrl, provider.apiKey);

    for (const order of providerOrders) {
      try {
        const status = await client.getOrderStatus(order.providerOrderId!);
        const newStatus = mapProviderStatus(status.status);

        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: newStatus,
            startCount: status.start_count ? parseInt(status.start_count) : null,
            remains: status.remains ? parseInt(status.remains) : null,
          },
        });

        // Handle partial completion - refund remaining
        if (newStatus === "PARTIAL" && status.remains) {
          const remains = parseInt(status.remains);
          if (remains > 0) {
            const refundAmount = (order.charge / order.quantity) * remains;
            await prisma.$transaction([
              prisma.user.update({
                where: { id: order.userId },
                data: { balance: { increment: refundAmount } },
              }),
              prisma.transaction.create({
                data: {
                  userId: order.userId,
                  type: "REFUND",
                  amount: refundAmount,
                  balanceBefore: 0,
                  balanceAfter: 0,
                  status: "COMPLETED",
                  memo: `Partial refund: order ${order.id.slice(0, 8)} (${remains} remaining)`,
                },
              }),
            ]);
          }
        }
      } catch (error: any) {
        console.error(`Failed to update order ${order.id}:`, error.message);
      }
    }
  }
}

/**
 * Process all pending orders
 */
export async function processPendingOrders(): Promise<void> {
  const pendingOrders = await prisma.order.findMany({
    where: { status: "PENDING" },
    include: { service: { include: { provider: true } } },
    take: 50,
    orderBy: { createdAt: "asc" },
  });

  for (const order of pendingOrders) {
    await processOrder(order.id);
  }
}

/**
 * Map provider status string to our OrderStatus enum
 */
function mapProviderStatus(providerStatus: string): string {
  const statusMap: Record<string, string> = {
    pending: "PENDING",
    processing: "PROCESSING",
    "in progress": "IN_PROGRESS",
    "In progress": "IN_PROGRESS",
    completed: "COMPLETED",
    partial: "PARTIAL",
    canceled: "CANCELLED",
    cancelled: "CANCELLED",
    refunded: "REFUNDED",
  };

  return statusMap[providerStatus.toLowerCase()] || "IN_PROGRESS";
}
