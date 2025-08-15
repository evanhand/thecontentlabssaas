import React from 'react';
import { Check, Instagram, TrendingUp, BarChart3 } from 'lucide-react';
import { ContentStrategyItem, PERFORMANCE_OPTIONS } from '../../types/contentStrategyCalendar';

interface PerformanceTrackingSectionProps {
  editedItem: Partial<ContentStrategyItem>;
  onUpdatePerformance: (platform: 'instagram' | 'tiktok', performance: string | null) => void;
}

export function PerformanceTrackingSection({ 
  editedItem, 
  onUpdatePerformance
}: PerformanceTrackingSectionProps) {
  return (
    <div className="bg-gray-50 p-6 rounded-xl">
      <div className="flex items-center space-x-2 mb-4">
        <BarChart3 className="h-5 w-5 text-content-blue" />
        <h3 className="text-lg font-medium text-gray-900">Performance Metrics</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Instagram Performance */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center space-x-2 mb-3">
            <Instagram className="h-5 w-5 text-[#E1306C]" />
            <h4 className="text-sm font-medium text-gray-900">Instagram Performance</h4>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {PERFORMANCE_OPTIONS.map(option => {
              const isSelected = editedItem.instagram_performance === option.id;
              const Icon = option.icon;
              
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    // If already selected, set to null (deselect)
                    // Otherwise, select this option
                    const newValue = isSelected ? null : option.id;
                    onUpdatePerformance('instagram', newValue);
                  }}
                  className={`
                    relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    cursor-pointer hover:shadow-md border
                    ${isSelected 
                      ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                      : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                  `}
                >
                  <span className="flex items-center justify-center space-x-1">
                    <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                    <span className={isSelected ? option.colors.text : ''}>
                      {option.label}
                    </span>
                  </span>
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        
        {/* TikTok Performance */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center space-x-2 mb-3">
            <TrendingUp className="h-5 w-5 text-[#ff0050]" />
            <h4 className="text-sm font-medium text-gray-900">TikTok Performance</h4>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {PERFORMANCE_OPTIONS.map(option => {
              const isSelected = editedItem.tiktok_performance === option.id;
              const Icon = option.icon;
              
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    // If already selected, set to null (deselect)
                    // Otherwise, select this option
                    const newValue = isSelected ? null : option.id;
                    onUpdatePerformance('tiktok', newValue);
                  }}
                  className={`
                    relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    cursor-pointer hover:shadow-md border
                    ${isSelected 
                      ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                      : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                  `}
                >
                  <span className="flex items-center justify-center space-x-1">
                    <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                    <span className={isSelected ? option.colors.text : ''}>
                      {option.label}
                    </span>
                  </span>
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-600">
        <p>Track the performance of your content to identify what works best for your audience.</p>
      </div>
    </div>
  );
}