import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [totalOrders, pendingOrders, completedOrders, totalSpentResult, recentOrders, announcements] =
    await Promise.all([
      prisma.order.count({ where: { userId } }),
      prisma.order.count({ where: { userId, status: { in: ["PENDING", "PROCESSING", "IN_PROGRESS"] } } }),
      prisma.order.count({ where: { userId, status: "COMPLETED" } }),
      prisma.order.aggregate({ where: { userId }, _sum: { charge: true } }),
      prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { service: { select: { name: true } } },
      }),
      prisma.announcement.findMany({
        where: { status: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return NextResponse.json({
    totalOrders,
    pendingOrders,
    completedOrders,
    totalSpent: totalSpentResult._sum.charge || 0,
    balance: session.user.balance,
    recentOrders,
    announcements,
  });
}
