import React from 'react';
import { Palette, Search, Grid, List, ExternalLink, Info, Copy, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

interface StyleItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  tags: string[];
  tiktokUrl?: string;
}

const SAMPLE_STYLES: StyleItem[] = [
  {
    id: '1',
    title: 'Talking Head',
    description: 'You talking straight to camera. Super simple, super effective. Best when you\'ve got something strong to say and want it to feel personal.',
    imageUrl: 'https://i.imgur.com/jusey1L.png',
    category: 'Video Format',
    tags: ['talking head', 'direct-to-camera', 'personal', 'vlog'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7332913550710820142'
  },
  {
    id: '2',
    title: 'Talking Head + Imagery',
    description: 'You speak to camera, but we add photos, tweets, or videos to back you up. Keeps it visually interesting and adds proof to your points.',
    imageUrl: 'https://i.imgur.com/x6lrzwX.png',
    category: 'Video Format',
    tags: ['talking head', 'b-roll', 'cutaways', 'visual aids'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7359593552101346602'
  },
  {
    id: '3',
    title: 'Green Screen',
    description: 'Your face over a photo, video, tweet, article, or stat. Great for reacting to something trending or explaining a visual. Just don\'t block the good stuff on screen.',
    imageUrl: 'https://i.imgur.com/Jkh2uGE.png',
    category: 'Video Format',
    tags: ['green screen', 'chroma key', 'visual effects', 'backgrounds'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7326180688540028203'
  },
  {
    id: '4',
    title: 'Split Screen',
    description: 'Your face on oneend, viral video or visuals on the other. Best for reactions, explainers, comparisons, or anything honestly. One of the BEST formats.',
    imageUrl: 'https://i.imgur.com/xHeEF6U.png',
    category: 'Video Format',
    tags: ['split screen', 'comparison', 'multiple views', 'side-by-side'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7485384333226790186'
  },
  {
    id: '5',
    title: 'Highly Edited',
    description: 'Fast-paced content with frequent cuts, transitions, and effects to maintain high energy and viewer attention.',
    imageUrl: 'https://i.imgur.com/wwDdRR7.png',
    category: 'Editing Style',
    tags: ['fast cuts', 'transitions', 'effects', 'high energy'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7467213034788883754'
  },
  {
    id: '6',
    title: 'Voiceover',
    description: 'You narrate while we show clips, photos, or B-roll. It\'s like storytelling without having to be on camera. Chill to record and always smooth.',
    imageUrl: 'https://i.imgur.com/lqWuG7K.png',
    category: 'Audio Format',
    tags: ['voiceover', 'narration', 'off-camera', 'documentary'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7448279701090569518'
  },
  {
    id: '7',
    title: 'FaceTime-Style',
    description: 'Looks like you are just chatting with a friend. Raw, casual, and low-effort — but weirdly effective when done right.',
    imageUrl: 'https://i.imgur.com/wNz5ICn.png',
    category: 'Video Format',
    tags: ['video call', 'interview', 'conversation', 'remote'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7450957658011553055'
  },
  {
    id: '8',
    title: 'Carousel/Slide Video',
    description: 'Series of images or text slides, often used for educational content or listicles.',
    imageUrl: 'https://i.imgur.com/JdAbA4f.png',
    category: 'Presentation',
    tags: ['carousel', 'slides', 'listicle', 'educational'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/photo/7484654723686042923'
  },
  {
    id: '9',
    title: 'Skits / Roleplay',
    description: 'You act out both sides of a conversation or dramatize a relatable scenario. Fun, creative, and high-share potential when done right.',
    imageUrl: 'https://i.imgur.com/02AQ3uu.png',
    category: 'Performance',
    tags: ['skit', 'roleplay', 'acting', 'storytelling'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7475767939271216430'
  },
  {
    id: '10',
    title: 'Whiteboard / Notepad',
    description: 'You draw or write while teaching. Old school meets high-trust — makes complex stuff feel super digestible.',
    imageUrl: 'https://i.imgur.com/mUj62oH.png',
    category: 'Educational',
    tags: ['whiteboard', 'notepad', 'drawing', 'tutorial'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7421174986380971294?q=evhandd%20analytics&t=1743520134874'
  },
  {
    id: '11',
    title: 'Text-Only + Music',
    description: 'Just bold text and music. Great for fast value drops or attention-grabbing scroll-stoppers.',
    imageUrl: 'https://i.imgur.com/rW5dFMq.png',
    category: 'Text-Based',
    tags: ['text-only', 'typography', 'music', 'simple'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7487234638025477418'
  },
  {
    id: '12',
    title: 'Reaction Videos',
    description: 'You reacting to trending content, news, or viral videos with authentic responses and commentary. Great for building connection and showing personality.',
    imageUrl: 'https://i.imgur.com/amzBHSK.png',
    category: 'Video Format',
    tags: ['reaction', 'commentary', 'trending', 'authentic'],
    tiktokUrl: 'https://www.tiktok.com/@evhandd/video/7362933156820880683'
  }
];

const CATEGORIES = ['All', 'Video Format', 'Editing Style', 'Audio Format', 'Presentation', 'Performance', 'Educational', 'Text-Based', 'Reaction'];

// Export the styles data so it can be used in the detail page

function StyleBank() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const filteredStyles = React.useMemo(() => {
    return SAMPLE_STYLES.filter(style => {
      const matchesSearch = 
        style.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        style.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        style.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'All' || style.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const handleCopyDescription = (id: string, description: string) => {
    navigator.clipboard.writeText(description);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-blue/10 rounded-lg">
            <Palette className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Style Bank</h1>
            <p className="text-sm text-gray-600">Browse and reference visual styles for your content</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search styles, tags, or descriptions..."
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-content-blue"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-white text-content-navy shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-white text-content-navy shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Style Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredStyles.map((style) => {
            return (
              <div 
                key={style.id} 
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 overflow-hidden group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={style.imageUrl} 
                    alt={style.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-content-navy/80 text-white">
                      {style.category}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-1">{style.title}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{style.description}</p>
                  <div className="mt-3 flex space-x-2">
                    <a
                      href={style.tiktokUrl || style.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center flex-1 px-4 py-2 text-sm font-medium text-white bg-content-blue rounded-lg hover:bg-content-blue/90 transition-colors"
                    >
                      See Example
                    </a>
                    <Link
                      to={`/style-bank/${style.id}`}
                      className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-content-blue bg-content-blue/10 rounded-lg hover:bg-content-blue/20 transition-colors"
                    >
                      <Info className="h-4 w-4 mr-1" />
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100/50">
            {filteredStyles.map((style) => (
              <div 
                key={style.id} 
                className="p-6 flex items-start space-x-6 hover:bg-gray-50/80 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="w-32 h-32 flex-shrink-0 rounded-xl overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 border border-gray-100">
                  <img 
                    src={style.imageUrl} 
                    alt={style.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 min-w-0 relative">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-content-navy transition-colors">{style.title}</h3>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-content-navy to-content-navy/80 text-white shadow-sm">
                      {style.category}
                    </span>
                  </div>
                  <p className="text-base text-gray-600 mt-2 leading-relaxed">{style.description}</p>
                  <div className="flex mt-5 space-x-3">
                    <a 
                      href={style.tiktokUrl || style.imageUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 text-sm font-medium text-content-navy border border-content-navy/20 rounded-lg hover:bg-content-navy/5 hover:border-content-navy/30 transition-all duration-200"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Example
                    </a>
                    <Link
                      to={`/style-bank/${style.id}`}
                      className="inline-flex items-center px-4 py-2 text-sm font-medium text-content-blue bg-content-blue/10 rounded-lg hover:bg-content-blue/20 transition-colors"
                    >
                      <Info className="h-4 w-4 mr-2" />
                      Details
                    </Link>
                  </div>
                  <div className="absolute top-0 right-0 w-40 h-40 bg-content-blue/5 rounded-full blur-3xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredStyles.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <Palette className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No styles found</h3>
          <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
        </div>
      )}
    </div>
  );
}

export default StyleBank;

export { SAMPLE_STYLES }