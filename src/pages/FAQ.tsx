import React, { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Search, Plus, Save, X, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface FAQItem {
  id?: string;
  question: string;
  answer: string;
  category: string;
}

// Default FAQ data as fallback
const defaultFaqData: FAQItem[] = [
  {
    question: "What is a content calendar?",
    answer: "A content calendar is a schedule that organizes your upcoming content across different platforms. It helps you plan, create, and publish content consistently while keeping track of important dates, themes, and content types.",
    category: "Content Planning"
  },
  {
    question: "How often should I post on social media?",
    answer: "The ideal posting frequency varies by platform and audience. Generally, 3-5 times per week on TikTok and Instagram is recommended for growth. However, quality always trumps quantity—it's better to post less frequently with high-quality content than to publish low-quality content daily.",
    category: "Content Strategy"
  },
  {
    question: "How do I know if my content is performing well?",
    answer: "Performance metrics vary by platform and goals. Key indicators include engagement rate (likes, comments, shares), view duration, follower growth, and conversion metrics if you're selling products or services. The platform provides performance tracking tools to help you monitor these metrics.",
    category: "Analytics"
  },
  {
    question: "What's the best video format for TikTok?",
    answer: "TikTok performs best with vertical videos (9:16 aspect ratio). The most effective formats include talking head videos with hooks, split-screen reactions, and trending format adaptations. Check our Style Bank for examples of high-performing formats.",
    category: "Video Production"
  },
  {
    question: "How do I create a hook that stops the scroll?",
    answer: "Effective hooks create curiosity, promise value, or trigger emotion in the first 3 seconds. Start with a bold statement, surprising fact, controversial opinion, or direct question. Pair this with visually interesting footage or text overlays for maximum impact.",
    category: "Content Creation"
  },
  {
    question: "How can I repurpose my content across platforms?",
    answer: "Start by creating your primary content, then adapt it for each platform. For example, a TikTok video can be shared on Instagram Reels, key points can become tweets or LinkedIn posts, and the full content can be expanded for a blog post or YouTube video. Adjust aspect ratios, length, and tone for each platform.",
    category: "Content Strategy"
  },
  {
    question: "What equipment do I need to create professional content?",
    answer: "You can start with just a smartphone with a good camera. As you grow, consider investing in a ring light or basic lighting, a simple microphone for better audio, and a tripod for stability. Software needs include basic editing apps like CapCut or more advanced options like Adobe Premiere Pro.",
    category: "Video Production"
  },
  {
    question: "How do I find trending sounds and hashtags?",
    answer: "Explore the Discover page on TikTok and Instagram to find trending sounds and hashtags. Follow creators in your niche to stay updated on trends. Tools like TikTok Creative Center also provide insights into trending sounds, effects, and hashtags relevant to your audience.",
    category: "Content Strategy"
  },
  {
    question: "What's the ideal video length for social media?",
    answer: "Optimal video length varies by platform: TikTok (15-60 seconds), Instagram Reels (15-90 seconds), YouTube Shorts (60 seconds or less). However, platforms are increasingly supporting longer content. The key is to keep content engaging throughout—only make it as long as needed to deliver value.",
    category: "Video Production"
  },
  {
    question: "How do I increase my engagement rate?",
    answer: "Boost engagement by asking questions, creating content that encourages comments, responding to comments quickly, using calls-to-action, and creating content around trending topics in your niche. Consistency and authenticity also play major roles in building an engaged community.",
    category: "Content Strategy"
  },
  {
    question: "How do I upload footage for editing?",
    answer: "You can upload your raw footage through the dedicated upload link provided in your dashboard. Make sure your files are properly named and organized in folders by date or content type for easier processing. Our team will then edit and prepare your content according to your content calendar.",
    category: "Platform Usage"
  },
  {
    question: "Can I change my content calendar after it's been created?",
    answer: "Yes, you can modify your content calendar at any time. Simply navigate to the Calendar section, select the content you wish to modify, and make your changes. Remember that significant last-minute changes may affect production timelines.",
    category: "Platform Usage"
  }
];

function FAQ() {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openQuestions, setOpenQuestions] = useState<number[]>([]);
  const [faqData, setFaqData] = useState<FAQItem[]>(defaultFaqData);
  const [isAddingFaq, setIsAddingFaq] = useState(false);
  const [isEditingFaq, setIsEditingFaq] = useState<string | null>(null);
  const [newFaq, setNewFaq] = useState<FAQItem>({ question: '', answer: '', category: '' });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch FAQs from Supabase
  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('faqs')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        if (data && data.length > 0) {
          setFaqData(data);
        }
      } catch (error) {
        console.error('Error fetching FAQs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFAQs();
  }, []);

  // Handle adding a new FAQ
  const handleAddFaq = async () => {
    if (!newFaq.question || !newFaq.answer || !newFaq.category) return;

    try {
      const { data, error } = await supabase
        .from('faqs')
        .insert([newFaq])
        .select();

      if (error) throw error;

      if (data) {
        setFaqData([...data, ...faqData]);
        setIsAddingFaq(false);
        setNewFaq({ question: '', answer: '', category: '' });
      }
    } catch (error) {
      console.error('Error adding FAQ:', error);
    }
  };

  // Handle updating an FAQ
  const handleUpdateFaq = async () => {
    if (!isEditingFaq || !newFaq.question || !newFaq.answer || !newFaq.category) return;

    try {
      const { data, error } = await supabase
        .from('faqs')
        .update(newFaq)
        .eq('id', isEditingFaq)
        .select();

      if (error) throw error;

      if (data) {
        setFaqData(faqData.map(faq => 
          faq.id === isEditingFaq ? data[0] : faq
        ));
        setIsEditingFaq(null);
        setNewFaq({ question: '', answer: '', category: '' });
      }
    } catch (error) {
      console.error('Error updating FAQ:', error);
    }
  };

  // Handle deleting an FAQ
  const handleDeleteFaq = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;

    try {
      const { error } = await supabase
        .from('faqs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setFaqData(faqData.filter(faq => faq.id !== id));
    } catch (error) {
      console.error('Error deleting FAQ:', error);
    }
  };

  // Start editing an FAQ
  const startEditingFaq = (faq: FAQItem) => {
    if (!faq.id) return;
    setIsEditingFaq(faq.id);
    setNewFaq({
      question: faq.question,
      answer: faq.answer,
      category: faq.category
    });
  };

  // Get unique categories
  const categories = Array.from(new Set(faqData.map(item => item.category)));

  // Filter FAQs based on search term and active category
  const filteredFAQs = faqData.filter(faq => {
    const matchesSearch = 
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = activeCategory ? faq.category === activeCategory : true;
    
    return matchesSearch && matchesCategory;
  });

  const toggleQuestion = (index: number) => {
    setOpenQuestions(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index) 
        : [...prev, index]
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-content-blue/10 rounded-lg">
          <HelpCircle className="h-6 w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Frequently Asked Questions</h1>
          <p className="text-sm text-gray-600">Find answers to common questions about content creation and our platform</p>
        </div>
      </div>

      {/* Search and Category Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search questions or answers..."
              className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-content-blue"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === null
                ? 'bg-content-blue text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === category
                  ? 'bg-content-blue text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Add FAQ Button */}
      {profile?.role === 'admin' && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              setIsAddingFaq(true);
              setNewFaq({ question: '', answer: '', category: '' });
            }}
            className="inline-flex items-center px-4 py-2 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors shadow-sm hover:shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New FAQ
          </button>
        </div>
      )}

      {/* Add/Edit FAQ Form */}
      {(isAddingFaq || isEditingFaq) && profile?.role === 'admin' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              {isEditingFaq ? 'Edit FAQ' : 'Add New FAQ'}
            </h2>
            <button
              onClick={() => {
                setIsAddingFaq(false);
                setIsEditingFaq(null);
                setNewFaq({ question: '', answer: '', category: '' });
              }}
              className="text-gray-400 hover:text-gray-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-1">
                Question
              </label>
              <input
                type="text"
                id="question"
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-content-blue"
                placeholder="Enter question..."
              />
            </div>
            <div>
              <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-1">
                Answer
              </label>
              <textarea
                id="answer"
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-content-blue"
                placeholder="Enter answer..."
                rows={4}
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setNewFaq({ ...newFaq, category })}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      newFaq.category === category
                        ? 'bg-content-blue text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
                <input
                  type="text"
                  value={!categories.includes(newFaq.category) ? newFaq.category : ''}
                  onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                  className="px-3 py-1.5 border border-gray-300 rounded-full text-sm focus:ring-2 focus:ring-content-blue focus:border-content-blue"
                  placeholder="Or enter new category..."
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => {
                  setIsAddingFaq(false);
                  setIsEditingFaq(null);
                  setNewFaq({ question: '', answer: '', category: '' });
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={isEditingFaq ? handleUpdateFaq : handleAddFaq}
                disabled={!newFaq.question || !newFaq.answer || !newFaq.category}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-content-blue rounded-lg hover:bg-content-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4 mr-2" />
                {isEditingFaq ? 'Update FAQ' : 'Save FAQ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAQ Accordion */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {filteredFAQs.map((faq, index) => (
            <div key={index} className="group">
              <button
                onClick={() => toggleQuestion(index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-1 bg-content-blue/10 rounded-full mt-0.5">
                    <HelpCircle className="h-4 w-4 text-content-blue" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 group-hover:text-content-blue transition-colors flex-1">
                    {faq.question}
                  </h3>
                </div>
                <div className="ml-4 flex items-center space-x-2">
                  {profile?.role === 'admin' && faq.id && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditingFaq(faq);
                        }}
                        className="p-1 text-gray-400 hover:text-content-blue transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (faq.id) handleDeleteFaq(faq.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {openQuestions.includes(index) ? (
                    <ChevronUp className="h-5 w-5 text-content-blue" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-content-blue transition-colors" />
                  )}
                </div>
              </button>
              {openQuestions.includes(index) && (
                <div className="px-6 pb-4 animate-fade-in">
                  <div className="pl-8 pr-4">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    <div className="mt-3 flex items-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-content-blue/10 text-content-blue">
                        {faq.category}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredFAQs.length === 0 && (
          <div className="py-12 px-6 text-center">
            <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No matching questions found</h3>
            <p className="text-gray-500">Try adjusting your search or category filter</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FAQ;