import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent } from "@/lib/payments/stripe";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  try {
    const event = constructWebhookEvent(body, signature);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;
        const userId = session.metadata?.userId;
        const amount = parseFloat(session.metadata?.amount || "0");

        if (!userId || !amount) break;

        // Find the pending transaction
        const transaction = await prisma.transaction.findFirst({
          where: {
            userId,
            paymentId: session.id,
            status: "PENDING",
          },
        });

        if (transaction) {
          // Complete transaction and add balance
          await prisma.$transaction([
            prisma.transaction.update({
              where: { id: transaction.id },
              data: { status: "COMPLETED" },
            }),
            prisma.user.update({
              where: { id: userId },
              data: { balance: { increment: amount } },
            }),
          ]);
        }
        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object as any;
        const paymentId = session.id;

        // Mark transaction as failed
        await prisma.transaction.updateMany({
          where: { paymentId, status: "PENDING" },
          data: { status: "FAILED" },
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook error:", error.message);
    return NextResponse.json({ error: "Webhook failed" }, { status: 400 });
  }
}
