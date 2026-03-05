import { Metadata } from 'next';
import OwnerPromosClient from './OwnerPromosClient';

export const metadata: Metadata = {
  title: 'Ads & Promos | AfterhoursID Owner',
  description: 'Manage your advertising packages and promotions',
};

// Server Component
export default function OwnerPromosPage() {
  return <OwnerPromosClient />;
}
