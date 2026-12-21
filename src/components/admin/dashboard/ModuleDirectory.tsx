import Link from 'next/link';
import { Panel } from '@/components/admin/ui/Panel';
import { Tag } from '@/components/admin/ui/Tag';
import { moduleHref, visibleGroups, type AdminModule } from '@/lib/admin/modules';

function ModuleRow({ module: m }: { module: AdminModule }) {
  const Icon = m.icon;
  return (
    <li className="flex items-start gap-3 py-3">
      <Icon aria-hidden size={20} strokeWidth={1.75} className={m.available ? 'mt-0.5 shrink-0 text-green' : 'mt-0.5 shrink-0 text-ink/55'} />
      <div className="min-w-0 grow">
        <p className="leading-snug font-bold">
          {m.available ? (
            <Link href={moduleHref(m)} className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {m.label}
            </Link>
          ) : (
            m.label
          )}
        </p>
        <p className="text-base leading-snug text-ink/75">{m.description}</p>
      </div>
      {!m.available && <Tag tone="muted">Soon</Tag>}
    </li>
  );
}

/** Everything the user's role covers, and whether it can be used yet. */
export function ModuleDirectory({ permissions }: { permissions: string[] }) {
  const groups = visibleGroups(permissions);
  const pending = groups.some((g) => g.modules.some((m) => !m.available));
  return (
    <Panel title="CMS sections" description={pending ? 'Sections marked Soon are not available yet.' : undefined}>
      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.label}>
            <h3 className="border-b border-ink/25 pb-1.5 text-lg font-semibold text-green normal-case not-italic">{group.label}</h3>
            <ul className="grid gap-x-10 @2xl:grid-cols-2 @5xl:grid-cols-3">
              {group.modules.map((m) => (
                <ModuleRow key={m.slug} module={m} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Panel>
  );
}
