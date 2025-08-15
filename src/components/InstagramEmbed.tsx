import { useEffect, useState } from 'react';

interface InstagramEmbedProps {
  url: string;
  maxWidth?: number;
}

export function InstagramEmbed({ url, maxWidth = 400 }: InstagramEmbedProps) {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function getEmbed() {
      try {
        setLoading(true);
        setError(null);
        
        // Your FB App token. Keep it server-side if you need privacy.
        const token = import.meta.env.VITE_IG_OEMBED_TOKEN;
        
        if (!token) {
          console.warn('VITE_IG_OEMBED_TOKEN not found. Instagram embeds will not work.');
          setError('Instagram embed token not configured');
          setLoading(false);
          return;
        }
        
        const res = await fetch(
          `https://graph.facebook.com/v20.0/instagram_oembed` +
          `?url=${encodeURIComponent(url)}&access_token=${token}&omitscript=true`
        );
        
        if (!res.ok) {
          throw new Error(`Failed to fetch Instagram embed: ${res.status}`);
        }
        
        const data = await res.json();
        setHtml(data.html);
      } catch (err) {
        console.error('Error fetching Instagram embed:', err);
        setError(err instanceof Error ? err.message : 'Failed to load Instagram embed');
      } finally {
        setLoading(false);
      }
    }
    
    getEmbed();
  }, [url]);

  // process after html injection
  useEffect(() => {
    if (html && (window as any).instgrm?.Embeds) {
      (window as any).instgrm.Embeds.process();
    }
  }, [html]);

  if (loading) {
    return (
      <div 
        className="rounded-xl overflow-hidden shadow-md bg-gray-100 animate-pulse flex items-center justify-center"
        style={{ maxWidth, height: 400 }}
      >
        <div className="text-gray-500">Loading Instagram post...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="rounded-xl overflow-hidden shadow-md bg-gray-100 border border-gray-300 flex items-center justify-center p-4"
        style={{ maxWidth, height: 400 }}
      >
        <div className="text-center">
          <div className="text-gray-500 mb-2">Failed to load Instagram embed</div>
          <div className="text-sm text-gray-400">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden shadow-md"
      style={{ maxWidth }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}