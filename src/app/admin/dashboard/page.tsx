import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import SalesDashboardClient from "./SalesDashboardClient";

/**
 * Admin Sales Dashboard Page
 * 
 * Protected route - only accessible by ADMIN role
 * Redirects non-admin users to landing page
 */
export default async function SalesDashboardPage() {
  const session = await auth();

  // Security Check: Only ADMIN role can access
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  // Pass user info to client component for display
  return <SalesDashboardClient userName={session.user.name || "Admin"} />;
}
