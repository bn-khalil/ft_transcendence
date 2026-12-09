import { useId, useState, type FormEvent } from 'react';
import { format, isValid } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import Interview from '../../Components/Common/Interview';
import { interviewSchema } from '../../Services/Schemas';
import type { InterviewDto } from '../../Services/Types';

type InterviewErrors = { interviewDate?: string; location?: string; note?: string };
type InterviewFields = Pick<InterviewDto, 'interviewDate' | 'location' | 'notes'>;

export function InterviewStage({ interview, onSave, saving }: {
  interview?: InterviewDto;
  onSave: (fields: InterviewFields) => Promise<void>;
  saving: boolean;
}) {
  const fieldId = useId();
  const inputDate = interview?.interviewDate?.replace(' ', 'T');
  const parsedDate = inputDate ? new Date(inputDate) : undefined;
  const current = parsedDate && isValid(parsedDate) ? parsedDate : undefined;
  const [day, setDay] = useState(() => current ? format(current, 'yyyy-MM-dd') : '');
  const [time, setTime] = useState(() => current ? format(current, 'HH:mm') : '');
  const [location, setLocation] = useState(interview?.location ?? '');
  const [notes, setNotes] = useState(interview?.notes ?? '');
  const [errors, setErrors] = useState<InterviewErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const date = day && time ? new Date(`${day}T${time}`) : undefined;
    const result = interviewSchema.safeParse({ interviewDate: date, location, note: notes });

    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      setErrors({
        interviewDate: fields.interviewDate?.[0],
        location: fields.location?.[0],
        note: fields.note?.[0],
      });
      const form = event.currentTarget;
      if (fields.interviewDate) form.querySelector<HTMLInputElement>(day ? '[name="interview-time"]' : '[name="interview-date"]')?.focus();
      else if (fields.location) form.querySelector<HTMLInputElement>('[name="location"]')?.focus();
      else if (fields.note) form.querySelector<HTMLTextAreaElement>('[name="notes"]')?.focus();
      return;
    }

    setErrors({});
    void onSave({
      interviewDate: result.data.interviewDate && format(result.data.interviewDate, 'yyyy-MM-dd HH:mm:ss'),
      location: result.data.location,
      notes: result.data.note,
    });
  }

  return (
    <section className="space-y-5" aria-labelledby={`${fieldId}-heading`}>
      {interview?.id && <Interview interview={interview} />}
      <form noValidate onSubmit={submit} className="space-y-4" aria-busy={saving}>
        <h2 id={`${fieldId}-heading`} className="hp-heading text-xl">{interview?.id ? 'Update interview' : 'Schedule an interview'}</h2>
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor={`${fieldId}-date`} className="mb-1.5 block text-sm font-semibold">Date</label>
              <input id={`${fieldId}-date`} name="interview-date" type="date" required value={day}
                min={format(new Date(), 'yyyy-MM-dd')} onChange={(event) => setDay(event.target.value)}
                aria-invalid={Boolean(errors.interviewDate)} aria-describedby={errors.interviewDate ? `${fieldId}-date-error` : undefined}
                className="hp-input w-full min-w-0" />
            </div>
            <div className="min-w-0">
              <label htmlFor={`${fieldId}-time`} className="mb-1.5 block text-sm font-semibold">Time</label>
              <input id={`${fieldId}-time`} name="interview-time" type="time" required value={time}
                onChange={(event) => setTime(event.target.value)}
                aria-invalid={Boolean(errors.interviewDate)} aria-describedby={errors.interviewDate ? `${fieldId}-date-error` : undefined}
                className="hp-input w-full min-w-0" />
            </div>
            {errors.interviewDate && <p role="alert" id={`${fieldId}-date-error`} className="text-sm text-[var(--hp-danger)] sm:col-span-2">{errors.interviewDate}</p>}
          </div>
          <div>
            <label htmlFor={`${fieldId}-location`} className="mb-1.5 block text-sm font-semibold">Location or meeting link</label>
            <input id={`${fieldId}-location`} name="location" type="text" required maxLength={255} value={location}
              onChange={(event) => setLocation(event.target.value)}
              aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? `${fieldId}-location-error` : undefined}
              className="hp-input w-full" placeholder="Office address or video call link" />
            {errors.location && <p role="alert" id={`${fieldId}-location-error`} className="mt-1.5 text-sm text-[var(--hp-danger)]">{errors.location}</p>}
          </div>
          <div>
            <label htmlFor={`${fieldId}-notes`} className="mb-1.5 block text-sm font-semibold">Notes for the candidate <span className="font-normal text-[var(--hp-muted)]">(optional)</span></label>
            <textarea id={`${fieldId}-notes`} name="notes" rows={3} maxLength={500} value={notes}
              onChange={(event) => setNotes(event.target.value)}
              aria-invalid={Boolean(errors.note)} aria-describedby={errors.note ? `${fieldId}-notes-error` : undefined}
              className="hp-input w-full resize-y" placeholder="Anything they should prepare or bring" />
            {errors.note && <p role="alert" id={`${fieldId}-notes-error`} className="mt-1.5 text-sm text-[var(--hp-danger)]">{errors.note}</p>}
          </div>
          <button type="submit" className="hp-primary" disabled={saving}>
            <CalendarDays size={16} aria-hidden="true" />{saving ? 'Saving…' : interview?.id ? 'Save interview' : 'Book interview'}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
