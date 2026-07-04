import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message } = await req.json();
  if (!message?.trim()) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  const ticket = await prisma.ticket.findUnique({ where: { id: params.id } });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  // Only ticket owner or admin can reply
  const isAdmin = session.user.role === "ADMIN";
  if (ticket.userId !== session.user.id && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Create message and update ticket status
  const newStatus = isAdmin ? "ANSWERED" : "CUSTOMER_REPLY";

  await prisma.ticketMessage.create({
    data: { ticketId: params.id, userId: session.user.id, message },
  });

  const updatedTicket = await prisma.ticket.update({
    where: { id: params.id },
    data: { status: newStatus },
    include: {
      messages: {
        include: { user: { select: { username: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return NextResponse.json(updatedTicket);
}
