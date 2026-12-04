import type { Category } from '../../api/types';
import { Field } from '../ui/Field';
import { Select } from '../ui/Select';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  category: Category | null;
  value: string;
  onChange: (id: string) => void;
}

/** Desplegable de competición, con las de la categoría elegida */
export function TournamentSelect({ category, value, onChange }: Props) {
  const { t } = useI18n();
  return (
    <Field label={t.filters.tournament}>
      <Select value={value} disabled={!category} onChange={(e) => onChange(e.target.value)}>
        {category && (
          <>
            <option value="">{t.filters.chooseTournament}</option>
            {category.tournaments.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </>
        )}
      </Select>
    </Field>
  );
}
