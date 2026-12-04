import type { Category } from '../../api/types';
import { Field } from '../ui/Field';
import { Select } from '../ui/Select';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  categories: Category[] | undefined;
  value: string;
  onChange: (id: string) => void;
}

/** Desplegable de categoría (Senior, Juvenil…) */
export function CategorySelect({ categories, value, onChange }: Props) {
  const { t } = useI18n();
  return (
    <Field label={t.filters.category}>
      <Select value={categories ? value : ''} disabled={!categories} onChange={(e) => onChange(e.target.value)}>
        {categories ? (
          <>
            <option value="">{t.filters.chooseCategory}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name ?? t.otherCategory}</option>)}
          </>
        ) : (
          <option value="">{t.filters.loading}</option>
        )}
      </Select>
    </Field>
  );
}
