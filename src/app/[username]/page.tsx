import { notFound } from "next/navigation";
import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { decryptData } from "@/lib/encryption";
import VenueDetailClient from "./VenueDetailClient";

interface Props {
  params: Promise<{ username: string }>;
}

// JSON-LD Schema for LocalBusiness
function generateJsonLd(venue: {
  name: string | null;
  username: string | null;
  image: string | null;
  address: string | null;
  phoneNumber: string | null;
  jobTitle: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": venue.name || "",
    "image": venue.image || "",
    "address": venue.address ? {
      "@type": "PostalAddress",
      "addressLocality": venue.address,
    } : undefined,
    "telephone": venue.phoneNumber || undefined,
    "description": venue.jobTitle || "",
    "url": `https://afternightid.com/${venue.username}`,
  };
}

// Dynamic SEO Metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { id: username }],
    },
    select: {
      name: true,
      username: true,
      bio: true,
      image: true,
      subscriptionStatus: true,
    },
  });

  if (!user) {
    return { title: "Venue Not Found" };
  }

  return {
    title: `${user.name} | AfterNightID`,
    description: user.bio || `Visit ${user.name} on AfterNightID - Discover the best nightlife venues in Indonesia.`,
    keywords: [`${user.name}`, 'nightlife', 'venue', 'Indonesia', 'AfterNightID'],
    openGraph: {
      title: `${user.name} | AfterNightID`,
      description: user.bio || `Discover ${user.name} on AfterNightID - Premium nightlife experience`,
      url: `https://afternightid.com/${user.username}`,
      siteName: 'AfterNightID',
      images: [
        {
          url: user.image || 'https://afternightid.com/og-default.jpg',
          width: 1200,
          height: 630,
          alt: `${user.name} - AfterNightID Venue`,
        },
      ],
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${user.name} | AfterNightID`,
      description: user.bio || `Discover ${user.name} on AfterNightID`,
      images: [user.image || 'https://afternightid.com/og-default.jpg'],
      creator: user.username || undefined,
    },
    alternates: {
      canonical: `https://afternightid.com/${user.username}`,
    },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { username } = await params;

  // Try to find by username first, fallback to ID if no username set
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: username },
        { id: username }
      ]
    },
    include: {
      posts: {
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!user) {
    notFound();
  }

  // SECURITY: Filter sensitive fields for public profile
  // - Phone: Only shown if user enabled showPhoneOnProfile
  // - Decrypt phone number if enabled for display
  let displayPhoneNumber: string | null = null;
  if (user.showPhoneOnProfile && user.phoneNumber) {
    try {
      displayPhoneNumber = decryptData(user.phoneNumber);
    } catch (error) {
      console.error("Failed to decrypt phone number:", error);
      displayPhoneNumber = null;
    }
  }

  // Decrypt address for map display
  let decryptedAddress: string | null = null;
  if (user.address) {
    try {
      decryptedAddress = decryptData(user.address);
    } catch (error) {
      console.error("Failed to decrypt address:", error);
    }
  }

  // Separate stories and feed posts
  const stories = user.posts.filter((p: any) => p.type === "STORY");
  const feedPosts = user.posts.filter((p: any) => p.type === "FEED");

  // Create sanitized user object
  const venueData = {
    id: user.id,
    name: user.name,
    username: user.username,
    image: user.image,
    bio: user.bio,
    address: decryptedAddress,
    phoneNumber: displayPhoneNumber,
    showPhoneOnProfile: user.showPhoneOnProfile,
    jobTitle: user.jobTitle,
    website: user.website,
    subscriptionStatus: user.subscriptionStatus,
    isPlatinum: user.subscriptionStatus === "PLATINUM",
    role: user.role,
    createdAt: user.createdAt,
    posts: user.posts,
    stories,
    feedPosts,
  };

  return <VenueDetailClient venue={venueData} />;
}
