import React from 'react';
import { format, isToday } from 'date-fns';
import { Calendar as CalendarIcon, ChevronRight, Layers, Instagram, TrendingUp, Plus } from 'lucide-react';
import { ContentStrategyItem } from '../../types/contentStrategyCalendar';

interface CalendarV2ListViewProps {
  scheduledItems: ContentStrategyItem[] | undefined;
  setSelectedItem: (itemId: string) => void;
  handleNewItem: () => void;
}

export function CalendarV2ListView({ scheduledItems, setSelectedItem, handleNewItem }: CalendarV2ListViewProps) {
  if (!scheduledItems || scheduledItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-gray-200 text-center">
        <CalendarIcon className="h-12 w-12 text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled content</h3>
        <p className="text-sm text-gray-500 mb-6">
          You don't have any content scheduled for this period.
        </p>
        <button
          onClick={handleNewItem}
          className="inline-flex items-center px-4 py-2 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create New Content
        </button>
      </div>
    );
  }

  // Sort items by date
  const sortedItems = [...scheduledItems].sort((a, b) => {
    if (!a.date || !b.date) return 0;
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  // Group items by date
  const itemsByDate: Record<string, ContentStrategyItem[]> = {};
  sortedItems.forEach(item => {
    if (item.date) {
      if (!itemsByDate[item.date]) {
        itemsByDate[item.date] = [];
      }
      itemsByDate[item.date].push(item);
    }
  });

  return (
    <div className="space-y-6 p-4">
      {Object.entries(itemsByDate).map(([date, items]) => {
        const dateObj = new Date(date);
        const isCurrentDay = isToday(dateObj);
        
        return (
          <div key={date} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className={`p-3 border-b ${isCurrentDay ? 'bg-content-blue/10 border-content-blue/20' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CalendarIcon className="h-4 w-4 text-gray-500 mr-2" />
                  <span className={`font-medium ${isCurrentDay ? 'text-content-blue' : 'text-gray-900'}`}>
                    {format(dateObj, 'EEEE, MMMM d, yyyy')}
                  </span>
                </div>
                {isCurrentDay && (
                  <span className="text-xs bg-content-blue/20 text-content-blue px-2 py-0.5 rounded-full">
                    Today
                  </span>
                )}
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {items.map(item => (
                <div 
                  key={item.id}
                  className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedItem(item.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`
                      p-2 rounded-lg flex-shrink-0
                      ${item.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/10' : 
                        item.funnel_stage === 'MOF' ? 'bg-[#0099ff]/10' : 
                        'bg-[#4a2c94]/10'}
                    `}>
                      <Layers className={`
                        h-5 w-5
                        ${item.funnel_stage === 'TOF' ? 'text-[#ff9f1c]' : 
                          item.funnel_stage === 'MOF' ? 'text-[#0099ff]' : 
                          'text-[#4a2c94]'}
                      `} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base font-medium text-gray-900 mb-1">{item.core_topic_angle}</h4>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`
                          inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                          ${item.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/15 text-[#ff9f1c] border border-[#ff9f1c]/20' : 
                            item.funnel_stage === 'MOF' ? 'bg-[#0099ff]/15 text-[#0099ff] border border-[#0099ff]/20' : 
                            'bg-[#4a2c94]/15 text-[#4a2c94] border border-[#4a2c94]/20'}
                        `}>
                          {item.funnel_stage}
                        </span>
                        {item.date && (
                          <span className="text-xs text-gray-500">
                            {format(new Date(item.date), 'MMM d, yyyy')}
                          </span>
                        )}
                        {item.suggested_hook_archetype && (
                          <span className="text-xs text-gray-500">
                            {item.suggested_hook_archetype}
                          </span>
                        )}
                      </div>
                      {item.hook_examples && item.hook_examples.length > 0 && (
                        <div className="text-sm text-gray-600 line-clamp-1">
                          <span className="font-medium">Hook:</span> {item.hook_examples[0]}
                        </div>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-1">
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
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}