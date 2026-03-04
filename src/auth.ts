// NextAuth v5 Authentication Configuration
// This file re-exports auth from the API route handler for use throughout the app

import { handlers, auth, signIn, signOut } from "@/app/api/auth/[...nextauth]/route";

export { handlers, auth, signIn, signOut };

