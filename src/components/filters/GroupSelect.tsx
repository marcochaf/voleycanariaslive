import type { Group } from '../../api/types';
import { Field } from '../ui/Field';
import { Select } from '../ui/Select';
import { GroupOptions } from './GroupOptions';
import { useI18n } from '../../i18n/useI18n';

interface Props {
  groups: Group[] | undefined;
  loading: boolean;
  error: boolean;
  value: string;
  onChange: (id: string) => void;
}

/** Desplegable de grupo de la competición elegida */
export function GroupSelect({ groups, loading, error, value, onChange }: Props) {
  const { t } = useI18n();
  const ready = !!groups && !loading;
  return (
    <Field label={t.filters.group}>
      <Select value={ready ? value : ''} disabled={!ready} onChange={(e) => onChange(e.target.value)}>
        {loading && <option value="">{t.filters.loading}</option>}
        {error && !loading && <option value="">{t.filters.error}</option>}
        {ready && (
          <>
            <option value="">{t.filters.chooseGroup}</option>
            <GroupOptions groups={groups} />
          </>
        )}
      </Select>
    </Field>
  );
}
