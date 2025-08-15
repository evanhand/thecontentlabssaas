import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { Instagram, TrendingUp, Layers } from 'lucide-react';
import { ContentStrategyItem } from '../../types/contentStrategyCalendar';

interface DraggableContentItemProps {
  item: ContentStrategyItem;
  onEdit: (itemId: string) => void;
}

export function DraggableContentItem({ item, onEdit }: DraggableContentItemProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: item.id,
    data: { item }
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
    zIndex: 1000,
  } : undefined;

  // Handle click separately from drag
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item.id);
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 mb-2 cursor-grab hover:shadow-md transition-all duration-200"
    >
      {/* Use a separate div for the click handler */}
      <div 
        className="cursor-pointer"
        onClick={handleClick}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900 truncate">{item.core_topic_angle}</h4>
            <div className="mt-1 flex items-center space-x-2">
              {item.funnel_stage && (
                <span className={`
                  inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                  ${item.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/15 text-[#ff9f1c] border border-[#ff9f1c]/20' : 
                    item.funnel_stage === 'MOF' ? 'bg-[#0099ff]/15 text-[#0099ff] border border-[#0099ff]/20' : 
                    'bg-[#4a2c94]/15 text-[#4a2c94] border border-[#4a2c94]/20'}
                `}>
                  {item.funnel_stage}
                </span>
              )}
              {item.date && (
                <span className="text-xs text-gray-500">
                  {format(new Date(item.date), 'MMM d, yyyy')}
                </span>
              )}
              <span className="text-xs text-gray-500 truncate">
                {item.suggested_hook_archetype}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {item.instagram_performance && (
                <span className={`
                  inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                  ${item.instagram_performance === 'below_average' ? 'bg-red-100 text-red-800' : 
                    item.instagram_performance === 'average' ? 'bg-orange-100 text-orange-800' : 
                    item.instagram_performance === 'above_average' ? 'bg-green-100 text-green-800' : 
                    'bg-content-purple/10 text-content-purple'}
                `}>
                  <Instagram className="h-3 w-3 mr-1" />
                  {item.instagram_performance === 'below_average' ? 'Below Avg' : 
                   item.instagram_performance === 'average' ? 'Average' : 
                   item.instagram_performance === 'above_average' ? 'Above Avg' : 
                   'Viral'}
                </span>
              )}
              {item.tiktok_performance && (
                <span className={`
                  inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                  ${item.tiktok_performance === 'below_average' ? 'bg-red-100 text-red-800' : 
                    item.tiktok_performance === 'average' ? 'bg-orange-100 text-orange-800' : 
                    item.tiktok_performance === 'above_average' ? 'bg-green-100 text-green-800' : 
                    'bg-content-purple/10 text-content-purple'}
                `}>
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {item.tiktok_performance === 'below_average' ? 'Below Avg' : 
                   item.tiktok_performance === 'average' ? 'Average' : 
                   item.tiktok_performance === 'above_average' ? 'Above Avg' : 
                   'Viral'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}