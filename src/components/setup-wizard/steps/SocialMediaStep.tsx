import React, { useState, useEffect } from 'react';
import { TrendingUp, Instagram, Check, AlertTriangle } from 'lucide-react';
import { SETUP_WIZARD_STEPS } from '../../../constants/setupWizardQuestions';

// Regular expressions for validation
const URL_PATTERN = /^https?:\/\/|www\.|\.com|tiktok|instagram/i;

interface SocialMediaStepProps {
  formData: Record<string, any>;
  updateFormData: (key: string, value: any) => void;
}

export function SocialMediaStep({ formData, updateFormData }: SocialMediaStepProps) {
  // Initialize with undefined to ensure no option is pre-selected
  const [noContent, setNoContent] = useState<boolean | undefined>(formData.no_content_yet);
  const [preferredPlatform, setPreferredPlatform] = useState(formData.preferred_platform || 'tiktok');
  const [tiktokError, setTiktokError] = useState<string | null>(null);
  const [instagramError, setInstagramError] = useState<string | null>(null);

  // Ensure preferred_platform is always set in formData
  React.useEffect(() => {
    // If preferred_platform is not set in formData, set it to the current state value
    if (formData.preferred_platform !== preferredPlatform) {
      updateFormData('preferred_platform', preferredPlatform);
    }
  }, [preferredPlatform, formData.preferred_platform, updateFormData]);

  // Validate username format
  const validateUsername = (username: string, platform: 'tiktok' | 'instagram'): string | null => {
    if (!username) return null; // Empty is valid (though we check elsewhere if both are empty)
    
    // Check for URL patterns or platform names in the username
    if (URL_PATTERN.test(username)) {
      return `Please enter only your ${platform} username, not the full URL`;
    }
    
    // Check for @ symbol (should be removed already, but just in case)
    if (username.includes('@')) {
      return `Please remove the @ symbol from your username`;
    }
    
    // Check for spaces
    if (username.includes(' ')) {
      return `Username cannot contain spaces`;
    }
    
    return null;
  };

  // Initial validation on component mount or when usernames change
  useEffect(() => {
    if (formData.tiktok_username) {
      const error = validateUsername(formData.tiktok_username, 'tiktok');
      setTiktokError(error);
      updateFormData('tiktok_username_valid', !error);
    } else {
      updateFormData('tiktok_username_valid', true); // Empty is valid
    }
    
    if (formData.instagram_username) {
      const error = validateUsername(formData.instagram_username, 'instagram');
      setInstagramError(error);
      updateFormData('instagram_username_valid', !error);
    } else {
      updateFormData('instagram_username_valid', true); // Empty is valid
    }
  }, [formData.tiktok_username, formData.instagram_username, updateFormData]);

  const handleTiktokChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove @ symbol if user adds it at the beginning
    let value = e.target.value;
    
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    
    // If user is entering a username, automatically set noContent to false
    if (value && noContent !== false) {
      setNoContent(false);
      updateFormData('no_content_yet', false);
    }

    updateFormData('tiktok_username', value);
    
    // Validate the username
    const error = validateUsername(value, 'tiktok');
    setTiktokError(error);
    updateFormData('tiktok_username_valid', !error);
  };

  const handleInstagramChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove @ symbol if user adds it at the beginning
    let value = e.target.value;
    
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    
    // If user is entering a username, automatically set noContent to false
    if (value && noContent !== false) {
      setNoContent(false);
      updateFormData('no_content_yet', false);
    }

    updateFormData('instagram_username', value);
    
    // Validate the username
    const error = validateUsername(value, 'instagram');
    setInstagramError(error);
    updateFormData('instagram_username_valid', !error);
  };

  const handleNoContentChange = (value: boolean) => {
    setNoContent(value);
    updateFormData('no_content_yet', value);
    
    // Clear usernames if no content is selected
    if (value) {
      updateFormData('tiktok_username', '');
      updateFormData('tiktok_username_valid', true);
      updateFormData('instagram_username', '');
      updateFormData('instagram_username_valid', true);
      setTiktokError(null);
      setInstagramError(null);
    }
  };

  const handlePreferredPlatformChange = (platform: string) => {
    setPreferredPlatform(platform);
    updateFormData('preferred_platform', platform);
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Do you have content to analyze?</h3>
        <div className="mb-6 p-4 bg-yellow-100 border border-yellow-400 rounded-lg">
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <p className="text-yellow-800 font-medium">Note:</p>
              <p className="text-yellow-800 text-sm mt-1">
                If you only post slideshows or static images, click "No, I don't have content yet" as our analysis focuses on video content.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={() => handleNoContentChange(false)} 
            className={`flex items-center px-6 py-4 rounded-lg border ${
              noContent === false 
                ? 'bg-content-blue/10 border-content-blue text-content-blue shadow-md' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            } transition-all duration-200`}
          >
            <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${
              noContent === false ? 'border-content-blue bg-content-blue text-white' : 'border-gray-400'
            }`}>
              {noContent === false && <Check className="h-3 w-3" />}
            </div>
            <span>Yes, I have content to analyze</span>
          </button>
          
          <button
            type="button"
            onClick={() => handleNoContentChange(true)}
            className={`flex items-center px-6 py-4 rounded-lg border ${
              noContent === true 
                ? 'bg-content-blue/10 border-content-blue text-content-blue shadow-md' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            } transition-all duration-200`}
          >
            <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${
              noContent === true ? 'border-content-blue bg-content-blue text-white' : 'border-gray-400'
            }`}>
              {noContent === true && <Check className="h-3 w-3" />}
            </div>
            <span>No, I don't have content yet</span>
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {noContent === undefined ? 
            'Select Your Preferred Platform' : 
            'Preferred Platform'
          }
        </h3>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={() => handlePreferredPlatformChange('tiktok')}
            className={`flex items-center px-6 py-4 rounded-lg border ${
              preferredPlatform === 'tiktok' 
                ? 'bg-[#ff0050]/10 border-[#ff0050] text-[#ff0050] shadow-md' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            } transition-all duration-200`}
          >
            <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${
              preferredPlatform === 'tiktok' ? 'border-[#ff0050] bg-[#ff0050] text-white' : 'border-gray-400'
            }`}>
              {preferredPlatform === 'tiktok' && <Check className="h-3 w-3" />}
            </div>
            <TrendingUp className="h-4 w-4 mr-2" />
            <span>TikTok</span>
          </button>
          
          <button
            type="button"
            onClick={() => handlePreferredPlatformChange('instagram')}
            className={`flex items-center px-6 py-4 rounded-lg border ${
              preferredPlatform === 'instagram' 
                ? 'bg-[#E1306C]/10 border-[#E1306C] text-[#E1306C] shadow-md' 
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            } transition-all duration-200`}
          >
            <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${
              preferredPlatform === 'instagram' ? 'border-[#E1306C] bg-[#E1306C] text-white' : 'border-gray-400'
            }`}>
              {preferredPlatform === 'instagram' && <Check className="h-3 w-3" />}
            </div>
            <Instagram className="h-4 w-4 mr-2" />
            <span>Instagram</span>
          </button>
        </div>
      </div>

      {noContent === false && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center mb-4">
              <TrendingUp className="h-5 w-5 text-[#ff0050] mr-2" />
              <label htmlFor="tiktok_username" className="block text-lg font-medium text-gray-900">
                TikTok Username
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="tiktok_username"
                value={formData.tiktok_username || ''}
                onChange={handleTiktokChange}
                className={`block w-full pl-10 pr-4 py-4 border ${tiktokError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-[#ff0050] focus:border-[#ff0050]'} text-gray-900 rounded-lg`}
                placeholder="username (without the @)"
              />
              {tiktokError && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>
              )}
            </div>
            {tiktokError ? (
              <p className="mt-1 text-xs text-red-600">
                {tiktokError}
              </p>
            ) : (
              <p className="mt-3 text-xs text-gray-500 flex items-center">
                <AlertTriangle className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                Enter your TikTok username without the @ symbol
              </p>
            )}
          </div>
          
          <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center mb-4">
              <Instagram className="h-5 w-5 text-[#E1306C] mr-2" />
              <label htmlFor="instagram_username" className="block text-lg font-medium text-gray-900">
                Instagram Username
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="instagram_username"
                value={formData.instagram_username || ''}
                onChange={handleInstagramChange}
                className={`block w-full pl-10 pr-4 py-4 border ${instagramError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-[#E1306C] focus:border-[#E1306C]'} text-gray-900 rounded-lg`}
                placeholder="username (without the @)"
              />
              {instagramError && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>
              )}
            </div>
            {instagramError ? (
              <p className="mt-1 text-xs text-red-600">
                {instagramError}
              </p>
            ) : (
              <p className="mt-3 text-xs text-gray-500 flex items-center">
                <AlertTriangle className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                Enter your Instagram username without the @ symbol
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}