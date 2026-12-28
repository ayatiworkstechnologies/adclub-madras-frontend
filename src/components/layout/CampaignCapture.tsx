'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { rememberCampaign } from '@/lib/utils/campaign';

/**
 * Notes the UTM parameters of the page a visitor arrives on, so a PGDA enquiry sent later in the
 * visit is credited to its campaign. Shows nothing.
 */
export function CampaignCapture() {
  const pathname = usePathname();
  useEffect(() => {
    rememberCampaign(window.location.search);
  }, [pathname]);
  return null;
}
