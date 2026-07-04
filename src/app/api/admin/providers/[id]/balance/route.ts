import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const provider = await prisma.provider.findUnique({ where: { id: params.id } });
  if (!provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  try {
    // Call external provider API for balance
    const res = await fetch(provider.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: provider.apiKey, action: "balance" }),
    });

    if (res.ok) {
      const data = await res.json();
      const balance = parseFloat(data.balance || data.funds || "0");

      // Update stored balance
      await prisma.provider.update({
        where: { id: params.id },
        data: { balance },
      });

      return NextResponse.json({ balance });
    }

    return NextResponse.json({ balance: provider.balance });
  } catch (error) {
    return NextResponse.json({ balance: provider.balance });
  }
}
