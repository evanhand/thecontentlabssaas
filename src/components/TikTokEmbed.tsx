import { useEffect } from 'react';

interface TikTokEmbedProps {
  url: string;
  width?: number;
  height?: number;
}

export function TikTokEmbed({ url, width = 325, height = 575 }: TikTokEmbedProps) {
  // load their embed script once
  useEffect(() => {
    if (document.querySelector('#tiktok-embed')) return;
    const s = document.createElement('script');
    s.id = 'tiktok-embed';
    s.src = 'https://www.tiktok.com/embed.js';
    s.async = true;
    document.body.appendChild(s);
  }, []);

  const id = url.split('/').filter(Boolean).pop(); // last part of URL

  return (
    <div className="relative">
      {/* skeleton */}
      <div className="absolute inset-0 animate-pulse bg-gray-800 rounded-xl" />
      <blockquote
        className="tiktok-embed rounded-xl overflow-hidden shadow-md relative z-10"
        style={{ width, height }}
        data-video-id={id}
        cite={url}
      />
    </div>
  );
}