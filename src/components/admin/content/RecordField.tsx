'use client';

import { useEffect, useState } from 'react';
import { SelectField } from '@/components/admin/ui/Field';
import { getCollection } from '@/lib/api/content';
import type { ContentField, RecordSummary } from '@/types/content';

type Spec = Extract<ContentField, { type: 'record' }>;

const recordId = (record: RecordSummary) => record.key.slice(record.key.indexOf('~') + 1);

/**
 * Chooses a record of another page, such as an album's event. The website links to it only
 * while it is published, so drafts and unpublished ones are marked.
 */
export function RecordField({ field, value, error, onChange }: { field: Spec; value: string; error?: string; onChange: (value: string) => void }) {
  const [records, setRecords] = useState<RecordSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    getCollection(field.page, field.collection).then(
      (detail) => live && setRecords(detail.records),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [field.page, field.collection]);

  const state = (record: RecordSummary) => (record.status === 'published' || record.status === 'changed' ? '' : ' (not on the website)');
  const options = [
    { value: '', label: records ? 'None' : failed ? 'The list did not load' : 'Loading…' },
    ...(records ?? []).map((record) => ({ value: recordId(record), label: `${record.label}${record.description ? ` – ${record.description}` : ''}${state(record)}` })),
  ];
  if (value && records && !records.some((record) => recordId(record) === value)) options.push({ value, label: 'A record that has since been deleted' });
  if (value && !records) options.push({ value, label: failed ? `Record ${value}` : 'Loading…' });

  return (
    <SelectField
      label={field.label}
      hint={[field.hint, failed && 'Reload the page to choose another.'].filter(Boolean).join(' ') || undefined}
      error={error}
      options={options}
      value={value}
      disabled={!records}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
