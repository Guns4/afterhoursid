import { auth } from "@/app/api/auth/[...nextauth]/route";
import ExploreNearMeClient from "./ExploreNearMeClient";

export const metadata = {
  title: "Explore Near Me | AfterNightID",
  description: "Temukan venue terdekat di sekitar Anda dengan fitur geolokasi",
};

export default async function ExploreNearMePage() {
  const session = await auth();

  return <ExploreNearMeClient />;
}
