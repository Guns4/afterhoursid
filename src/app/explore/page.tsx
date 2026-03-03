import { auth } from "@/app/api/auth/[...nextauth]/route";
import ExploreClient from "./ExploreClient";

export default async function ExplorePage() {
  const session = await auth();

  return <ExploreClient session={session} />;
}
