import React from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

export default function Pagination() {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold">
      <button 
        type="button" 
        className="p-1.5 sm:p-2 text-gray-400 hover:text-black cursor-pointer transition-colors"
      >
        <HiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 bg-global text-white flex items-center justify-center font-bold"
      >
        1
      </button>
      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        2
      </button>
      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        3
      </button>
      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        4
      </button>
      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        5
      </button>

      <span className="text-gray-400 px-0.5 sm:px-1 select-none">...</span>
      <button 
        type="button" 
        className="w-7 h-7 sm:w-9 sm:h-9 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        33
      </button>

      <button 
        type="button" 
        className="p-1.5 sm:p-2 text-gray-400 hover:text-black cursor-pointer transition-colors"
        aria-label="Next page"
      >
        <HiChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
    </div>
  );
}