import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

export function DatePicker({selectedDay, setSelectedDay}:{selectedDay:Date | undefined, setSelectedDay:any}) {
    return (
        <DayPicker
            animate
            mode="single"
            disabled={{ before: new Date() }}
            className='text-gray-500 w-fit p-5 bg-global/5 border border-gray-200 '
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
    );
}