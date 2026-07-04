import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const tx = await prisma.transaction.findUnique({ where: { id: params.id } });
  if (!tx || tx.status !== "PENDING") {
    return NextResponse.json({ error: "Transaction not found or not pending" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.transaction.update({
      where: { id: params.id },
      data: { status: "COMPLETED" },
    }),
    prisma.user.update({
      where: { id: tx.userId },
      data: { balance: { increment: tx.amount } },
    }),
  ]);

  return NextResponse.json({ message: "Payment approved" });
}
