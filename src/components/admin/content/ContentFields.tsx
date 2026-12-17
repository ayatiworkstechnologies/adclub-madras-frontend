'use client';

import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { MediaField } from '@/components/admin/media/MediaPicker';
import { AdminButton } from '@/components/admin/ui/Button';
import { CheckboxField, SelectField, TextAreaField, TextField } from '@/components/admin/ui/Field';
import type { ContentAbilities } from '@/lib/auth/permissions';
import type { MediaItem } from '@/types/admin';
import type { ContentData, ContentField, ContentValue, MediaById } from '@/types/content';
import { MediaListField } from './MediaListField';
import { RecordField } from './RecordField';

export type FieldPath = (string | number)[];

/** What every field needs, however deep it sits. */
export interface FieldContext {
  /** Messages by dotted path, e.g. `highlights.0.title`. */
  errors: Record<string, string>;
  media: MediaById;
  abilities: ContentAbilities;
  onChange: (path: FieldPath, value: ContentValue) => void;
  /** Remembers a chosen file, so its picture can be shown. Content itself holds only ids. */
  onPick: (item: MediaItem) => void;
}

type ItemsSpec = Extract<ContentField, { type: 'items' }>;

const iconButton = 'grid size-10 cursor-pointer place-items-center hover:bg-ink/8 disabled:cursor-not-allowed disabled:opacity-35';

function ItemsField({ field, value, path, context }: { field: ItemsSpec; value: ContentData[]; path: FieldPath; context: FieldContext }) {
  // Stable keys, so inputs keep their focus and pictures when rows move.
  const [keys, setKeys] = useState(() => value.map((_, i) => i));
  const [nextKey, setNextKey] = useState(value.length);
  const box = useRef<HTMLDivElement>(null);
  const error = context.errors[path.join('.')];
  const name = field.item.charAt(0).toUpperCase() + field.item.slice(1);

  const update = (rows: ContentData[], rowKeys: number[]) => {
    setKeys(rowKeys);
    context.onChange(path, rows);
  };
  const focus = (selector: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(selector)?.focus());

  const add = () => {
    update([...value, field.blank], [...keys, nextKey]);
    setNextKey(nextKey + 1);
    focus(`[data-row="${nextKey}"] :is(input, textarea, select)`);
  };
  const remove = (index: number) => {
    update(
      value.filter((_, i) => i !== index),
      keys.filter((_, i) => i !== index),
    );
    focus('[data-add]');
  };
  const move = (from: number, to: number) => {
    const swap = <T,>(list: T[]) => {
      const next = [...list];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    };
    update(swap(value), swap(keys));
    // At either end the button just used turns off, so focus moves to its pair.
    if (to === 0 || to === value.length - 1) focus(`[data-row="${keys[from]}"] [data-move]:enabled`);
  };

  return (
    <div ref={box} role="group" aria-label={field.label}>
      <p className="mb-1 font-semibold">
        {field.label}
        {!field.required && <span className="font-normal text-ink/70"> (optional)</span>}
      </p>
      <p className="mb-3 text-base text-ink/70">
        {field.hint} {value.length} of up to {field.max}.
      </p>
      {error && (
        <p role="alert" data-field-error tabIndex={-1} className="mb-3 text-base font-semibold text-danger">
          {error}
        </p>
      )}
      <ol className="space-y-4">
        {value.map((row, i) => (
          <li key={keys[i]} data-row={keys[i]} className="border-2 border-ink/35">
            <div className="flex items-center justify-between gap-2 border-b-2 border-ink/35 bg-ivory py-1 pr-1 pl-4">
              <h3 className="text-lg leading-tight font-bold normal-case not-italic">
                {name} {i + 1}
              </h3>
              <div className="flex">
                <button type="button" data-move aria-label={`Move ${field.item} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)} className={iconButton}>
                  <ArrowUp aria-hidden size={18} />
                </button>
                <button type="button" data-move aria-label={`Move ${field.item} ${i + 1} down`} disabled={i === value.length - 1} onClick={() => move(i, i + 1)} className={iconButton}>
                  <ArrowDown aria-hidden size={18} />
                </button>
                <button type="button" aria-label={`Remove ${field.item} ${i + 1}`} onClick={() => remove(i)} className={iconButton}>
                  <Trash2 aria-hidden size={18} />
                </button>
              </div>
            </div>
            <div className="p-4">
              <ContentFields fields={field.fields} data={row} path={[...path, i]} context={context} />
            </div>
          </li>
        ))}
      </ol>
      <AdminButton data-add className="mt-4" disabled={value.length >= field.max} onClick={add}>
        <Plus aria-hidden size={18} />
        Add {field.item}
      </AdminButton>
    </div>
  );
}

function FieldControl({ field, value, path, context, data }: { field: ContentField; value: ContentValue; path: FieldPath; context: FieldContext; data: ContentData }) {
  const { onChange, onPick, media, abilities } = context;
  const common = { label: field.label, hint: field.hint || undefined, error: context.errors[path.join('.')], required: field.required };

  switch (field.type) {
    case 'text': {
      const text = value as string;
      // Said while typing, rather than cutting off pasted text.
      const tooLong = text.trim().length > field.max && `Use at most ${field.max} characters. This is ${text.trim().length}.`;
      const props = {
        ...common,
        hint: [field.hint, `Up to ${field.max} characters.`].filter(Boolean).join(' '),
        error: tooLong || common.error,
        value: text,
      };
      if (field.input) {
        return <TextField {...props} hint={field.hint || undefined} type={field.input} className="max-w-[14rem]" onChange={(e) => onChange(path, e.target.value)} />;
      }
      return field.multiline ? (
        <TextAreaField {...props} rows={field.max > 300 ? 6 : 3} onChange={(e) => onChange(path, e.target.value)} />
      ) : (
        <TextField {...props} onChange={(e) => onChange(path, e.target.value)} />
      );
    }
    case 'link':
      return <TextField {...common} inputMode="url" autoCapitalize="none" spellCheck={false} value={value as string} onChange={(e) => onChange(path, e.target.value)} />;
    case 'choice':
      return <SelectField {...common} required={undefined} options={field.options} value={value as string} onChange={(e) => onChange(path, e.target.value)} />;
    case 'toggle':
      return <CheckboxField {...common} required={undefined} checked={value as boolean} onChange={(e) => onChange(path, e.target.checked)} />;
    case 'media':
      return (
        <MediaField
          {...common}
          kind={field.kind}
          value={value === null ? null : (media[String(value)] ?? null)}
          onChange={(item) => {
            if (item) onPick(item);
            onChange(path, item?.id ?? null);
          }}
          canUpload={abilities.canUpload}
          canPublish={abilities.canPublish}
        />
      );
    case 'media_list': {
      const cover = field.cover_field ? data[field.cover_field] : null;
      return <MediaListField field={field} value={value as number[]} path={path} cover={typeof cover === 'number' ? cover : null} context={context} />;
    }
    case 'record':
      return <RecordField field={field} value={value as string} error={common.error} onChange={(next) => onChange(path, next)} />;
    case 'items':
      return <ItemsField field={field} value={value as ContentData[]} path={path} context={context} />;
  }
}

/** The form for a section, drawn from the backend's description of its fields. */
export function ContentFields({ fields, data, path = [], context }: { fields: ContentField[]; data: ContentData; path?: FieldPath; context: FieldContext }) {
  return (
    <div className="space-y-5">
      {fields.map((field) => (
        <FieldControl key={field.name} field={field} value={data[field.name]} path={[...path, field.name]} context={context} data={data} />
      ))}
    </div>
  );
}
