import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { calculateCharge } from "@/lib/utils";

const createOrderSchema = z.object({
  serviceId: z.string(),
  link: z.string().url("Invalid URL"),
  quantity: z.number().int().positive(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") || "20");
  const status = req.nextUrl.searchParams.get("status");
  const search = req.nextUrl.searchParams.get("search");

  const where: any = { userId: session.user.id };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { id: { contains: search } },
      { link: { contains: search } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { service: { select: { name: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json({
    orders,
    totalPages: Math.ceil(total / limit),
    total,
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { serviceId, link, quantity } = createOrderSchema.parse(body);

    // Get service
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.status) {
      return NextResponse.json({ error: "Service not found or disabled" }, { status: 404 });
    }

    // Validate quantity
    if (quantity < service.min || quantity > service.max) {
      return NextResponse.json(
        { error: `Quantity must be between ${service.min} and ${service.max}` },
        { status: 400 }
      );
    }

    // Calculate charge
    const charge = calculateCharge(service.rate, quantity);

    // Check balance
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user || user.balance < charge) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    // Create order and deduct balance in transaction
    const [order] = await prisma.$transaction([
      prisma.order.create({
        data: {
          userId: session.user.id,
          serviceId,
          link,
          quantity,
          charge,
          status: "PENDING",
        },
      }),
      prisma.user.update({
        where: { id: session.user.id },
        data: { balance: { decrement: charge } },
      }),
      prisma.transaction.create({
        data: {
          userId: session.user.id,
          type: "CHARGE",
          amount: charge,
          balanceBefore: user.balance,
          balanceAfter: user.balance - charge,
          status: "COMPLETED",
          memo: `Order for ${service.name} (qty: ${quantity})`,
        },
      }),
    ]);

    return NextResponse.json({ order, message: "Order placed successfully" }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
