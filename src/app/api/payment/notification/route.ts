import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendPaymentConfirmationEmail, sendWelcomeEmail, PaymentEmailData } from '@/lib/email';

/**
 * Payment Notification Webhook Handler
 * 
 * This endpoint handles payment notifications from Midtrans/Xendit
 * 
 * Expected payload from Midtrans:
 * {
 *   "order_id": "ORDER-123",
 *   "transaction_status": "settlement" | "capture" | "pending" | "denied" | "expired",
 *   "transaction_id": "MIDTRANS-xxx",
 *   "gross_amount": "100000.00",
 *   "payment_type": "credit_card" | "gopay" | "bank_transfer",
 *   ...
 * }
 */

interface PaymentNotification {
  order_id: string;
  transaction_status: string;
  transaction_id?: string;
  gross_amount?: string;
  payment_type?: string;
  signature_key?: string;
  [key: string]: unknown;
}

export async function POST(request: NextRequest) {
  try {
    const body: PaymentNotification = await request.json();
    
    const { 
      order_id, 
      transaction_status, 
      transaction_id,
      gross_amount,
      payment_type 
    } = body;

    // Validate required fields
    if (!order_id || !transaction_status) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Only process successful payments
    const validStatuses = ['settlement', 'capture'];
    if (!validStatuses.includes(transaction_status)) {
      console.log(`[Payment Webhook] Ignoring status: ${transaction_status} for order ${order_id}`);
      return NextResponse.json(
        { success: true, message: `Status ${transaction_status} ignored` },
        { status: 200 }
      );
    }

    console.log(`[Payment Webhook] Processing payment for order: ${order_id}, status: ${transaction_status}`);

    // Find subscription by external ID (order_id)
    const subscription = await prisma.subscription.findFirst({
      where: { 
        OR: [
          { externalId: order_id },
          { id: order_id }
        ]
      },
      include: {
        user: true
      }
    });

    if (!subscription) {
      console.error(`[Payment Webhook] Subscription not found for order: ${order_id}`);
      return NextResponse.json(
        { success: false, message: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Map transaction status to our enum
    const statusMap: Record<string, string> = {
      settlement: 'SETTLEMENT',
      capture: 'CAPTURE',
      pending: 'PENDING',
      denied: 'DENIED',
      expired: 'EXPIRED',
    };
    const dbStatus = statusMap[transaction_status] || 'PENDING';

    // Create or update transaction record
    const existingTransaction = await prisma.transaction.findUnique({
      where: { orderId: order_id }
    });

    if (existingTransaction) {
      // Update existing transaction
      await prisma.transaction.update({
        where: { id: existingTransaction.id },
        data: {
          status: dbStatus as any,
          updatedAt: new Date(),
        }
      });
    } else {
      // Create new transaction record
      await prisma.transaction.create({
        data: {
          userId: subscription.userId,
          subscriptionId: subscription.id,
          orderId: order_id,
          externalId: transaction_id || null,
          amount: gross_amount ? parseFloat(gross_amount) : 0,
          paymentMethod: payment_type || null,
          paymentType: payment_type || null,
          status: dbStatus as any,
        }
      });
    }

    // Update subscription status
    const updatedSubscription = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        isActive: true,
        // Update plan based on the subscription
      }
    });

    // Update user role/plan based on payment
    const planMapping: Record<string, string> = {
      SILVER: 'SILVER',
      GOLD: 'GOLD',
      PLATINUM: 'PLATINUM',
      ELITE: 'PLATINUM'
    };

    const newPlan = planMapping[subscription.planType] || 'SILVER';

    await prisma.user.update({
      where: { id: subscription.userId },
      data: {
        subscriptionStatus: newPlan as any,
      }
    });

    // Send confirmation email
    const user = subscription.user;
    if (user.email) {
      const emailData: PaymentEmailData = {
        userEmail: user.email,
        userName: user.name || user.username || 'Member',
        orderId: order_id,
        planName: subscription.planType,
        amount: gross_amount ? `Rp ${parseInt(gross_amount).toLocaleString('id-ID')}` : 'N/A',
        paymentDate: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        validUntil: subscription.endDate.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      };

      // Send payment confirmation email
      const emailResult = await sendPaymentConfirmationEmail(emailData);
      console.log(`[Payment Webhook] Email sent: ${JSON.stringify(emailResult)}`);

      // Send welcome email (for new subscribers)
      if (!subscription.isActive) {
        await sendWelcomeEmail(emailData);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      data: {
        subscriptionId: subscription.id,
        userId: subscription.userId,
        status: transaction_status
      }
    });

  } catch (error) {
    console.error('[Payment Webhook] Error processing payment:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Payment webhook endpoint',
    supportedMethods: ['POST']
  });
}
