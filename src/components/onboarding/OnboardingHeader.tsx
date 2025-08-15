import React from 'react';
import { ClipboardList } from 'lucide-react';

interface OnboardingHeaderProps {
  clientName?: string;
}

export function OnboardingHeader({ clientName }: OnboardingHeaderProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-blue/10 rounded-lg">
            <ClipboardList className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Onboarding Questions
              {clientName && (
                <span className="text-lg font-normal text-content-blue ml-2">
                  - {clientName}'s Responses
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-600">Help us understand your content needs better</p>
          </div>
        </div>
      </div>
    </div>
  );
}