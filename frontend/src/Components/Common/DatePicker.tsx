import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

export function DatePicker({selectedDay, setSelectedDay, error}:{selectedDay:Date | undefined, setSelectedDay:any, error?: string}) {
    return (
        <div className="space-y-1.5">
            <DayPicker
                animate
                mode="single"
                disabled={{ before: new Date() }}
                className={`text-gray-500 w-fit p-5 bg-global/5 border ${error ? 'border-red-400' : 'border-gray-200'}`}
                classNames={{
                        today: `text-global`,
                        selected: `bg-global/15 outline-1 oultine-global text-global `,
                    }}
                styles={{
                    chevron: { fill: '#f97316' }
                }}
                selected={selectedDay}
                onSelect={setSelectedDay}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
    );
}