import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { format, isSameMonth, isToday } from 'date-fns';

interface DroppableCalendarDayProps {
  date: Date;
  onDrop: (date: Date, itemId: string) => void;
  children: React.ReactNode;
  onDayClick?: (date: Date) => void;
}

export function DroppableCalendarDay({ date, onDrop, children, onDayClick }: DroppableCalendarDayProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: format(date, 'yyyy-MM-dd'),
    data: { date }
  });

  const handleClick = () => {
    if (onDayClick) {
      onDayClick(date);
    }
  };

  return (
    <div 
      ref={setNodeRef} 
      onClick={handleClick}
      className={`min-h-[180px] md:min-h-[200px] lg:min-h-[220px] border border-gray-200 p-2 cursor-pointer ${
        isOver ? 'bg-content-blue/10' : isToday(date) ? 'bg-content-blue/5' : 'bg-white'
      } ${
        !isSameMonth(date, new Date()) ? 'opacity-50' : ''
      }`}
    >
      <div className="text-xs font-medium mb-1">
        {format(date, 'd')}
        {isToday(date) && (
          <span className="ml-1 text-[10px] bg-content-blue/20 text-content-blue px-1.5 py-0.5 rounded-full">
            Today
          </span>
        )}
      </div>
      <div className="space-y-1">
        {children}
      </div>
    </div>
  );
}