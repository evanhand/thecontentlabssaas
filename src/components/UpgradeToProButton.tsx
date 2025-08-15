import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Star, Zap } from 'lucide-react';

interface UpgradeToProButtonProps {
  variant?: 'default' | 'compact' | 'banner' | 'inline';
  className?: string;
  message?: string;
  feature?: string;
}

export function UpgradeToProButton({ 
  variant = 'default', 
  className = '', 
  message,
  feature 
}: UpgradeToProButtonProps) {
  const defaultMessage = feature 
    ? `Upgrade to Pro for ${feature}` 
    : 'Upgrade to Pro Plan';

  if (variant === 'compact') {
    return (
      <Link
        to="/dashboard/pricing"
        className={`inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-content-purple to-content-navy text-white text-xs font-medium rounded-lg hover:opacity-90 transition-all duration-200 shadow-sm hover:shadow-md ${className}`}
      >
        <ArrowUp className="h-3 w-3 mr-1" />
        Upgrade
      </Link>
    );
  }

  if (variant === 'banner') {
    return (
      <div className={`bg-gradient-to-r from-content-purple/10 to-content-navy/10 border border-content-purple/20 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-content-purple/20 rounded-lg mr-3">
              <Star className="h-5 w-5 text-content-purple" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-content-purple">
                {message || defaultMessage}
              </h3>
              <p className="text-sm text-content-purple/80">
                Get unlimited access and advanced features
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/pricing"
            className="inline-flex items-center px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors shadow-sm hover:shadow-md"
          >
            <ArrowUp className="h-4 w-4 mr-2" />
            Upgrade Now
          </Link>
        </div>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <Link
        to="/dashboard/pricing"
        className={`inline-flex items-center text-content-purple hover:text-content-purple/80 font-medium text-sm ${className}`}
      >
        {message || defaultMessage}
        <ArrowUp className="h-4 w-4 ml-1" />
      </Link>
    );
  }

  // Default variant
  return (
    <Link
      to="/dashboard/pricing"
      className={`inline-flex items-center px-6 py-3 bg-gradient-to-r from-content-purple to-content-navy text-white font-medium rounded-lg hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${className}`}
    >
      <Zap className="h-5 w-5 mr-2" />
      {message || defaultMessage}
    </Link>
  );
}