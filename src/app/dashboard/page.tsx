import { redirect } from "next/navigation";
import { auth } from "@/app/api/auth/[...nextauth]/route";

export default async function DashboardRedirect() {
    const session = await auth();

    if (!session?.user) {
        redirect("/");
    }

    // Redirect based on role
    const role = session.user.role;

    switch (role) {
        case "ADMIN":
            redirect("/dashboard/admin");
        case "OWNER":
            redirect("/dashboard/owner");
        case "MARKETING":
            redirect("/dashboard/marketing");
        case "USER":
        default:
            redirect("/dashboard/guest");
    }
}
