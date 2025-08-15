import React from 'react';
import { Lightbulb } from 'lucide-react';

interface NicheStepProps {
  formData: Record<string, any>;
  updateFormData: (key: string, value: any) => void;
}

export function NicheStep({ formData, updateFormData }: NicheStepProps) {
  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center mb-4">
        <Lightbulb className="h-5 w-5 text-content-orange mr-3" />
        <label htmlFor="niche_description" className="block text-lg font-medium text-gray-900">
          What is your niche? Please use 1-2 sentences
        </label>
      </div>
      <textarea
        id="niche_description"
        value={formData.niche_description || ''}
        onChange={(e) => updateFormData('niche_description', e.target.value)}
        rows={5}
        className="block w-full p-4 rounded-lg border-gray-300 shadow-sm focus:ring-content-blue focus:border-content-blue text-gray-900 transition-colors"
        placeholder="e.g., I help small business owners create effective social media strategies that drive engagement and sales."
      />
      <p className="mt-3 text-sm text-gray-500 flex items-center">
        <Lightbulb className="h-3.5 w-3.5 mr-1.5 text-content-orange/70" />
        Be specific about your area of expertise and who you serve
      </p>
    </div>
  );
}