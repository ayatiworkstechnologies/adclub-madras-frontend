import { api } from './client';
import type { EventSummary } from '@/types';

export const getUpcomingEvents = () => api<EventSummary[]>('/events?status=upcoming');
export const getEvent = (slug: string) => api<EventSummary>(`/events/${slug}`);
