import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface CalendarV2NavigationProps {
  viewMode: 'month' | 'week';
  selectedDate: Date;
  weekStart: Date;
  weekEnd: Date;
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  handlePrevWeek: () => void;
  handleNextWeek: () => void;
  handleToday: () => void;
}

export function CalendarV2Navigation({
  viewMode,
  selectedDate,
  weekStart,
  weekEnd,
  handlePrevMonth,
  handleNextMonth,
  handlePrevWeek,
  handleNextWeek,
  handleToday
}: CalendarV2NavigationProps) {
  return (
    <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <button
          onClick={viewMode === 'month' ? handlePrevMonth : handlePrevWeek}
          className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={handleToday}
          className="px-3 py-1.5 text-sm font-medium text-content-blue bg-content-blue/10 rounded-lg hover:bg-content-blue/20 transition-colors"
        >
          Today
        </button>
        <button
          onClick={viewMode === 'month' ? handleNextMonth : handleNextWeek}
          className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      
      <h2 className="text-lg font-medium text-gray-900">
        {viewMode === 'month' 
          ? format(selectedDate, 'MMMM yyyy')
          : `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`
        }
      </h2>
    </div>
  );
}