import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { status: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, icon: true },
  });

  return NextResponse.json(categories);
}
