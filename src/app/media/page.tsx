import MediaClient from './MediaClient';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

export default function MediaPage() {
  const initialSocial = getLiveSocialReach();
  return <MediaClient initialSocial={initialSocial} />;
}
