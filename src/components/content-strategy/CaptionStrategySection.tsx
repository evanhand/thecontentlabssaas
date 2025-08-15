import React from 'react';
import { MessageSquare, Hash } from 'lucide-react';

interface CaptionStrategyProps {
  captionStrategy?: {
    caption_strategy?: string;
    caption_recommendation?: string;
    hashtags?: string[] | string;
    hashtag_recommendations?: string[] | string;
  };
}

interface HashtagCategory {
  title: string;
  hashtags: string[];
  description?: string;
}

export const CaptionStrategySection: React.FC<CaptionStrategyProps> = ({ captionStrategy }) => {
  // Get the caption text from either caption_recommendation or caption_strategy
  const captionText = captionStrategy?.caption_recommendation || captionStrategy?.caption_strategy || '';
  
  // Parse the caption strategy text to extract sections if it's the old format
  const parseCaptionStrategy = (text: string) => {
    // Extract the introduction (text before the first asterisk section)
    const introMatch = text.match(/^(.*?)(?=\*\*|$)/s);
    const introduction = introMatch ? introMatch[0].trim() : '';

    // Extract all sections with titles (e.g., "**Strong Hook/Question:**")
    const sectionRegex = /\*\*([^*]+)\*\*\s*:?\s*([^*]+?)(?=\*\*|$)/gs;
    const sections: { title: string; content: string }[] = [];
    
    let match;
    while ((match = sectionRegex.exec(text)) !== null) {
      const title = match[1].trim();
      const content = match[2].trim();
      
      // Only add sections with actual content
      if (content) {
        sections.push({ title, content });
      }
    }

    return { introduction, sections };
  };

  // If we have the old format, parse it
  const { introduction, sections } = captionText.includes('**') ? 
    parseCaptionStrategy(captionText) : 
    { introduction: captionText, sections: [] };

  // Function to extract hashtags from a string
  const extractHashtagsFromString = (text: string): string[] => {
    if (!text) return [];
    
    const hashtagRegex = /#([a-zA-Z0-9_]+)/g;
    const matches = [];
    let match;
    
    while ((match = hashtagRegex.exec(text)) !== null) {
      matches.push(match[1]); // Remove the # prefix
    }
    
    return matches;
  };

  // Function to parse hashtag recommendations into categories
  const parseHashtagRecommendations = (text: string | string[] | undefined): HashtagCategory[] => {
    if (!text) return [];
    
    // If it's already an array, convert it to a simple category
    if (Array.isArray(text)) {
      return [{
        title: 'Recommended Hashtags',
        hashtags: text
      }];
    }
    
    // If it's a string, try to parse it into categories
    if (typeof text === 'string') {
      // Check if it's a descriptive paragraph (like the '3x3' strategy)
      // If it contains hashtags but doesn't match our structured formats, treat it as a description
      if (text.includes('#') && 
          !text.includes('**Broad:**') && 
          !text.includes('1. **') && 
          !text.match(/\s*-\s*\*\*/) &&
          !text.trim().startsWith('[') && 
          !text.trim().startsWith('{')) {
        return [{
          title: 'Hashtag Strategy',
          hashtags: [],
          description: text
        }];
      }
      
      // First, check if it's the new tiered format with numbered categories
      if (text.includes('1. **') || text.includes('2. **') || text.includes('3. **')) {
        const categories: HashtagCategory[] = [];
        
        // Extract any introduction text before the first numbered category
        const introMatch = text.match(/^(.*?)(?=\d+\.\s*\*\*|$)/s);
        const introText = introMatch && introMatch[1] ? introMatch[1].trim() : '';
        
        if (introText) {
          const introHashtags = extractHashtagsFromString(introText);
          if (introText.length > 0) {
            categories.push({
              title: 'Introduction',
              hashtags: introHashtags,
              description: introHashtags.length === 0 ? introText : undefined
            });
          }
        }
        
        // Match numbered categories with their content
        const categoryRegex = /(?:^|\n)(\d+)\.\s*\*\*([^*]+)\*\*\s*:?\s*(.*?)(?=(?:\n\d+\.\s*\*\*)|$)/gs;
        
        let match;
        while ((match = categoryRegex.exec(text)) !== null) {
          const categoryNum = match[1];
          const categoryTitle = match[2].trim();
          const content = match[3].trim();
          
          // Extract hashtags from the content
          const hashtags = extractHashtagsFromString(content);
          
          // If no hashtags found, use the content as description
          if (hashtags.length === 0) {
            categories.push({
              title: categoryTitle,
              hashtags: [],
              description: content
            });
          } else {
            categories.push({
              title: categoryTitle,
              hashtags
            });
          }
        }
        
        // If we found categories, return them
        if (categories.length > 0) {
          return categories;
        }
      }
      
      const categories: HashtagCategory[] = [];
      
      // Check if there's an introduction before any category headers
      const introText = text.split(/\s*-\s*\*\*/)[0].trim();
      if (introText && !introText.includes('**') && introText.length > 0) {
        const introHashtags = extractHashtagsFromString(introText);
        if (introHashtags.length > 0 || introText.trim()) {
          categories.push({
            title: 'General Strategy',
            hashtags: introHashtags,
            description: introHashtags.length === 0 ? introText : undefined
          });
        }
      }
      
      // Split the text by category headers
      // This regex looks for patterns like "- **Category Name**:" or "**Category Name**:"
      const categoryHeaderRegex = /(?:^|\n)-?\s*\*\*([^*]+)\*\*:?/g;
      
      // Find all category headers and their positions
      const categoryMatches = [];
      let match;
      while ((match = categoryHeaderRegex.exec(text)) !== null) {
        categoryMatches.push({
          title: match[1].trim(),
          startIndex: match.index,
          headerLength: match[0].length
        });
      }
      
      // Process each category
      for (let i = 0; i < categoryMatches.length; i++) {
        const category = categoryMatches[i];
        const nextCategory = categoryMatches[i + 1];
        
        // Extract content between this category header and the next (or end of string)
        const contentStartIndex = category.startIndex + category.headerLength;
        const contentEndIndex = nextCategory ? nextCategory.startIndex : text.length;
        const content = text.substring(contentStartIndex, contentEndIndex).trim();
        
        // Extract hashtags from the content
        const hashtags = extractHashtagsFromString(content);
        
        if (hashtags.length > 0) {
          categories.push({
            title: category.title,
            hashtags
          });
        } else if (content) {
          // If no hashtags found, add as a description
          categories.push({
            title: category.title,
            hashtags: [],
            description: content
          });
        }
      }
      
      // If no categories were found with the regex, treat the entire text as a description
      if (categories.length === 0) {
        // Check if it's a simple list of hashtags
        const hashtags = extractHashtagsFromString(text);
        if (hashtags.length > 0 && hashtags.length === text.split(/\s+/).filter(word => word.startsWith('#')).length) {
          return [{
            title: 'Recommended Hashtags',
            hashtags
          }];
        }
        
        // If not just a list of hashtags, return the text as a description
        return [{
          title: 'Hashtag Strategy',
          hashtags: [],
          description: text
        }];
      }
      
      return categories;
    }
    
    return [];
  };

  // Process hashtag recommendations
  let hashtagCategories: HashtagCategory[] = [];
  
  const hashtagText = captionStrategy?.hashtag_recommendations || captionStrategy?.hashtags;
  
  if (typeof hashtagText === 'string') {
    // If it's already an array, return it
    if (Array.isArray(hashtagText)) {
      return hashtagText;
    }
    
    // Try to identify the specific format with categories like "- **Broad:**"
    if (hashtagText.includes('**Broad:**') || hashtagText.includes('**Niche/Problem-Focused:**')) {
      const categories: HashtagCategory[] = [];
      
      // Define the category patterns to look for
      const categoryPatterns = [
        { name: 'Broad', regex: /\*\*Broad:\*\*\s*(.*?)(?=-\s*\*\*|$)/s },
        { name: 'Niche/Problem-Focused', regex: /\*\*Niche\/Problem-Focused:\*\*\s*(.*?)(?=-\s*\*\*|$)/s },
        { name: 'Brand Specific', regex: /\*\*Brand Specific:\*\*\s*(.*?)(?=-\s*\*\*|$)/s },
        { name: 'Trend-Relevant', regex: /\*\*Trend-Relevant[^:]*:\*\*\s*(.*?)(?=$)/s }
      ];
      
      // Extract each category's content
      categoryPatterns.forEach(pattern => {
        const match = hashtagText.match(pattern.regex);
        if (match && match[1]) {
          const content = match[1].trim();
          const hashtags = extractHashtagsFromString(content);
          
          // If we found hashtags, add them as a category
          if (hashtags.length > 0) {
            categories.push({
              title: pattern.name,
              hashtags
            });
          } else if (content) {
            // If no hashtags but there's content, add as description
            categories.push({
              title: pattern.name,
              hashtags: [],
              description: content
            });
          }
        }
      });
      
      // If we found categories, use them
      if (categories.length > 0) {
        hashtagCategories = categories;
        
        // Check for any introductory text before the first category
        const introMatch = hashtagText.match(/^(.*?)(?=-\s*\*\*)/s);
        if (introMatch && introMatch[1].trim()) {
          const introText = introMatch[1].trim();
          hashtagCategories.unshift({
            title: 'Introduction',
            hashtags: [],
            description: introText
          });
        }
      }
    } else if (hashtagText.includes('1. **') || hashtagText.includes('2. **')) {
      // This is the new tiered format with numbered categories
      hashtagCategories = parseHashtagRecommendations(hashtagText);
    } else {
      // This is a more robust approach to parse the complex format
      const categoryRegex = /-\s*\*\*([^*]+)\*\*:([^-]*?)(?=(?:-\s*\*\*)|$)/gs;
      const matches = Array.from(hashtagText.matchAll(categoryRegex));
      
      if (matches.length > 0) {
        hashtagCategories = matches.map(match => {
          const title = match[1].trim();
          const content = match[2].trim();
          const hashtags = extractHashtagsFromString(content);
          
          return {
            title,
            hashtags,
            description: hashtags.length === 0 ? content : undefined
          };
        });
      } else {
        // If the regex didn't match, treat the entire text as a description
        hashtagCategories = [{
          title: 'Hashtag Strategy',
          hashtags: [],
          description: hashtagText
        }];
      }
    }
  } else if (Array.isArray(hashtagText)) {
    hashtagCategories = [{
      title: 'Recommended Hashtags',
      hashtags: hashtagText
    }];
  }

  // Always render the section container
  const hasContent = introduction || sections.length > 0 || hashtagCategories.length > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <h2 className="text-lg sm:text-xl font-semibold text-gray-900 flex items-center">
        <MessageSquare className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
        Caption & Hashtag Strategy
      </h2>

      {!hasContent ? (
        <div className="mt-3 sm:mt-4 bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 text-center">
          <p className="text-sm sm:text-base text-gray-500">No caption or hashtag strategy available</p>
        </div>
      ) : (
        <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
          {introduction && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
              <h3 className="text-base sm:text-lg font-medium text-content-blue mb-2">Caption Strategy</h3>
              <p className="text-sm sm:text-base text-gray-700">{introduction}</p>
            </div>
          )}

          {sections.map((section, index) => (
            <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
              <h3 className="text-base sm:text-lg font-medium text-content-blue mb-2">{section.title}</h3>
              <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line">{section.content}</p>
            </div>
          ))}

          {hashtagCategories.length > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
              <h3 className="text-base sm:text-lg font-medium text-content-blue mb-3 sm:mb-4 flex items-center">
                <Hash className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Hashtag Strategy
              </h3>
              
              <div className="space-y-4 sm:space-y-6">
                {hashtagCategories.map((category, index) => (
                  <div key={index} className="space-y-2 sm:space-y-3">
                    <h4 className="text-sm sm:text-base font-medium text-gray-800 border-b border-gray-200 pb-1 sm:pb-2">
                      {category.title}
                    </h4>
                    
                    {category.description && category.hashtags.length === 0 ? (
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line">{category.description}</p>
                    ) : category.hashtags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2 sm:mt-3">
                        {category.hashtags.map((hashtag, idx) => (
                          <span 
                            key={idx} 
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-content-blue/10 text-content-blue rounded-full text-xs sm:text-sm"
                          >
                            #{hashtag}
                          </span>
                        ))}
                      </div>
                    ) : category.description ? (
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line">{category.description}</p>
                    ) : null}
                    
                    {/* Show both description and hashtags if both exist */}
                    {category.description && category.hashtags.length > 0 && (
                      <>
                        <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line mb-2 sm:mb-3">{category.description}</p>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {category.hashtags.map((hashtag, idx) => (
                            <span 
                              key={idx} 
                              className="px-2 sm:px-3 py-1 sm:py-1.5 bg-content-blue/10 text-content-blue rounded-full text-xs sm:text-sm"
                            >
                              #{hashtag}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};