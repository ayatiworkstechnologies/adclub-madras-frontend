import { notFound } from 'next/navigation';
import { CampaignDetailView } from '@/components/admin/meta/CampaignDetailView';
import { requireAdmin } from '@/lib/auth/session';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ date_from?: string; date_to?: string }> };

export const metadata = { title: 'Campaign' };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export default async function MetaCampaignPage({ params, searchParams }: Props) {
  const [{ permissions }, { id }, query] = await Promise.all([requireAdmin(), params, searchParams]);
  if (!permissions.includes('enquiries.view') || !/^\d{1,32}$/.test(id)) notFound();
  const day = (value?: string) => (value && DAY.test(value) ? value : '');
  return <CampaignDetailView key={id} id={id} from={day(query.date_from)} to={day(query.date_to)} canManage={permissions.includes('settings.manage')} />;
}
