import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createCheckoutSession } from "@/lib/payments/stripe";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { amount, method } = await req.json();

  if (!amount || amount < 1) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Handle different payment methods
  switch (method) {
    case "stripe": {
      try {
        const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
        const checkoutSession = await createCheckoutSession({
          userId: user.id,
          amount,
          email: user.email,
          successUrl: `${baseUrl}/add-funds?success=true`,
          cancelUrl: `${baseUrl}/add-funds?cancelled=true`,
        });

        // Create pending transaction
        await prisma.transaction.create({
          data: {
            userId: user.id,
            type: "DEPOSIT",
            amount,
            balanceBefore: user.balance,
            balanceAfter: user.balance + amount,
            status: "PENDING",
            paymentMethod: "stripe",
            paymentId: checkoutSession.id,
          },
        });

        return NextResponse.json({ url: checkoutSession.url });
      } catch (error: any) {
        console.error("Stripe error:", error);
        return NextResponse.json({ error: "Payment processing failed" }, { status: 500 });
      }
    }

    case "manual": {
      // Create pending transaction for manual approval
      await prisma.transaction.create({
        data: {
          userId: user.id,
          type: "DEPOSIT",
          amount,
          balanceBefore: user.balance,
          balanceAfter: user.balance + amount,
          status: "PENDING",
          paymentMethod: "manual",
          memo: "Manual bank transfer - awaiting admin approval",
        },
      });

      return NextResponse.json({
        message: "Payment request submitted. Admin will review and approve your deposit.",
      });
    }

    case "paypal":
    case "crypto": {
      // Placeholder for future integration
      await prisma.transaction.create({
        data: {
          userId: user.id,
          type: "DEPOSIT",
          amount,
          balanceBefore: user.balance,
          balanceAfter: user.balance + amount,
          status: "PENDING",
          paymentMethod: method,
          memo: `${method} payment - processing`,
        },
      });

      return NextResponse.json({
        message: `${method.charAt(0).toUpperCase() + method.slice(1)} payment initiated. Processing...`,
      });
    }

    default:
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }
}
