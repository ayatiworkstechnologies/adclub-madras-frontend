import { API_BASE_PATH } from '@/lib/config/api';

/**
 * True for files in a draft preview. They need the visitor's session, which the Next.js
 * image optimiser does not send, so pass this as `unoptimized` wherever a picture comes
 * from the CMS. It also keeps private files out of the optimiser's shared cache.
 */
export const isDraftFile = (src: string) => src.startsWith(`${API_BASE_PATH}/admin/`);
