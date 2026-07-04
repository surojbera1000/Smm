import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const categoryId = req.nextUrl.searchParams.get("categoryId");

  const where: any = { status: true };
  if (categoryId) where.categoryId = categoryId;

  const services = await prisma.service.findMany({
    where,
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      rate: true,
      min: true,
      max: true,
      averageTime: true,
      dripfeed: true,
      refill: true,
      cancel: true,
    },
  });

  return NextResponse.json(services);
}
