export interface ParsedCaveat {
  title: string;
  content: string;
}

export function parseCaveats(caveatsText: string): ParsedCaveat[] {
  if (!caveatsText || typeof caveatsText !== 'string') {
    return [];
  }

  // Split by common section indicators
  const sections = caveatsText.split(/(?=\d+\.|(?=\*\*)|(?=##)|(?=\n[A-Z][^a-z]*:))/);
  
  const parsedCaveats: ParsedCaveat[] = [];

  for (const section of sections) {
    const trimmedSection = section.trim();
    if (!trimmedSection) continue;

    // Try to extract title and content
    let title = '';
    let content = '';

    // Pattern 1: "1. Title: Content" or "1. Title - Content"
    const numberedMatch = trimmedSection.match(/^(\d+\.\s*)(.+?)[:|-]\s*(.+)$/s);
    if (numberedMatch) {
      title = numberedMatch[2].trim();
      content = numberedMatch[3].trim();
    }
    // Pattern 2: "**Title** Content" or "## Title Content"
    else if (trimmedSection.includes('**') || trimmedSection.startsWith('##')) {
      const boldMatch = trimmedSection.match(/^(?:##\s*|\*\*)?(.+?)(?:\*\*)?[:|-]?\s*(.+)$/s);
      if (boldMatch) {
        title = boldMatch[1].replace(/\*\*/g, '').trim();
        content = boldMatch[2].replace(/\*\*/g, '').trim();
      }
    }
    // Pattern 3: "TITLE: Content" (all caps title)
    else if (trimmedSection.match(/^[A-Z\s]+:/)) {
      const capsMatch = trimmedSection.match(/^([A-Z\s]+):\s*(.+)$/s);
      if (capsMatch) {
        title = capsMatch[1].trim();
        content = capsMatch[2].trim();
      }
    }
    // Pattern 4: First line as title, rest as content
    else {
      const lines = trimmedSection.split('\n');
      if (lines.length > 1) {
        title = lines[0].replace(/^[\d\.\-\*\s]+/, '').trim();
        content = lines.slice(1).join('\n').trim();
      } else {
        // Single line - use first few words as title
        const words = trimmedSection.split(' ');
        if (words.length > 5) {
          title = words.slice(0, 3).join(' ') + '...';
          content = trimmedSection;
        } else {
          title = 'Note';
          content = trimmedSection;
        }
      }
    }

    if (title && content) {
      parsedCaveats.push({ title, content });
    }
  }

  return parsedCaveats;
}