import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, FileText, Palette, Layers, Lightbulb, MessageSquare, 
  BookOpen, Target, Zap, ArrowRight, Search, ChevronRight, Star, 
  TrendingUp, Award, Compass, Play, CheckCircle, Clock
} from 'lucide-react';

function EducationDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = [
    { id: 'all', name: 'All Resources' },
    { id: 'fundamentals', name: 'Fundamentals' },
    { id: 'strategy', name: 'Strategy' },
    { id: 'optimization', name: 'Optimization' },
    { id: 'conversion', name: 'Conversion' }
  ];

  const educationResources = [
    {
      title: 'Standard Operating Procedures',
      description: 'Access our comprehensive library of SOPs for consistent content creation and management.',
      icon: FileText,
      path: '/dashboard/sops',
      color: 'bg-blue-500/10',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-200',
      category: 'fundamentals',
      featured: false
    },
    {
      title: 'Style Bank',
      description: 'Explore different content styles and formats to enhance your visual storytelling.',
      icon: Palette,
      path: '/dashboard/style-bank',
      color: 'bg-purple-500/10',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200',
      category: 'fundamentals',
      featured: false
    },
    {
      title: 'Short Form Funnel',
      description: 'Learn how to structure your content to guide viewers from discovery to conversion.',
      icon: Layers,
      path: '/dashboard/funnel',
      color: 'bg-orange-500/10',
      textColor: 'text-orange-600',
      borderColor: 'border-orange-200',
      category: 'strategy',
      featured: true,
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop'
    },
    {
      title: 'Profile Optimization',
      description: 'Maximize your social media presence with these profile optimization strategies.',
      icon: Lightbulb,
      path: '/dashboard/profile-optimization',
      color: 'bg-green-500/10',
      textColor: 'text-green-600',
      borderColor: 'border-green-200',
      category: 'optimization',
      featured: false
    },
    {
      title: 'Conversion Strategies',
      description: 'Turn views into conversations, and conversations into booked calls with proven strategies.',
      icon: MessageSquare,
      path: '/dashboard/conversion',
      color: 'bg-pink-500/10',
      textColor: 'text-pink-600',
      borderColor: 'border-pink-200',
      category: 'conversion',
      featured: true,
      image: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?q=80&w=2070&auto=format&fit=crop'
    },
    {
      title: 'AI Tools',
      description: 'Leverage AI to enhance your content creation process and workflow.',
      icon: Zap,
      path: '/dashboard/ai-tools',
      color: 'bg-content-blue/10',
      textColor: 'text-content-blue',
      borderColor: 'border-content-blue/20',
      category: 'optimization',
      featured: false
    },
    {
      title: 'Courses',
      description: 'Access our comprehensive courses to master content creation and digital marketing.',
      icon: BookOpen,
      path: '/dashboard/courses',
      color: 'bg-indigo-500/10',
      textColor: 'text-indigo-600',
      borderColor: 'border-indigo-200',
      category: 'fundamentals',
      comingSoon: true
    },
    {
      title: 'Content Strategy',
      description: 'Develop a cohesive content strategy that aligns with your business goals.',
      icon: Target,
      path: '/dashboard/content-strategy',
      color: 'bg-red-500/10',
      textColor: 'text-red-600',
      borderColor: 'border-red-200',
      category: 'strategy',
      comingSoon: true
    },
  ];

  // Filter resources based on search and category
  const filteredResources = educationResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || resource.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Get featured resources
  const featuredResources = educationResources.filter(resource => resource.featured);

  // Reorder resources to put coming soon items at the bottom
  const sortedResources = [...filteredResources].sort((a, b) => {
    if (a.comingSoon && !b.comingSoon) return 1;
    if (!a.comingSoon && b.comingSoon) return -1;
    return 0;
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[500px] mb-12 rounded-3xl overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-content-navy via-content-navy/90 to-content-purple/80 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8">
          <div className="p-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-xl mb-6 animate-bounce-slow">
            <GraduationCap className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
            Education Hub
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mb-8">
            Master content creation with our comprehensive resources
          </p>
          
          {/* Search Bar */}
          <div className="relative w-full max-w-2xl mt-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              placeholder="Search for resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 backdrop-blur-md rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent transition-all duration-300"
            />
          </div>

          {/* Floating Cards */}
        </div>
      </div>

      {/* Category Tabs - Sticky on scroll */}
      <div className={`sticky top-0 z-20 bg-white border-b border-gray-200 transition-all duration-300 ${isScrolled ? 'shadow-md' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 overflow-x-auto py-4 scrollbar-thin">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeCategory === category.id
                    ? 'bg-content-navy text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Resources Carousel */}
        {featuredResources.length > 0 && searchTerm === '' && (
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                <Star className="h-7 w-7 mr-3 text-yellow-500" />
                Featured Resources
              </h2>
              <Link to="#" className="text-content-blue font-medium flex items-center hover:underline">
                View all featured
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featuredResources.map((resource) => (
                <div 
                  key={resource.path}
                  className="group relative h-80 overflow-hidden rounded-2xl shadow-xl border border-gray-100"
                >
                  {/* Background Image with Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 to-black/80 group-hover:from-gray-900/70 group-hover:to-black/70 transition-all duration-500">
                    {resource.image && (
                      <img 
                        src={resource.image} 
                        alt={resource.title} 
                        className="absolute inset-0 h-full w-full object-cover opacity-60 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700"
                      />
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-8">
                    <div className="mb-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur-sm">
                        {resource.category.charAt(0).toUpperCase() + resource.category.slice(1)}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:translate-x-2 transition-transform duration-300">
                      {resource.title}
                    </h3>
                    <p className="text-white/80 mb-4 line-clamp-2 group-hover:translate-x-2 transition-transform duration-300 delay-75">
                      {resource.description}
                    </p>
                    <Link
                      to={resource.path}
                      className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg backdrop-blur-sm transition-all duration-300 group-hover:translate-x-2 w-fit"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Explore Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Resources Grid */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            {searchTerm ? 'Search Results' : activeCategory !== 'all' ? 
              `${categories.find(c => c.id === activeCategory)?.name}` : 
              'All Educational Resources'}
          </h2>
          
          {filteredResources.length === 0 ? (
            <div className="bg-gray-50 rounded-2xl p-12 text-center">
              <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No resources found</h3>
              <p className="text-gray-600 mb-6">
                We couldn't find any resources matching your search criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('all');
                }}
                className="px-6 py-3 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sortedResources.map((resource) => (
                <div 
                  key={resource.path}
                  className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 border-t-4 ${resource.color.replace('/10', '')} overflow-hidden relative group transform hover:-translate-y-2`}
                >
                  {resource.comingSoon && (
                    <div className="absolute top-4 right-4 bg-content-navy text-white px-3 py-1.5 rounded-full text-xs font-medium z-10 shadow-lg backdrop-blur-sm">
                      Coming Soon
                    </div>
                  )}
                  
                  <div className="p-6 md:p-8">
                    <div className="flex items-start space-x-4">
                      <div className={`p-4 ${resource.color} rounded-xl ${resource.comingSoon ? 'opacity-60' : ''} group-hover:scale-110 transition-transform duration-500 shadow-sm flex items-center justify-center`}>
                        <resource.icon className={`h-6 w-6 md:h-7 md:w-7 ${resource.textColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-lg md:text-xl font-bold text-gray-900 mb-2 ${resource.comingSoon ? 'opacity-60' : ''}`}>
                          {resource.title}
                        </h3>
                        <p className={`text-gray-600 mb-5 text-sm md:text-base ${resource.comingSoon ? 'opacity-60' : ''}`}>
                          {resource.description}
                        </p>
                        
                        {!resource.comingSoon ? (
                          <div className="flex items-center justify-between mt-auto">
                            <Link 
                              to={resource.path}
                              className={`inline-flex items-center ${resource.textColor} font-medium text-sm md:text-base hover:underline group-hover:translate-x-1 transition-transform duration-300`}
                            >
                              Explore
                              <ArrowRight className="h-4 w-4 ml-1.5 group-hover:ml-2.5 transition-all duration-300" />
                            </Link>
                            
                            <div className="flex items-center space-x-1.5 bg-green-50 px-2 py-1 rounded-full">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                              <span className="text-xs text-green-700">Updated</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between mt-auto">
                            <span className="text-gray-400 font-medium text-sm">Available soon</span>
                            <div className="flex items-center space-x-1.5 bg-gray-50 px-2 py-1 rounded-full">
                              <Clock className="h-3 w-3 text-gray-500" />
                              <span className="text-xs text-gray-500">Q3 2025</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Learning Path Section */}
        <div className="bg-gradient-to-br from-content-navy/5 to-content-purple/5 rounded-2xl shadow-lg border border-content-purple/10 p-8 mb-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="md:w-1/2 space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-content-purple/10 rounded-lg">
                  <Compass className="h-6 w-6 text-content-purple" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Your Learning Path</h2>
              </div>
              <p className="text-gray-700">
                Follow our recommended learning path to master content creation and marketing. 
                Start with the fundamentals and progress through each stage to become an expert.
              </p>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Stage 1: Fundamentals</h4>
                    <p className="text-sm text-gray-600">Master the basics of content creation</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Stage 2: Strategy Development</h4>
                    <p className="text-sm text-gray-600">Learn to plan and execute content strategies</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Stage 3: Advanced Techniques</h4>
                    <p className="text-sm text-gray-600">Master advanced content creation and marketing</p>
                  </div>
                </div>
              </div>
              <Link
                to="/dashboard/funnel" 
                className="inline-flex items-center px-6 py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-all duration-200 shadow-md hover:shadow-lg mt-6"
              >
                <Play className="h-5 w-5 mr-2" />
                Start Learning Path
              </Link>
            </div>
            <div className="md:w-1/2">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-content-purple/20 to-content-blue/20 rounded-2xl blur-lg opacity-70"></div>
                <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                  <div className="p-1 bg-gradient-to-r from-content-purple to-content-blue"></div>
                  <div className="p-6 md:p-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Your Progress</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">SOPs</span>
                          <span className="text-sm font-medium text-gray-700">75%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-content-purple h-2.5 rounded-full" style={{ width: '75%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">Style Bank</span>
                          <span className="text-sm font-medium text-gray-700">50%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-content-blue h-2.5 rounded-full" style={{ width: '50%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">Short Form Funnel</span>
                          <span className="text-sm font-medium text-gray-700">25%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-content-orange h-2.5 rounded-full" style={{ width: '25%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                          <span className="text-sm font-medium text-gray-700">42%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-gradient-to-r from-content-purple to-content-blue h-2.5 rounded-full" style={{ width: '42%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-purple rounded-2xl shadow-xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          
          <div className="relative z-10 p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Ready to Level Up Your Content?</h2>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              Explore our resources and start creating content that engages, converts, and grows your audience.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/dashboard/funnel"
                className="px-6 md:px-8 py-3 md:py-4 bg-white text-content-navy font-bold rounded-xl hover:bg-white/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start with Funnel Strategy
              </Link>
              <Link
                to="/dashboard/sops"
                className="px-6 md:px-8 py-3 md:py-4 bg-content-purple/20 text-white border border-white/30 font-bold rounded-xl hover:bg-content-purple/30 transition-all duration-300 backdrop-blur-sm"
              >
                Explore SOPs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EducationDashboard;