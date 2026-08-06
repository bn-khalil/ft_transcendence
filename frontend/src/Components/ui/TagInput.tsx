import React, { useState, useRef } from 'react';
import { Icons } from './Icons';

type TagInputProps = {
  label?: string;
  tags: string[];
  onAdd: (t: string) => void;
  onRemove: (t: string) => void;
  placeholder?: string;
  options: string[];
};

export const TagInput: React.FC<TagInputProps> = ({ label, tags, onAdd, onRemove, placeholder, options }) => {
  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const availableOptions = options.filter(opt => !tags.includes(opt));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) onAdd(inputValue.trim());
      setInputValue('');
      setShowDropdown(false);
    }
  };

  const handleSelect = (value: string) => {
    if (!tags.includes(value)) onAdd(value);
    setInputValue('');
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <div className="relative border border-gray-300 rounded-lg px-3 py-2 flex flex-wrap gap-2 min-h-[46px] cursor-text bg-white" onClick={() => inputRef.current?.focus()}>
        {tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 bg-[#FFF3E0] text-[#FF8C42] text-sm px-3 py-1 rounded-md">
            {tag}
            <button onClick={(e) => { e.stopPropagation(); onRemove(tag); }} className="hover:text-[#e67d3a] ml-1"><Icons.X /></button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); setShowDropdown(true); }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[80px] outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
        />
        <div className="flex items-center text-gray-400"><Icons.ChevronDown /></div>
        {showDropdown && availableOptions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto">
            {availableOptions.map((opt, i) => (
              <div key={i} onMouseDown={(e) => { e.preventDefault(); handleSelect(opt); }} className="px-4 py-3 lg:py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer">{opt}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
