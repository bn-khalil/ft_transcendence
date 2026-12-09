import { useId } from 'react';
import type { OfferDetailInfoProps } from '../../Services/Types';

export default function TextArea({ OfferDetailInfo: field }: { OfferDetailInfo: OfferDetailInfoProps }) {
  const id = useId();

  return (
    <div className="grid gap-3 py-5 md:grid-cols-[minmax(9rem,1fr)_minmax(0,2fr)] md:gap-8">
      <div>
        <label htmlFor={id} className="block text-sm font-semibold text-[var(--hp-ink)]">{field.title}</label>
        <p id={`${id}-description`} className="mt-1 text-sm text-[var(--hp-muted)]">{field.desc}</p>
      </div>
      <div>
        <textarea id={id} rows={6} maxLength={500} value={field.value ?? ''}
          onChange={(event) => field.setValue(event.target.value)} placeholder={field.palaceholder}
          aria-invalid={Boolean(field.error)}
          aria-describedby={`${id}-description ${id}-count${field.error ? ` ${id}-error` : ''}`}
          className="hp-input block w-full resize-y text-sm leading-relaxed" />
        {field.error && <p id={`${id}-error`} className="mt-2 text-sm text-red-700">{field.error}</p>}
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[var(--hp-muted)]">
          <span>{field.message || 'Maximum 500 characters'}</span>
          <span id={`${id}-count`}>{field.charSize} / 500</span>
        </div>
      </div>
    </div>
  );
}
