import React from 'react';
import { TrendingUp, Instagram, Lock, ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CompetitorInputsProps {
  responses: Record<string, string>;
  onResponseChange: (id: string, value: string) => void;
  readOnly?: boolean;
  isStarterPlan?: boolean;
}

export function CompetitorInputs({ 
  responses, 
  onResponseChange, 
  readOnly = false,
  isStarterPlan = false 
}: CompetitorInputsProps) {
  return (
    <div className="space-y-6">
      {/* Starter Plan Notice */}
      {isStarterPlan && (
        <div className="bg-gradient-to-r from-content-purple/10 to-content-navy/10 border border-content-purple/20 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Lock className="h-5 w-5 text-content-purple mr-3" />
              <div>
                <p className="text-sm font-medium text-content-purple">
                  Starter Plan: 4 competitors included
                </p>
                <p className="text-xs text-content-purple/80">
                  Upgrade to Pro for 6 competitors (60 videos analyzed)
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/pricing"
              className="inline-flex items-center px-3 py-1.5 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors text-sm"
            >
              <ArrowUp className="h-3 w-3 mr-1" />
              Upgrade
            </Link>
          </div>
        </div>
      )}

      {/* TikTok Competitors */}
      <div>
        <div className="flex items-center mb-4">
          <TrendingUp className="h-5 w-5 text-[#ff0050] mr-2" />
          <h3 className="text-lg font-medium text-gray-900">TikTok Competitors</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Add up to {isStarterPlan ? '2' : '3'} TikTok competitors that you want to analyze and learn from.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* TikTok Competitor #1 */}
          <div>
            <label htmlFor="tiktok_competitor_1" className="block text-sm font-medium text-gray-700 mb-2">
              TikTok Competitor #1
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="tiktok_competitor_1"
                value={responses.tiktok_competitor_1 || ''}
                onChange={(e) => {
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  onResponseChange('tiktok_competitor_1', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly}
              />
            </div>
          </div>

          {/* TikTok Competitor #2 */}
          <div>
            <label htmlFor="tiktok_competitor_2" className="block text-sm font-medium text-gray-700 mb-2">
              TikTok Competitor #2
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="tiktok_competitor_2"
                value={responses.tiktok_competitor_2 || ''}
                onChange={(e) => {
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  onResponseChange('tiktok_competitor_2', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly}
              />
            </div>
          </div>

          {/* TikTok Competitor #3 */}
          <div className="relative">
            <label htmlFor="tiktok_competitor_3" className="block text-sm font-medium text-gray-700 mb-2">
              TikTok Competitor #3
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="tiktok_competitor_3"
                value={responses.tiktok_competitor_3 || ''}
                onChange={(e) => {
                  if (!isStarterPlan) {
                    let value = e.target.value;
                    if (value.startsWith('@')) {
                      value = value.substring(1);
                    }
                    onResponseChange('tiktok_competitor_3', value);
                  }
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly || isStarterPlan ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly || isStarterPlan}
                disabled={isStarterPlan}
              />
              
              {/* Lock Overlay for Starter Plan */}
              {isStarterPlan && (
                <div className="absolute inset-0 bg-gray-100/80 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Lock className="h-4 w-4" />
                    <span className="text-xs font-medium">Pro Plan Required</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Upgrade message for Starter Plan */}
            {isStarterPlan && (
              <p className="text-xs text-content-purple mt-1 flex items-center">
                <ArrowUp className="h-3 w-3 mr-1" />
                Upgrade to Pro to add more competitors
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Instagram Competitors */}
      <div>
        <div className="flex items-center mb-4">
          <Instagram className="h-5 w-5 text-[#E1306C] mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Instagram Competitors</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Add up to {isStarterPlan ? '2' : '3'} Instagram competitors that you want to analyze and learn from.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Instagram Competitor #1 */}
          <div>
            <label htmlFor="instagram_competitor_1" className="block text-sm font-medium text-gray-700 mb-2">
              Instagram Competitor #1
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="instagram_competitor_1"
                value={responses.instagram_competitor_1 || ''}
                onChange={(e) => {
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  onResponseChange('instagram_competitor_1', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly}
              />
            </div>
          </div>

          {/* Instagram Competitor #2 */}
          <div>
            <label htmlFor="instagram_competitor_2" className="block text-sm font-medium text-gray-700 mb-2">
              Instagram Competitor #2
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="instagram_competitor_2"
                value={responses.instagram_competitor_2 || ''}
                onChange={(e) => {
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  onResponseChange('instagram_competitor_2', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly}
              />
            </div>
          </div>

          {/* Instagram Competitor #3 */}
          <div className="relative">
            <label htmlFor="instagram_competitor_3" className="block text-sm font-medium text-gray-700 mb-2">
              Instagram Competitor #3
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="instagram_competitor_3"
                value={responses.instagram_competitor_3 || ''}
                onChange={(e) => {
                  if (!isStarterPlan) {
                    let value = e.target.value;
                    if (value.startsWith('@')) {
                      value = value.substring(1);
                    }
                    onResponseChange('instagram_competitor_3', value);
                  }
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly || isStarterPlan ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without @)"
                readOnly={readOnly || isStarterPlan}
                disabled={isStarterPlan}
              />
              
              {/* Lock Overlay for Starter Plan */}
              {isStarterPlan && (
                <div className="absolute inset-0 bg-gray-100/80 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Lock className="h-4 w-4" />
                    <span className="text-xs font-medium">Pro Plan Required</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Upgrade message for Starter Plan */}
            {isStarterPlan && (
              <p className="text-xs text-content-purple mt-1 flex items-center">
                <ArrowUp className="h-3 w-3 mr-1" />
                Upgrade to Pro to add more competitors
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}