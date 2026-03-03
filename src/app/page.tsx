import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { HomeClient } from "./HomeClient";

const MOCK_POSTS = [
  {
    id: "1",
    placeName: "Sky Garden Club",
    location: "SCBD, Jakarta",
    imageUrl: "https://images.unsplash.com/photo-1545128485-c400e7702796?w=800&q=80",
    likes: 1240,
    caption: "Friday night madness! 🥂 The energy is unmatched tonight.",
  },
  {
    id: "2",
    placeName: "Tropical Beach Club",
    location: "Seminyak, Bali",
    imageUrl: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800&q=80",
    likes: 3856,
    caption: "Sunset sessions at the pool. 🌅 Signature cocktails waiting for you.",
  },
  {
    id: "3",
    placeName: "Executive Wellness Spa",
    location: "Kuningan, Jakarta",
    imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    likes: 890,
    caption: "Find your inner peace after a long week. Rejuvenate with our premium treatments. ✨",
  },
  {
    id: "4",
    placeName: "Zodiac Lounge",
    location: "Senopati, Jakarta",
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
    likes: 2100,
    caption: "Live jazz every Thursday. Come for the music, stay for the vibes. 🎷",
  }
];

export default async function Home() {
  const session = await auth();

  // Calculate remaining posts for logged-in user
  let canPost = false;
  let remainingPosts = 0;

  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { posts: true }
    });

    if (user) {
      if (user.subscriptionStatus !== "FREE") {
        canPost = true;
      } else {
        remainingPosts = Math.max(0, 3 - user.posts.length);
        if (remainingPosts > 0) canPost = true;
      }
    }
  }

  return (
    <HomeClient
      session={session}
      canPost={canPost}
      remainingPosts={remainingPosts}
      initialPosts={MOCK_POSTS}
    />
  );
}
