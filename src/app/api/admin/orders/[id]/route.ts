import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { status } = await req.json();
  const validStatuses = ["PENDING", "PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELLED", "REFUNDED"];

  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: params.id } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // If refunding, add balance back
  if (status === "REFUNDED" && order.status !== "REFUNDED") {
    await prisma.$transaction([
      prisma.order.update({ where: { id: params.id }, data: { status } }),
      prisma.user.update({
        where: { id: order.userId },
        data: { balance: { increment: order.charge } },
      }),
      prisma.transaction.create({
        data: {
          userId: order.userId,
          type: "REFUND",
          amount: order.charge,
          balanceBefore: 0,
          balanceAfter: 0,
          status: "COMPLETED",
          memo: `Refund for order ${order.id.slice(0, 8)}`,
        },
      }),
    ]);
  } else {
    await prisma.order.update({ where: { id: params.id }, data: { status } });
  }

  return NextResponse.json({ message: "Order updated" });
}
