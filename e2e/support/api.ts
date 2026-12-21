import { expect, request, type APIRequestContext, type APIResponse } from '@playwright/test';
import { WEB, authFile, type Role } from './env';

/** The admin API as one role, through the website's address (cookies and Origin as a browser sends them). */
export async function adminApi(role: Role): Promise<APIRequestContext> {
  return request.newContext({ baseURL: WEB, storageState: authFile(role), extraHTTPHeaders: { Origin: WEB } });
}

/** The public API and website, signed out. */
export async function publicApi(): Promise<APIRequestContext> {
  return request.newContext({ baseURL: WEB, extraHTTPHeaders: { Origin: WEB } });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers name the shape when they rely on it
export async function json<T = any>(response: APIResponse, status = 200): Promise<T> {
  expect(response.status(), `${response.url()} answered ${response.status()}: ${(await response.text()).slice(0, 300)}`).toBe(status);
  return response.json() as Promise<T>;
}

export interface Section {
  key: string;
  status: string;
  version: number;
  revision: number | null;
  published_at: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each section has its own fields
  data: Record<string, any>;
  fields: { name: string; type: string; required: boolean; max?: number }[];
}

const base = (slug: string, key: string) => `/api/v1/admin/content/pages/${slug}/sections/${encodeURIComponent(key)}`;

export const cms = {
  section: async (api: APIRequestContext, slug: string, key: string) => json<Section>(await api.get(base(slug, key))),

  save: async (api: APIRequestContext, slug: string, key: string, version: number, data: Record<string, unknown>) =>
    json<Section>(await api.put(base(slug, key), { data: { version, data } })),

  /** Publishes, agreeing to make private files public, as the admin does when asked. */
  publish: async (api: APIRequestContext, slug: string, key: string, version: number) => {
    let response = await api.post(`${base(slug, key)}/publish`, { data: { version } });
    if (response.status() === 428) {
      const privateMedia = (await response.json()).private_media.map((m: { id: number }) => m.id);
      response = await api.post(`${base(slug, key)}/publish`, { data: { version, make_public: privateMedia } });
    }
    return json<Section>(response);
  },

  unpublish: async (api: APIRequestContext, slug: string, key: string, version: number) =>
    json<Section>(await api.post(`${base(slug, key)}/unpublish`, { data: { version } })),

  restore: async (api: APIRequestContext, slug: string, key: string, version: number, number: number) =>
    json<Section>(await api.post(`${base(slug, key)}/revisions/${number}/restore`, { data: { version } })),

  createRecord: async (api: APIRequestContext, slug: string, collection: string, data: Record<string, unknown>) =>
    json<Section>(await api.post(`/api/v1/admin/content/pages/${slug}/collections/${collection}/records`, { data: { data } }), 201),

  deleteRecord: async (api: APIRequestContext, slug: string, key: string, version: number) => {
    const response = await api.delete(`${base(slug, key)}?version=${version}`);
    expect([200, 204]).toContain(response.status());
  },

  /** The published content of a page, as the website reads it. */
  published: async (api: APIRequestContext, slug: string) => json(await api.get(`/api/v1/content/${slug}`)),
};

/** Saves `change` over the current draft and publishes it; returns the section before the change. */
export async function publishChange(api: APIRequestContext, slug: string, key: string, change: Record<string, unknown>) {
  const before = await cms.section(api, slug, key);
  const saved = await cms.save(api, slug, key, before.version, { ...before.data, ...change });
  await cms.publish(api, slug, key, saved.version);
  return before;
}

/** Puts the earlier content back and publishes it, so each test leaves the copy as it found it. */
export async function republish(api: APIRequestContext, slug: string, key: string, data: Record<string, unknown>) {
  const now = await cms.section(api, slug, key);
  const saved = await cms.save(api, slug, key, now.version, data);
  // Saving exactly what is on the website leaves nothing to publish.
  if (saved.status !== 'published') await cms.publish(api, slug, key, saved.version);
}

export interface MediaItem {
  id: number;
  kind: 'image' | 'document';
  title: string;
  mime_type: string;
  is_public: boolean;
  preview_url: string;
  thumb_url: string | null;
  public_url: string | null;
}

export interface Upload {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/** Uploads one file to the media library; answers with the raw response, so rejections can be checked. */
export async function uploadMedia(api: APIRequestContext, file: Upload, isPublic = false) {
  return api.post('/api/v1/admin/media', {
    multipart: { files: file, ...(isPublic ? { is_public: 'true' } : {}) },
  });
}

export async function uploaded(api: APIRequestContext, file: Upload, isPublic = false): Promise<MediaItem> {
  const result = await json<{ uploaded: MediaItem[] }>(await uploadMedia(api, file, isPublic), 201);
  return result.uploaded[0];
}
