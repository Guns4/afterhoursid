import { auth } from "@/app/api/auth/[...nextauth]/route";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface TransactionWithUser {
  id: string;
  orderId: string;
  externalId: string | null;
  amount: number;
  status: string;
  paymentMethod: string | null;
  paymentType: string | null;
  createdAt: Date;
  user: {
    name: string | null;
    email: string | null;
  };
}

/**
 * Admin Transaction Search API
 * Search transactions by user name or order ID
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication and admin role
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const skip = (page - 1) * limit;

    // Build search conditions
    const where: any = {};

    if (query) {
      where.OR = [
        { orderId: { contains: query, mode: "insensitive" } },
        { user: { name: { contains: query, mode: "insensitive" } } },
        { user: { email: { contains: query, mode: "insensitive" } } },
        { externalId: { contains: query, mode: "insensitive" } },
      ];
    }

    if (status) {
      where.status = status;
    }

    // Get transactions with pagination
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          user: {
            select: { name: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }) as Promise<TransactionWithUser[]>,
      prisma.transaction.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        transactions: transactions.map((t: TransactionWithUser) => ({
          id: t.id,
          orderId: t.orderId,
          externalId: t.externalId,
          userName: t.user.name || "Unknown",
          userEmail: t.user.email || "",
          amount: t.amount,
          status: t.status,
          paymentMethod: t.paymentMethod,
          paymentType: t.paymentType,
          createdAt: t.createdAt.toISOString(),
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("[Admin Transactions API] Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search transactions" },
      { status: 500 }
    );
  }
}
