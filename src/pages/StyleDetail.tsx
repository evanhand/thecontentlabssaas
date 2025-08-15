import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Palette, 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Target, 
  ExternalLink, 
  Tag,
  ThumbsUp,
  ThumbsDown,
  AlertCircle
} from 'lucide-react';

// Import the sample styles data
import { SAMPLE_STYLES } from './StyleBank';

function StyleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Find the style with the matching ID
  const style = SAMPLE_STYLES.find(s => s.id === id);
  
  // If style not found, show error and return to style bank
  if (!style) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Style not found</h2>
        <p className="text-gray-600 mb-6">The style you're looking for doesn't exist or has been removed.</p>
        <button 
          onClick={() => navigate('/style-bank')}
          className="px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
        >
          Return to Style Bank
        </button>
      </div>
    );
  }

  // Define pros, cons, and when to use for each style type
const styleDetails = {
  'Talking Head': {
    pros: [
      'Builds trust quickly by putting a face to your brand',
      'Easy to film with minimal setup',
      'Lets you speak directly to the viewer for maximum connection',
      'Ideal for opinions, rants, or raw messaging'
    ],
    cons: [
      'Can get stale without strong delivery or visuals',
      'Requires good lighting and framing to feel polished',
      'Harder to stand out in-feed without editing or motion',
      'Not ideal if you are uncomfortable on camera'
    ],
    whenToUse: [
      'When sharing personal stories or opinions',
      'For direct calls-to-action',
      'When building your personal brand',
      'For quick updates or announcements'
    ]
  },
  'Talking Head + Imagery': {
    pros: [
      'More visually engaging than talking head alone',
      'Supports points with visual evidence',
      'Keeps viewer attention with changing visuals',
      'Allows you to show examples while explaining'
    ],
    cons: [
      'Requires more editing time',
      'Needs good B-roll or supporting visuals',
      'Can be distracting if visuals don\'t match narration',
      'Requires planning visual elements in advance'
    ],
    whenToUse: [
      'When explaining concepts that benefit from visual aids',
      'For tutorials or demonstrations',
      'When referencing other content or examples',
      'For educational content that needs visual support'
    ]
  },
  'Green Screen': {
    pros: [
      'Allows unlimited background possibilities',
      'Creates visual interest with minimal space',
      'Can place you "inside" the content you\'re discussing',
      'Great for reactions to other content'
    ],
    cons: [
      'Requires proper lighting and setup',
      'Can look unprofessional if poorly executed',
      'Needs post-production editing skills',
      'Background can distract from your message'
    ],
    whenToUse: [
      'When reacting to other content (videos, tweets, etc.)',
      'For virtual "travel" or placing yourself in different settings',
      'When physical space is limited but you need visual variety',
      'For creative storytelling with changing backgrounds'
    ]
  },
  'Split Screen': {
    pros: [
      'Perfect for comparisons or reactions',
      'Keeps you visible while showing other content',
      'Creates visual hierarchy and organization',
      'Excellent for tutorials with demonstrations'
    ],
    cons: [
      'Reduces screen real estate for each element',
      'Can be visually busy if not well-designed',
      'Requires more complex editing',
      'May not work well on smaller mobile screens'
    ],
    whenToUse: [
      'When comparing two products, ideas, or approaches',
      'For reaction videos while keeping original content visible',
      'When demonstrating something while explaining it',
      'For before/after reveals or transformations'
    ]
  },
  'Highly Edited': {
    pros: [
      'Maintains high energy and viewer attention',
      'Creates dynamic, engaging content',
      'Hides mistakes and creates polished final product',
      'Allows creative expression through editing style'
    ],
    cons: [
      'Very time-consuming to edit',
      'Requires advanced editing skills',
      'Can feel overwhelming or chaotic if overdone',
      'May not suit all content types or audiences'
    ],
    whenToUse: [
      'For fast-paced, high-energy content',
      'When targeting younger audiences with shorter attention spans',
      'For content that needs to pack a lot of information quickly',
      'When creating a distinctive, recognizable editing style'
    ]
  },
  'Voiceover': {
    pros: [
      'No need to be on camera',
      'Can record audio separately from visuals',
      'Allows focus on high-quality visuals',
      'Great for those uncomfortable on camera'
    ],
    cons: [
      'Lacks personal connection of face-to-camera',
      'Requires strong vocal delivery',
      'Needs compelling visuals to maintain interest',
      'Can feel impersonal without careful execution'
    ],
    whenToUse: [
      'When visuals are more important than seeing you',
      'For educational or informational content',
      'When you have strong B-roll or stock footage',
      'For narrative-style content or storytelling'
    ]
  },
  'FaceTime-Style': {
    pros: [
      'Authentic and relatable format',
      'Minimal production requirements',
      'Creates intimate, conversational feel',
      'Easy to create quickly with minimal editing'
    ],
    cons: [
      'Can look unprofessional or low-effort',
      'Limited visual interest',
      'Audio quality often suffers',
      'Restricted by phone camera capabilities'
    ],
    whenToUse: [
      'For authentic, casual content',
      'When creating content on-the-go',
      'For reaction-style videos',
      'When authenticity matters more than production value'
    ]
  },
  'Carousel/Slide Video': {
    pros: [
      'Organizes information clearly',
      'Easy to create with minimal video skills',
      'Great for educational content',
      'Works well for list-style content'
    ],
    cons: [
      'Can feel static without animation',
      'Less personal without face or voice',
      'Requires strong design skills for engagement',
      'May not stand out in feeds without hooks'
    ],
    whenToUse: [
      'For educational or informational content',
      'When presenting organized lists or steps',
      'For data-heavy content that needs visual organization',
      'When you want content that\'s easy to screenshot and share'
    ]
  },
  'Skits / Roleplay': {
    pros: [
      'Highly engaging and entertaining',
      'Great for demonstrating scenarios',
      'Shows personality and creativity',
      'High viral potential when done well'
    ],
    cons: [
      'Requires acting skills',
      'Time-consuming to plan and execute',
      'Can feel awkward if poorly performed',
      'Needs clear concept and execution'
    ],
    whenToUse: [
      'When demonstrating conversations or scenarios',
      'For entertaining while educating',
      'To show different perspectives on a topic',
      'When you want to showcase personality and creativity'
    ]
  },
  'Whiteboard / Notepad': {
    pros: [
      'Excellent for visual learning',
      'Creates high perceived value and expertise',
      'Allows real-time explanation of concepts',
      'Great for complex topics that need visualization'
    ],
    cons: [
      'Requires clear handwriting/drawing skills',
      'Can be slow-paced',
      'Needs good camera setup for visibility',
      'Limited by physical space constraints'
    ],
    whenToUse: [
      'For teaching complex concepts step by step',
      'When explaining processes or systems',
      'For mathematical or scientific content',
      'When you want to build authority in educational content'
    ]
  },
  'Text-Only + Music': {
    pros: [
      'Very quick to produce',
      'No need to show face or record voice',
      'Works well for quick tips or facts',
      'Easy to create in bulk'
    ],
    cons: [
      'Lacks personal connection',
      'Heavily dependent on text design and music',
      'Can feel generic without unique style',
      'Limited emotional impact without voice/face'
    ],
    whenToUse: [
      'For quick tips, facts, or quotes',
      'When you need to produce content quickly',
      'For sensitive topics where anonymity helps',
      'As supplementary content between more produced videos'
    ]
  },
  'Reaction Videos': {
    pros: [
      'Leverages trending content for views',
      'Shows authentic personality and emotions',
      'Relatively easy to film',
      'Creates connection through shared experiences'
    ],
    cons: [
      'Dependent on others\' content',
      'Can feel derivative without unique perspective',
      'May have copyright concerns',
      'Requires genuine, interesting reactions'
    ],
    whenToUse: [
      'When responding to trending content in your niche',
      'For reviewing products, content, or experiences',
      'To share expertise by analyzing others\' work',
      'When you have strong, authentic reactions to share'
    ]
  }
};

  // Get the details for this style, defaulting to empty arrays if not found
  const details = styleDetails[style.title as keyof typeof styleDetails] || {
    pros: [],
    cons: [],
    whenToUse: []
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/style-bank')}
          className="p-2 text-content-navy hover:bg-content-navy/5 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-content-blue/10 rounded-lg">
            <Palette className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{style.title}</h1>
            <p className="text-sm text-gray-600">{style.category}</p>
          </div>
        </div>
      </div>

      {/* Image, Description and Button - Top Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aspect-video w-full overflow-hidden">
            <img 
              src={style.imageUrl} 
              alt={style.title}
              className="w-full h-full object-cover hover:scale-105 transition-all duration-500"
            />
          </div>
          <div className="p-8 flex flex-col justify-between bg-gradient-to-br from-content-navy/5 to-content-blue/5 rounded-r-xl backdrop-blur-sm border-l border-gray-100">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 bg-content-blue/10 text-content-blue rounded-full text-sm font-medium">
                {style.category}
              </div>
              <h2 className="text-2xl font-bold text-content-navy mb-2">Description</h2>
              <p className="text-lg leading-relaxed text-content-navy/80 font-medium">{style.description}</p>
            </div>
            <a
              href={style.tiktokUrl || style.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full px-6 py-3 mt-8 text-base font-medium text-white bg-gradient-to-r from-content-blue to-content-navy rounded-xl hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 shadow-md"
            >
              <ExternalLink className="h-5 w-5 mr-3" />
              See Style in Action
            </a>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Right Column - Pros, Cons, When to Use */}
        <div className="lg:col-span-3 space-y-6">
          {/* Pros */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
            <div className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-green-100 to-green-50 rounded-xl shadow-sm">
                  <ThumbsUp className="h-6 w-6 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Pros</h2>
              </div>
              <ul className="space-y-4 pl-2">
                {details.pros.map((pro, index) => (
                  <li key={index} className="flex items-start group">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-1 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-gray-700 text-lg">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Cons */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
            <div className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-red-100 to-red-50 rounded-xl shadow-sm">
                  <ThumbsDown className="h-6 w-6 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Cons</h2>
              </div>
              <ul className="space-y-4 pl-2">
                {details.cons.map((con, index) => (
                  <li key={index} className="flex items-start group">
                    <XCircle className="h-5 w-5 text-red-500 mt-1 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-gray-700 text-lg">{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* When to Use */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
            <div className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl shadow-sm">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">When to Use</h2>
              </div>
              <ul className="space-y-4 pl-2">
                {details.whenToUse.map((use, index) => (
                  <li key={index} className="flex items-start group">
                    <Clock className="h-5 w-5 text-blue-500 mt-1 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-gray-700 text-lg">{use}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StyleDetail;