import React from 'react';
import { Upload } from 'lucide-react';

interface FootageUploadButtonProps {
  uploadLink?: string | null;
  enabled?: boolean;
}

export function FootageUploadButton({ uploadLink, enabled }: FootageUploadButtonProps) {
  if (!enabled) return null;

  return (
    <a
      href={uploadLink}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center px-3 md:px-4 py-1.5 md:py-2 bg-content-navy hover:bg-content-navy/90 text-white rounded-lg cursor-pointer transition-colors whitespace-nowrap text-xs md:text-sm"
    >
      <Upload className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
      <span className="text-xs md:text-sm font-medium">Upload Footage</span>
    </a>
  );
}