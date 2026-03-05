import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AdminVenuesClient from './AdminVenuesClient';

export const metadata: Metadata = {
  title: 'Venue Management | AfterhoursID Admin',
  description: 'Manage venue approvals and tier upgrades',
};

// Fetch all venues pending approval
async function getPendingVenues() {
  const venues = await prisma.venue.findMany({
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
        },
      },
      _count: {
        select: {
          reviews: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return venues;
}

// Server Component
export default async function AdminVenuesPage() {
  // In production, check user role from session
  // const session = await getServerSession(authOptions);
  // if (session?.user?.role !== 'ADMIN') {
  //   redirect('/');
  // }

  const venues = await getPendingVenues();

  return <AdminVenuesClient venues={venues} />;
}
