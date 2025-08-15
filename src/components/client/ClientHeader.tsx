import React from 'react';
import { UserPlus, CheckSquare, RefreshCw, Grid, List, Search } from 'lucide-react';

interface ClientHeaderProps {
  profile: any;
  showCompletedClients: boolean;
  setShowCompletedClients: (show: boolean) => void;
  setShowCreateModal: (show: boolean) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  isEditor: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export function ClientHeader({
  profile,
  showCompletedClients,
  setShowCompletedClients,
  setShowCreateModal,
  viewMode,
  setViewMode,
  isEditor,
  searchTerm,
  setSearchTerm
}: ClientHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-6">
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-content-blue/10 rounded-lg">
          <UserPlus className="h-6 w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
          {isEditor && (
            <span className="text-sm bg-content-blue/10 text-content-blue px-3 py-1 rounded-full">
              Editor View
            </span>
          )}
        </div>
      </div>
      
      {/* Search Bar - Only visible to admins */}
      {profile?.role === 'admin' && (
        <div className="w-full sm:w-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search clients by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-transparent shadow-sm text-sm"
            />
          </div>
        </div>
      )}
      
      <div className="flex flex-wrap items-center gap-3">
        {profile?.role === 'admin' && (
          <>
            <button
              onClick={() => setShowCompletedClients(!showCompletedClients)}
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showCompletedClients 
                  ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              <CheckSquare className="h-4 w-4 mr-2" />
              {showCompletedClients ? 'Show Active Clients' : 'Show Completed Clients'}
            </button>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center px-4 py-2 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add New Client
            </button>
          </>
        )}
        {!isEditor && (
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white text-content-navy shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white text-content-navy shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}