import React from 'react';
import { Calendar as CalendarIcon, Grid, List, Plus } from 'lucide-react';

interface CalendarV2HeaderProps {
  clientId: string | null;
  clientName: string | null;
  profile: any;
  handleNewItem: () => void;
  isMobileView: boolean;
  isListView: boolean;
  setIsListView: (isListView: boolean) => void;
}

export function CalendarV2Header({
  clientId,
  clientName,
  profile,
  handleNewItem,
  isMobileView,
  isListView,
  setIsListView
}: CalendarV2HeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 p-4 flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2 text-content-blue" />
          Content Strategy Calendar
          {clientId && clientName && (
            <span className="ml-2 text-sm font-normal text-content-blue">
              - {clientName}
            </span>
          )}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Plan and schedule your content strategy
        </p>
      </div>
      
      <div className="flex items-center space-x-4 w-full md:w-auto">
        {/* View toggle for mobile */}
        {!isMobileView && (
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsListView(false)}
              className={`p-2 rounded-md transition-colors ${
                !isListView ? 'bg-white text-content-navy shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsListView(true)}
              className={`p-2 rounded-md transition-colors ${
                isListView ? 'bg-white text-content-navy shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        )}
        
        <button
          onClick={handleNewItem}
          className="inline-flex items-center px-4 py-2 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Content
        </button>
      </div>
    </div>
  );
}