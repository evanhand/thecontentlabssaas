import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  FileText, Plus, Upload, FolderPlus, ChevronRight, Grid, List,
  BookOpen, Briefcase, GraduationCap, Settings, Users, FileCheck, X,
  Target, Shield, Workflow, HelpCircle, ChevronLeft, Sparkles, Brain, Trash2,
  ExternalLink
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Set worker URL for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const CATEGORY_ICONS: { [key: string]: any } = {
  'Audience Engagement': Users,
  'Content Creation Fundamentals': BookOpen,
  'Leveraging AI For Content': Brain,
  'Content Optimization & Strategy': Target,
  'Funnels': Workflow,
  'Monetization & Offers': Briefcase,
  'Scripting': FileText,
  'The Content Creation Playbook': GraduationCap,
  'Tools & Workspaces': Settings,
};

interface SOP {
  id: string;
  title: string;
  category_id: string;
  file_url: string;
  file_name: string;
  file_size: number;
  sort_order: number;
  created_at: string;
}

interface SortableSopItemProps {
  sop: SOP;
  onDelete: (id: string) => void;
  navigate: (path: string) => void;
  isAdmin: boolean;
  categoryName: string;
}

function SortableSopItem({ sop, onDelete, navigate, isAdmin, categoryName }: SortableSopItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sop.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isAdmin ? 'grab' : 'default',
  };

  return (
    <li ref={setNodeRef} style={style} {...attributes}>
      <div className="px-4 py-4 sm:px-6 group">
        <div className="flex items-center justify-between">
          <div className="flex items-center flex-1">
            {isAdmin && (
              <div
                {...listeners}
                className="mr-3 text-gray-400 hover:text-gray-600 cursor-grab"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9h8M8 15h8" />
                </svg>
              </div>
            )}
            <FileText className="h-5 w-5 text-gray-400 mr-3" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-content-blue truncate">{sop.title}</p>
              </div>
              <p className="text-sm text-gray-500">{categoryName}</p>
            </div>
          </div>
          <div className="ml-4 flex items-center space-x-4">
            <button
              onClick={() => navigate(`/dashboard/sops/${sop.id}`)}
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 rounded-md transition-colors"
            >
              <FileText className="h-4 w-4 mr-2" />
              View PDF
            </button>
            <a
              href={sop.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              Open in New Tab
            </a>
            {isAdmin && (
              <button
                onClick={() => onDelete(sop.id)}
                className="text-red-600 hover:text-red-900"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

interface Category {
  id: string;
  name: string;
  description: string;
}

function SOPs() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isAddingCategory, setIsAddingCategory] = React.useState(false);
  const [newCategory, setNewCategory] = React.useState({ name: '', description: '' });
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState<{ [key: string]: number }>({});
  const [selectedCategory, setSelectedCategory] = React.useState<string>('');
  const [showCategoryList, setShowCategoryList] = React.useState<boolean>(true);
  const isAdmin = profile?.role === 'admin';
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['sop-categories'],
    queryFn: async () => {
      const { data } = await supabase
        .from('sop_categories')
        .select('*')
        .order('name');
      return data as Category[];
    },
  });

  const { data: sops } = useQuery({
    queryKey: ['sops', selectedCategory],
    queryFn: async () => {
      let query = supabase
        .from('sops')
        .select('*');

      if (selectedCategory) {
        query = query.eq('category_id', selectedCategory);
      }

      const { data } = await query.order('sort_order', { ascending: true });
      return data as SOP[];
    },
  });

  const createCategory = useMutation({
    mutationFn: async (category: { name: string; description: string }) => {
      const { data, error } = await supabase
        .from('sop_categories')
        .insert([{
          name: category.name,
          description: category.description,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sop-categories'] });
      setIsAddingCategory(false);
      setNewCategory({ name: '', description: '' });
    },
  });

  const uploadPDF = useMutation({
    mutationFn: async (files: File[]) => {
      if (!selectedCategory) {
        console.error('No category selected');
        console.error('No category selected');
        console.error('No category selected');
        console.error('No category selected');
        throw new Error('Please select a category before uploading PDFs');
      }

      console.log('Starting upload process for files:', files.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
        lastModified: f.lastModified
      })));

      console.log('Starting upload process for files:', files.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
        lastModified: f.lastModified
      })));

      console.log('Starting upload process for files:', files.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
        lastModified: f.lastModified
      })));

      console.log('Starting upload process for files:', files.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type,
        lastModified: f.lastModified
      })));

      setUploading(true);
      setUploadProgress({});
      
      // Validate file types and size
      const invalidFiles = files.filter(file => file.type !== 'application/pdf');
      if (invalidFiles.length > 0) {
        console.error('Invalid file types detected:', invalidFiles.map(f => ({
          name: f.name,
          type: f.type
        })));
        console.error('Invalid file types detected:', invalidFiles.map(f => ({
          name: f.name,
          type: f.type
        })));
        console.error('Invalid file types detected:', invalidFiles.map(f => ({
          name: f.name,
          type: f.type
        })));
        console.error('Invalid file types detected:', invalidFiles.map(f => ({
          name: f.name,
          type: f.type
        })));
        throw new Error(`Some files are not PDFs: ${invalidFiles.map(f => f.name).join(', ')}`);
      }

      const maxSize = 50 * 1024 * 1024; // 50MB
      const oversizedFiles = files.filter(file => file.size > maxSize);
      if (oversizedFiles.length > 0) {
        console.error('Oversized files detected:', oversizedFiles.map(f => ({
          name: f.name,
          size: f.size,
          maxSize
        })));
        console.error('Oversized files detected:', oversizedFiles.map(f => ({
          name: f.name,
          size: f.size,
          maxSize
        })));
        console.error('Oversized files detected:', oversizedFiles.map(f => ({
          name: f.name,
          size: f.size,
          maxSize
        })));
        console.error('Oversized files detected:', oversizedFiles.map(f => ({
          name: f.name,
          size: f.size,
          maxSize
        })));
        throw new Error(`Some files exceed 50MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`);
      }

      // Upload all files
      const results = await Promise.all(files.map(async (file) => {
        const fileName = `${Date.now()}-${file.name}`;
        console.log('Processing file:', {
          originalName: file.name,
          newFileName: fileName,
          size: file.size,
          type: file.type
        });
        console.log('Processing file:', {
          originalName: file.name,
          newFileName: fileName,
          size: file.size,
          type: file.type
        });
        console.log('Processing file:', {
          originalName: file.name,
          newFileName: fileName,
          size: file.size,
          type: file.type
        });
        console.log('Processing file:', {
          originalName: file.name,
          newFileName: fileName,
          size: file.size,
          type: file.type
        });
        
        try {
          console.log('Starting storage upload for:', fileName);
          console.log('Starting storage upload for:', fileName);
          console.log('Starting storage upload for:', fileName);
          console.log('Starting storage upload for:', fileName);
          // Upload file to Supabase Storage with proper error handling
          const { data: fileData, error: uploadError } = await supabase.storage.from('sops').upload(
            fileName,
            file,
            {
              cacheControl: '3600',
              upsert: false
            }
          );

          if (uploadError) {
            console.error('Storage upload error details:', {
              error: uploadError,
              errorMessage: uploadError.message,
              fileName,
              fileSize: file.size
            });
            throw uploadError;
          }

          console.log('Storage upload successful:', {
            fileName,
            uploadedData: fileData
          });

          // Get the public URL
          const { data: { publicUrl } } = await supabase.storage
            .from('sops')
            .getPublicUrl(fileName);

          console.log('Got public URL:', publicUrl);

          // Create SOP record
          console.log('Creating SOP record:', {
            title: file.name.replace('.pdf', ''),
            category_id: selectedCategory
          });

          const { error: dbError } = await supabase
            .from('sops')
            .insert([{
              title: file.name.replace('.pdf', ''),
              category_id: selectedCategory,
              file_url: publicUrl,
              file_name: file.name,
              file_size: file.size,
              file_type: file.type
            }]);

          if (dbError) {
            console.error('Database insert error for file:', fileName, {
              error: dbError,
              errorMessage: dbError.message,
              details: dbError.details,
              hint: dbError.hint
            });
            throw dbError;
          }

          console.log('Database record created successfully for:', fileName);
          return { success: true, fileName: file.name };
        } catch (error) {
          console.error('Upload process failed for file:', fileName, {
            error,
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            errorStack: error instanceof Error ? error.stack : undefined,
            errorType: error instanceof Error ? error.constructor.name : typeof error
          });
          return { success: false, fileName: file.name, error };
        }
      }));

      // Check for any failures
      const failures = results.filter(r => !r.success);
      if (failures.length > 0) {
        console.error('Upload failures detected:', failures.map(f => ({
          fileName: f.fileName,
          error: f.error instanceof Error ? {
            message: f.error.message,
            stack: f.error.stack,
            type: f.error.constructor.name
          } : f.error
        })));
        const errorDetails = failures.map(f => `${f.fileName}: ${f.error instanceof Error ? f.error.message : 'Unknown error'}`).join('\n');
        throw new Error(`Failed to upload PDFs:\n${errorDetails}\nPlease try again.`);
      }

      console.log('Upload process completed successfully:', results);
      return results;
    },
    onSuccess: () => {
      console.log('Upload mutation completed successfully');
      queryClient.invalidateQueries({ queryKey: ['sops'] });
      setUploadSuccess(true);
      setUploadError(null);
      setUploading(false);
      setUploadProgress({});
      setTimeout(() => setUploadSuccess(false), 3000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: (error: Error) => {
      console.error('Upload mutation failed:', {
        error,
        message: error.message,
        stack: error.stack,
        type: error.constructor.name
      });
      setUploading(false);
      setUploadProgress({});
      setUploadError(error.message);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
  });

  const deleteSOP = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('sops')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sops'] });
    },
  });

  const updateSopOrder = useMutation({
    mutationFn: async (sops: SOP[]) => {
      const updates = sops.map((sop, index) => ({
        ...sop,
        sort_order: index + 1,
      }));

      const { error } = await supabase
        .from('sops')
        .upsert(updates, { onConflict: 'id' });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sops'] });
    }
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;
    
    const oldIndex = sops?.findIndex(sop => sop.id === active.id) ?? -1;
    const newIndex = sops?.findIndex(sop => sop.id === over.id) ?? -1;
    
    if (oldIndex === -1 || newIndex === -1 || !sops) return;
    
    const newSops = arrayMove(sops, oldIndex, newIndex);
    updateSopOrder.mutate(newSops);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      console.log('Uploading files:', fileArray.map(f => ({ name: f.name, size: f.size, type: f.type })));
      uploadPDF.mutate(fileArray);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-blue/10 rounded-lg">
            <FileText className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Standard Operating Procedures</h1>
          </div>
        </div>
      </div>
      
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-6">
        {isAdmin && (
          <div className="flex items-center space-x-4 w-full sm:w-auto">
            <button
              onClick={() => setIsAddingCategory(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FolderPlus className="-ml-1 mr-2 h-5 w-5" />
              Add Category
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={!selectedCategory}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="-ml-1 mr-2 h-5 w-5" />
              Upload PDF
            </button>
            <input
              type="file"
              accept=".pdf"
              multiple
              onChange={handleFileUpload}
              ref={fileInputRef}
              className="hidden"
            />
          </div>
        )}

        <div className="flex flex-col space-y-2">
          {uploadError && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded-md">
              {uploadError}
            </div>
          )}
          {uploadSuccess && (
            <div className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-md">
              PDFs uploaded successfully!
            </div>
          )}
          {uploading && Object.keys(uploadProgress).length > 0 && (
            <div className="space-y-2">
              {Object.entries(uploadProgress).map(([fileName, progress]) => (
                <div key={fileName} className="flex items-center space-x-2">
                  <div className="text-sm text-gray-600 truncate" style={{ maxWidth: '200px' }}>
                    {fileName}
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="text-sm text-gray-600 w-12 text-right">
                    {progress}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Back to Categories Button */}
      {selectedCategory && (
        <button
          onClick={() => {
            setSelectedCategory('');
            setShowCategoryList(true);
            queryClient.invalidateQueries({ queryKey: ['sops'] });
          }}
          className="mb-6 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back to Categories
        </button>
      )}

      {/* Categories Grid */}
      {showCategoryList && categories && categories.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const categorySOPs = sops?.filter(sop => sop.category_id === category.id) || [];
            return (
              <div
                key={category.id}
                className={`
                  relative group bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md
                  transition-all duration-200 cursor-pointer
                  ${selectedCategory === category.id ? 'ring-2 ring-indigo-500' : ''}
                `}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setShowCategoryList(false);
                  queryClient.invalidateQueries({ queryKey: ['sops', category.id] });
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="p-2 bg-indigo-50 rounded-lg">
                        {(() => {
                          const IconComponent = CATEGORY_ICONS[category.name] || HelpCircle;
                          return (
                            <IconComponent className="h-8 w-8 text-content-blue" />
                          );
                        })()}
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {category.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {categorySOPs.length} {categorySOPs.length === 1 ? 'SOP' : 'SOPs'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`
                    h-5 w-5 transform transition-all duration-200
                    ${selectedCategory === category.id ? 'text-content-blue translate-x-1' : 'text-gray-400'}
                  `} />
                </div>
                {category.description && (
                  <p className="mt-3 text-sm text-gray-500 line-clamp-2">
                    {category.description}
                  </p>
                )}
                <div className="absolute inset-0 rounded-lg border-2 border-transparent transition-all duration-200 group-hover:border-content-blue/10" />
              </div>
            );
          })}
        </div>
      )}

      {/* Add Category Form */}
      {isAddingCategory && isAdmin && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-start justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsAddingCategory(false)} />

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-medium text-gray-900">Add New Category</h3>
                <button
                  onClick={() => navigate(`/dashboard/sops/${sop.id}`)}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 rounded-md transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
          <form onSubmit={(e) => {
            e.preventDefault();
            createCategory.mutate(newCategory);
          }} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Category Name
              </label>
              <input
                type="text"
                id="name"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsAddingCategory(false)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Save
              </button>
            </div>
          </form>
          </div>
        </div>
        </div>
      )}

      {/* SOPs List */}
      {selectedCategory && !showCategoryList && (
      <div className="bg-white shadow-sm rounded-lg border border-gray-100 flex flex-col min-h-[calc(100vh-20rem)]">
        <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {categories?.find(c => c.id === selectedCategory)?.name}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {categories?.find(c => c.id === selectedCategory)?.description}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sops?.map(sop => sop.id) ?? []}
            strategy={verticalListSortingStrategy}
            disabled={!isAdmin}
          >
            <ul className="divide-y divide-gray-100">
              {sops?.map((sop) => (
                <SortableSopItem
                  key={sop.id}
                  sop={sop}
                  onDelete={(id) => {
                    if (window.confirm('Are you sure you want to delete this SOP?')) {
                      deleteSOP.mutate(id);
                    }
                  }}
                  navigate={navigate}
                  isAdmin={isAdmin}
                  categoryName={categories?.find(c => c.id === sop.category_id)?.name || 'Uncategorized'}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
        </div>
      </div>
     )}
    </div>
  );
}

export default SOPs;