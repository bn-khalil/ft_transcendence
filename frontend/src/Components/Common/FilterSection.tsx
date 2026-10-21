import { useState } from 'react'
import type { FilterSectionType } from '../../Services/Types';
import { HiChevronDown, HiChevronUp } from 'react-icons/hi';

function FilterSection({title, defaultOpen = true, children}: FilterSectionType) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between font-bold text-black cursor-pointer"
      >
        <span>{title}</span>
        {isOpen == true ? 
            <HiChevronUp className="w-4 h-4 text-black" /> : 
            <HiChevronDown className="w-4 h-4 text-black" />
        }
      </button>

        {
            isOpen && <div className="space-y-4 mt-2 pl-2">{children}</div>
        }
    </div>
  );
}

export default FilterSection