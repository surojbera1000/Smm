import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    totalOrders,
    totalRevenueResult,
    todayOrders,
    todayRevenueResult,
    pendingOrders,
    totalServices,
    recentOrders,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { charge: true } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.aggregate({ where: { createdAt: { gte: today } }, _sum: { charge: true } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
    prisma.service.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { username: true } },
        service: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, username: true, email: true, balance: true, createdAt: true },
    }),
  ]);

  return NextResponse.json({
    totalUsers,
    totalOrders,
    totalRevenue: totalRevenueResult._sum.charge || 0,
    todayOrders,
    todayRevenue: todayRevenueResult._sum.charge || 0,
    pendingOrders,
    totalServices,
    recentOrders,
    recentUsers,
  });
}
