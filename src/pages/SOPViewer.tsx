import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { FileText, ChevronLeft, ExternalLink, X } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';

// Set worker URL for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

function SOPViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [numPages, setNumPages] = React.useState<number | null>(null);
  const [pageNumber, setPageNumber] = React.useState(1);
  const [pdfError, setPdfError] = React.useState<string | null>(null);

  const { data: sop } = useQuery({
    queryKey: ['sop', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sops')
        .select(`
          *,
          category:sop_categories(name)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: Boolean(id)
  });

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
    setPdfError(null);
  };

  const onDocumentLoadError = (error: Error) => {
    setPdfError('Failed to load PDF. Please try opening it in a new tab.');
    console.error('PDF Load Error:', error);
  };

  if (!sop) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-content-navy"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/sops')}
            className="p-2 text-content-navy hover:bg-content-navy/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-content-navy/10 rounded-lg">
              <FileText className="h-6 w-6 text-content-navy" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{sop.title}</h1>
              <p className="text-sm text-gray-600">
                {sop.category?.name || 'Uncategorized'}
              </p>
            </div>
          </div>
        </div>
        <a
          href={sop.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-content-navy rounded-lg hover:bg-content-navy/90 transition-colors"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Open in New Tab
        </a>
      </div>

      {/* PDF Viewer */}
      <div className="bg-gray-100 rounded-xl p-8">
        {pdfError ? (
          <div className="text-red-600 bg-red-50 p-4 rounded-md">
            {pdfError}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Document
              file={sop.file_url}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              className="mx-auto"
            >
              <Page
                pageNumber={pageNumber}
                width={Math.min(window.innerWidth * 0.7, 1000)}
                scale={1}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="mx-auto shadow-xl bg-white rounded-lg"
              />
            </Document>

            {numPages && (
              <div className="mt-6 flex items-center justify-center space-x-4">
                <button
                  onClick={() => setPageNumber(page => Math.max(1, page - 1))}
                  disabled={pageNumber <= 1}
                  className="px-4 py-2 text-sm font-medium text-white bg-content-navy hover:bg-content-navy/90 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md"
                >
                  Previous
                </button>
                <span className="text-sm font-medium text-content-navy bg-content-navy/5 px-4 py-2 rounded-lg">
                  Page {pageNumber} of {numPages}
                </span>
                <button
                  onClick={() => setPageNumber(page => Math.min(numPages, page + 1))}
                  disabled={pageNumber >= numPages}
                  className="px-4 py-2 text-sm font-medium text-white bg-content-navy hover:bg-content-navy/90 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SOPViewer;