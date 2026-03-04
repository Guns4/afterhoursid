import { Metadata } from 'next';
import OwnerScannerClient from './OwnerScannerClient';

export const metadata: Metadata = {
  title: 'QR Scanner | AfterNightID Owner',
  description: 'Scan member QR codes for check-in',
};

// Server Component
export default function OwnerScannerPage() {
  return <OwnerScannerClient />;
}
