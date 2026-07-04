import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { calculateCharge } from "@/lib/utils";

// Public SMM Panel API (for resellers)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { key, action } = body;

    if (!key) {
      return NextResponse.json({ error: "API key required" }, { status: 401 });
    }

    // Authenticate via API key
    const user = await prisma.user.findUnique({ where: { apiKey: key } });
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }

    switch (action) {
      case "services": {
        const services = await prisma.service.findMany({
          where: { status: true },
          orderBy: { sortOrder: "asc" },
          include: { category: { select: { name: true } } },
        });
        return NextResponse.json(
          services.map((s) => ({
            service: s.id,
            name: s.name,
            category: s.category.name,
            rate: s.rate,
            min: s.min,
            max: s.max,
            dripfeed: s.dripfeed,
            refill: s.refill,
            cancel: s.cancel,
          }))
        );
      }

      case "add": {
        const { service: serviceId, link, quantity } = body;
        if (!serviceId || !link || !quantity) {
          return NextResponse.json({ error: "Missing parameters: service, link, quantity" }, { status: 400 });
        }

        const service = await prisma.service.findUnique({ where: { id: serviceId } });
        if (!service || !service.status) {
          return NextResponse.json({ error: "Service not found" }, { status: 404 });
        }

        const qty = parseInt(quantity);
        if (qty < service.min || qty > service.max) {
          return NextResponse.json({ error: `Quantity must be between ${service.min} and ${service.max}` }, { status: 400 });
        }

        const charge = calculateCharge(service.rate, qty);
        if (user.balance < charge) {
          return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
        }

        const [order] = await prisma.$transaction([
          prisma.order.create({
            data: { userId: user.id, serviceId, link, quantity: qty, charge, status: "PENDING" },
          }),
          prisma.user.update({ where: { id: user.id }, data: { balance: { decrement: charge } } }),
          prisma.transaction.create({
            data: {
              userId: user.id, type: "CHARGE", amount: charge,
              balanceBefore: user.balance, balanceAfter: user.balance - charge,
              status: "COMPLETED", memo: `API order: ${service.name}`,
            },
          }),
        ]);

        return NextResponse.json({ order: order.id });
      }

      case "status": {
        const { order: orderId } = body;
        if (!orderId) {
          return NextResponse.json({ error: "Missing order parameter" }, { status: 400 });
        }

        const order = await prisma.order.findFirst({
          where: { id: orderId, userId: user.id },
        });

        if (!order) {
          return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        return NextResponse.json({
          order: order.id,
          status: order.status,
          charge: order.charge,
          start_count: order.startCount,
          remains: order.remains,
        });
      }

      case "balance": {
        return NextResponse.json({
          balance: user.balance,
          currency: "USD",
        });
      }

      case "cancel": {
        const { order: cancelOrderId } = body;
        const order = await prisma.order.findFirst({
          where: { id: cancelOrderId, userId: user.id },
          include: { service: true },
        });

        if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
        if (!order.service.cancel) return NextResponse.json({ error: "This service does not support cancellation" }, { status: 400 });
        if (!["PENDING", "PROCESSING"].includes(order.status)) {
          return NextResponse.json({ error: "Order cannot be cancelled in current status" }, { status: 400 });
        }

        await prisma.$transaction([
          prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } }),
          prisma.user.update({ where: { id: user.id }, data: { balance: { increment: order.charge } } }),
          prisma.transaction.create({
            data: {
              userId: user.id, type: "REFUND", amount: order.charge,
              balanceBefore: user.balance, balanceAfter: user.balance + order.charge,
              status: "COMPLETED", memo: `API cancel: order ${order.id.slice(0, 8)}`,
            },
          }),
        ]);

        return NextResponse.json({ order: order.id, status: "CANCELLED" });
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("API v2 error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
