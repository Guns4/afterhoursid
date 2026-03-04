/**
 * Payment Webhook Handler
 * Listens for Midtrans/Xendit payment status updates
 * Automatically activates Ads when payment is settled
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Midtrans webhook signature verification
function verifyMidtransSignature(
  signatureKey: string,
  orderId: string,
  statusCode: string,
  grossAmount: string
): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;

  // Create signature
  const data = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  
  // Use crypto to create SHA512 hash
  const crypto = require("crypto");
  const signature = crypto
    .createHash("sha512")
    .update(data)
    .digest("hex");

  return signature === signatureKey;
}

/**
 * Handle successful payment - activate ads
 */
async function handleSuccessfulPayment(
  orderId: string,
  transactionStatus: string,
  paymentType: string
): Promise<{ success: boolean; message: string }> {
  console.log(`Processing payment: ${orderId}, status: ${transactionStatus}`);

  // Find booking by payment ID
  const booking = await prisma.booking.findFirst({
    where: {
      paymentId: orderId,
    },
    include: {
      venue: true,
    },
  });

  if (booking) {
    // Update booking status
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: transactionStatus === "settlement" ? "CONFIRMED" : "PENDING",
        paymentStatus: transactionStatus === "settlement" ? "PAID" : "PENDING",
      },
    });

    return {
      success: true,
      message: `Booking ${booking.confirmationCode} confirmed`,
    };
  }

  // Check if this is an ad package payment (orderId starts with AD)
  if (orderId.startsWith("AD-") || orderId.startsWith("PACKAGE-")) {
    // Extract ad package ID from orderId
    const adPackage = await prisma.adPackage.findFirst({
      where: {
        orderId: orderId,
      },
      include: {
        venue: true,
      },
    });

    if (adPackage) {
      // Update payment status
      await prisma.adPackage.update({
        where: { id: adPackage.id },
        data: {
          paymentStatus: "PAID",
          startDate: new Date(),
          endDate: new Date(Date.now() + adPackage.duration * 24 * 60 * 60 * 1000),
        },
      });

      // AUTO-ACTIVATE ADS: Update venue tier to match package
      await prisma.venue.update({
        where: { id: adPackage.venueId },
        data: {
          tier: adPackage.tier.toLowerCase(),
        },
      });

      // Create notification for venue owner
      await prisma.notification.create({
        data: {
          userId: adPackage.venue?.ownerId || "",
          type: "NEW_PROMO",
          title: "Ads Activated!",
          message: `Your ${adPackage.tier} ad package is now active.`,
        },
      });

      return {
        success: true,
        message: `Ad package activated for venue`,
      };
    }
  }

  // Check if this is a subscription payment
  const transaction = await prisma.transaction.findUnique({
    where: { orderId },
  });

  if (transaction) {
    // Update transaction status
    await prisma.transaction.update({
      where: { orderId },
      data: {
        status: transactionStatus === "settlement" ? "SETTLEMENT" : "PENDING",
      },
    });

    // If subscription exists, activate it
    if (transaction.subscriptionId) {
      await prisma.subscription.update({
        where: { id: transaction.subscriptionId },
        data: {
          isActive: transactionStatus === "settlement",
        },
      });
    }

    return {
      success: true,
      message: `Transaction ${orderId} updated`,
    };
  }

  return {
    success: false,
    message: `Order ${orderId} not found`,
  };
}

/**
 * Handle cancelled/expired payment
 */
async function handleFailedPayment(
  orderId: string,
  transactionStatus: string
): Promise<{ success: boolean; message: string }> {
  console.log(`Payment failed: ${orderId}, status: ${transactionStatus}`);

  // Update booking if exists
  const booking = await prisma.booking.findFirst({
    where: {
      paymentId: orderId,
    },
  });

  if (booking) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "CANCELLED",
        paymentStatus: "REFUNDED",
      },
    });
  }

  // Update ad package if exists
  const adPackage = await prisma.adPackage.findFirst({
    where: {
      orderId: orderId,
    },
  });

  if (adPackage) {
    await prisma.adPackage.update({
      where: { id: adPackage.id },
      data: {
        paymentStatus: "EXPIRED",
      },
    });
  }

  return {
    success: true,
    message: `Payment ${orderId} marked as ${transactionStatus}`,
  };
}

/**
 * POST /api/payment/webhook
 * Midtrans webhook endpoint
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      order_id,
      transaction_status,
      payment_type,
      signature_key,
      gross_amount,
      status_code,
    } = body;

    // Verify signature (for production)
    if (process.env.NODE_ENV === "production") {
      if (!signature_key || !verifyMidtransSignature(
        signature_key,
        order_id,
        status_code,
        gross_amount
      )) {
        console.error("Invalid webhook signature");
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }
    }

    console.log(`Webhook received: ${order_id} - ${transaction_status}`);

    // Handle based on transaction status
    let result;

    switch (transaction_status) {
      case "settlement":
      case "capture":
        // Payment successful
        result = await handleSuccessfulPayment(
          order_id,
          transaction_status,
          payment_type
        );
        break;

      case "pending":
        // Payment pending - no action needed
        result = {
          success: true,
          message: `Payment pending for ${order_id}`,
        };
        break;

      case "deny":
      case "expire":
      case "cancel":
        // Payment failed
        result = await handleFailedPayment(order_id, transaction_status);
        break;

      default:
        result = {
          success: true,
          message: `Unhandled status: ${transaction_status}`,
        };
    }

    // Return 200 OK to Midtrans
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Webhook error:", error);
    
    return NextResponse.json(
      { error: error.message || "Webhook processing failed" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/payment/webhook
 * Health check for webhook endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Payment webhook is active",
  });
}
