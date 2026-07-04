import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const providers = await prisma.provider.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(providers);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, apiUrl, apiKey, status } = await req.json();

  const provider = await prisma.provider.create({
    data: { name, apiUrl, apiKey, status: status ?? true },
  });

  return NextResponse.json(provider, { status: 201 });
}
