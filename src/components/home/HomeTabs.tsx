import type { Tab } from '../../lib/selection';
import { useI18n } from '../../i18n/useI18n';
import { cn } from '../../lib/cn';

const TABS: Tab[] = ['matches', 'standings'];

/** Pestañas Partidos / Clasificación */
export function HomeTabs({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { t } = useI18n();
  return (
    <nav role="tablist" className="mx-auto mt-4 flex w-fit gap-1 rounded-full border border-line bg-card p-1">
      {TABS.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className={cn('rounded-full px-4.5 py-2 font-semibold', tab === id ? 'bg-accent text-navy' : 'text-muted')}
        >
          {t.tabs[id]}
        </button>
      ))}
    </nav>
  );
}
