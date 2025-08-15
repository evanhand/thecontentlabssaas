import React, { useState } from 'react';
import { Film, TrendingUp, Instagram } from 'lucide-react';

interface ThumbnailImageProps {
  src?: string | null;
  alt?: string;
  platform?: string;
  className?: string;
}

const ThumbnailImage: React.FC<ThumbnailImageProps> = ({ 
  src, 
  alt = "Video thumbnail", 
  platform = "default",
  className = ""
}) => {
  const [hasError, setHasError] = useState(false);

  // If there's no source or there was an error loading the image, show a placeholder
  if (!src || hasError) {
    return (
      <div className={`w-full h-full relative bg-gray-900 flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800"></div>
        <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center">
          {platform === 'tiktok' ? (
            <TrendingUp className="h-10 w-10 text-gray-600 mb-2" />
          ) : platform === 'instagram' ? (
            <Instagram className="h-10 w-10 text-gray-600 mb-2" />
          ) : (
            <Film className="h-10 w-10 text-gray-600 mb-2" />
          )}
          <p className="text-sm text-gray-500">{alt}</p>
        </div>
      </div>
    );
  }

  // Otherwise, try to load the image
  return (
    <div className={`w-full h-full bg-gray-900 flex items-center justify-center ${className}`}>
      <img 
        src={src} 
        alt={alt} 
        className="h-full max-h-full w-auto object-contain"
        onError={() => setHasError(true)}
      />
    </div>
  );
};

export default ThumbnailImage;