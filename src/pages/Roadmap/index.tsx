import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { format } from 'date-fns';
import { Map, CheckCircle2, Circle, Plus, Trash2, Edit2, Save, X, ChevronRight, Target, Flag, Rocket, Calendar } from 'lucide-react';

interface RoadmapItem {
  id: string;
  user_id: string;
  section: string;
  title: string;
  completed: boolean;
  sort_order: number;
  due_date: string | null;
  created_at: string;
  full_name?: string;
}

function Roadmap() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const queryClient = useQueryClient();
  const [editingItem, setEditingItem] = React.useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = React.useState('');
  const [editingTitle, setEditingTitle] = React.useState('');
  const [newItemDueDate, setNewItemDueDate] = React.useState('');
  const [editingDueDate, setEditingDueDate] = React.useState('');
  const [newItems, setNewItems] = React.useState<Array<{title: string, due_date?: string}>>([]);
  const [addingToSection, setAddingToSection] = React.useState<string | null>(null);

  // Fetch client name if viewing as admin
  const { data: clientName } = useQuery({
    queryKey: ['client-name', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', clientId)
        .single();
      return data?.full_name || data?.email;
    },
    enabled: Boolean(clientId && profile?.role === 'admin')
  });

  // Fetch roadmap items
  const { data: roadmapItems } = useQuery({
    queryKey: ['roadmap-items', clientId || profile?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('roadmap_items')
        .select('*')
        .eq('user_id', clientId || profile?.id)
        .order('sort_order', { ascending: true });
      return data as RoadmapItem[];
    }
  });

  const addItem = useMutation({
    mutationFn: async ({ items, section }: { items: Array<{title: string, due_date?: string}>; section: string }) => {
      const formattedItems = items.map(item => ({
        section,
        title: item.title,
        due_date: item.due_date,
        full_name: profile?.full_name
      }));

      const { data, error } = await supabase
        .rpc('insert_roadmap_items', {
          p_user_id: clientId || profile?.id,
          p_items: formattedItems
        });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap-items'] });
      setNewItems([]);
      setNewItemDueDate('');
      setAddingToSection(null);
    }
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<RoadmapItem> }) => {
      const { error } = await supabase
        .from('roadmap_items')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap-items'] });
      setEditingItem(null);
      setEditingTitle('');
      setEditingDueDate('');
    }
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('roadmap_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap-items'] });
    }
  });

  const sections = [
    { 
      id: 'milestones', 
      title: 'Key Milestones',
      icon: Flag,
      description: 'Track major achievements and important dates',
      gradient: 'from-blue-500/10 to-indigo-500/10',
      progressColor: 'bg-blue-500'
    },
    { 
      id: 'action_items', 
      title: 'Current Action Items',
      icon: Target,
      description: 'Immediate tasks that need attention',
      gradient: 'from-emerald-500/10 to-teal-500/10',
      progressColor: 'bg-emerald-500'
    },
    { 
      id: 'phase_1', 
      title: 'Phase 1 - Foundation',
      icon: Rocket,
      description: 'Quick wins and foundation building',
      gradient: 'from-violet-500/10 to-purple-500/10',
      progressColor: 'bg-violet-500'
    },
    { 
      id: 'phase_2', 
      title: 'Phase 2 - Growth',
      icon: Rocket,
      description: 'Scale successful strategies',
      gradient: 'from-orange-500/10 to-amber-500/10',
      progressColor: 'bg-orange-500'
    },
    { 
      id: 'phase_3', 
      title: 'Phase 3 - Advanced',
      icon: Rocket,
      description: 'Advanced optimization and expansion',
      gradient: 'from-pink-500/10 to-rose-500/10',
      progressColor: 'bg-pink-500'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl p-12 text-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300 border border-white/10">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
        <div className="relative z-10 flex items-center space-x-4">
          <div className="p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-xl group-hover:scale-110 transition-transform duration-300">
            <Map className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">
              {clientId && profile?.role === 'admin' 
                ? `${clientName}'s Content Roadmap`
                : 'Your Content Roadmap'
              }
            </h1>
            <p className="text-lg text-white/80 mt-2">
              Track your progress and achieve your content goals
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/5 rounded-tl-[100px] blur-3xl transform rotate-45"></div>
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 gap-6">
        {sections.map(section => {
          const sectionItems = roadmapItems?.filter(item => item.section === section.id) || [];
          const completedItems = sectionItems.filter(item => item.completed).length;
          const progress = sectionItems.length > 0 
            ? Math.round((completedItems / sectionItems.length) * 100) 
            : 0;
          const Icon = section.icon;
          
          return (
            <div 
              key={section.id} 
              className={`
                bg-gradient-to-br ${section.gradient} rounded-xl shadow-sm border border-gray-100/50 
                overflow-hidden hover:shadow-lg transition-all duration-300
              `}
            >
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm">
                      <Icon className="h-5 w-5 text-content-navy" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
                      <p className="text-sm text-gray-500 mt-0.5">{section.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {sectionItems.length > 0 && (
                      <div className="flex items-center space-x-2">
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${section.progressColor} transition-all duration-500 ease-out`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-600">
                          {progress}%
                        </span>
                      </div>
                    )}
                    {(profile?.role === 'admin' || !clientId) && (
                      <button
                        onClick={() => setAddingToSection(section.id)}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-content-navy/90 hover:bg-content-navy rounded-lg transition-all duration-200 shadow-sm hover:shadow-md backdrop-blur-sm"
                      >
                        <Plus className="h-4 w-4 mr-1.5" />
                        Add Item
                      </button>
                    )}
                  </div>
                </div>

                {/* Add New Item Form */}
                {addingToSection === section.id && (
                  <div className="mt-4 flex items-center space-x-2">
                    <div className="flex-1 space-y-2">
                      {newItems.map((item, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const updatedItems = [...newItems];
                              updatedItems[index].title = e.target.value;
                              setNewItems(updatedItems);
                            }}
                            placeholder="Enter item title..."
                            className="flex-1 px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent shadow-sm"
                          />
                          {section.id === 'action_items' && (
                            <input
                              type="date"
                              value={item.due_date || ''}
                              onChange={(e) => {
                                const updatedItems = [...newItems];
                                updatedItems[index].due_date = e.target.value;
                                setNewItems(updatedItems);
                              }}
                              className="px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent shadow-sm"
                            />
                          )}
                          <button
                            onClick={() => {
                              const updatedItems = newItems.filter((_, i) => i !== index);
                              setNewItems(updatedItems);
                            }}
                            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => setNewItems([...newItems, { title: '' }])}
                        className="w-full px-4 py-2 text-sm text-content-navy bg-content-navy/5 hover:bg-content-navy/10 rounded-lg transition-colors"
                      >
                        <Plus className="h-4 w-4 inline mr-2" />
                        Add Another Item
                      </button>
                    </div>
                    {section.id === 'action_items' && (
                      <input
                        type="date"
                        onChange={(e) => setNewItemDueDate(e.target.value)}
                        className="px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent shadow-sm"
                      />
                    )}
                    <button
                      onClick={() => {
                        const validItems = newItems.filter(item => item.title.trim());
                        if (validItems.length > 0) {
                          addItem.mutate({
                            items: validItems,
                            section: section.id
                          });
                        }
                      }}
                      disabled={!newItems.some(item => item.title.trim())}
                      className="p-2 text-white bg-content-navy/90 hover:bg-content-navy rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-sm"
                    >
                      <Save className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => {
                        setAddingToSection(null);
                        setNewItems([]);
                        setNewItemDueDate('');
                      }}
                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y divide-gray-100/50 bg-white">
                {sectionItems.map((item) => (
                  <div
                    key={item.id}
                    className={`
                      p-4 flex items-center justify-between group transition-all duration-300
                      border-l-4
                      ${item.completed 
                        ? 'bg-green-50/50 hover:bg-green-50 border-green-500' 
                        : 'hover:bg-gray-50/50 border-transparent'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <button
                        onClick={() => updateItem.mutate({
                          id: item.id,
                          updates: { completed: !item.completed }
                        })}
                        className={`flex-shrink-0 p-1.5 rounded-full transition-all duration-200 hover:scale-110
                          ${item.completed 
                            ? 'text-green-500 hover:text-green-600 hover:bg-green-100/50' 
                            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100/50'
                          }
                        `} 
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-6 w-6" />
                        ) : (
                          <Circle className="h-6 w-6" />
                        )}
                      </button>

                      {editingItem === item.id ? (
                        <div className="flex-1 flex items-center space-x-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent shadow-sm"
                          />
                          {section.id === 'action_items' && (
                            <input
                              type="date"
                              defaultValue={item.due_date || ''}
                              onChange={(e) => setEditingDueDate(e.target.value)}
                              className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent shadow-sm"
                            />
                          )}
                          <button
                            onClick={() => {
                              if (editingTitle.trim()) {
                                updateItem.mutate({
                                  id: item.id,
                                  updates: { 
                                    title: editingTitle.trim(),
                                    due_date: section.id === 'action_items' ? editingDueDate : null
                                  }
                                });
                              }
                            }}
                            className="p-1.5 text-content-navy hover:bg-content-navy/10 rounded-lg transition-colors"
                          >
                            <Save className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingItem(null);
                              setEditingTitle('');
                              setEditingDueDate('');
                            }}
                            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 min-w-0">
                          <span className={`
                            text-sm font-medium truncate block
                            ${item.completed ? 'text-green-800 line-through' : 'text-gray-900'}
                          `}>
                            {item.title}
                          </span>
                          {item.due_date && section.id === 'action_items' && (
                            <span className={`
                              inline-flex items-center mt-1 text-xs px-2 py-0.5 rounded-full
                              ${new Date(item.due_date) < new Date() && !item.completed
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-600'
                              }
                            `}>
                              <Calendar className="h-3 w-3 mr-1" />
                              Due {format(new Date(item.due_date), 'MMM d, yyyy')}
                            </span>
                          )}
                          {item.full_name && (
                            <span className="text-xs text-gray-500 ml-2">
                              by {item.full_name}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {(profile?.role === 'admin' || !clientId) && !editingItem && (
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditingItem(item.id);
                            setEditingTitle(item.title);
                            setEditingDueDate(item.due_date || '');
                          }}
                          className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this item?')) {
                              deleteItem.mutate(item.id);
                            }
                          }}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {sectionItems.length === 0 && !addingToSection && (
                  <div className="px-4 py-8 text-center text-gray-500 bg-white">
                    <Icon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No items added yet</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Roadmap;