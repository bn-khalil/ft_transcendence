import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import './date-picker.css';

const dayLabel = new Intl.DateTimeFormat('en', { dateStyle: 'full' });

interface DatePickerProps {
  selectedDay?: Date;
  setSelectedDay: (day?: Date) => void;
  error?: string;
}

export function DatePicker({ selectedDay, setSelectedDay, error }: DatePickerProps) {
  return (
    <div className="hp-date-picker space-y-1.5">
      <DayPicker
        animate
        mode="single"
        disabled={{ before: new Date() }}
        labels={{
          labelDayButton: (day, { today, selected }) =>
            `${today ? 'Today, ' : ''}${dayLabel.format(day)}${selected ? ', selected' : ''}`,
        }}
        className={`w-fit max-w-full rounded-md border bg-[var(--hp-canvas)] p-2.5 text-[var(--hp-ink)] ${error ? 'border-rose-300' : 'border-[var(--hp-line)]'}`}
        selected={selectedDay}
        onSelect={setSelectedDay}
      />
      {error && <p className="text-sm text-rose-800">{error}</p>}
    </div>
  );
}
