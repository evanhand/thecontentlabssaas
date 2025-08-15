import React from 'react';
import { X, CheckSquare, Save } from 'lucide-react';
import { Client } from '../types/client';

interface CompletionNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (notes: string) => void;
  client: Client | null;
}

function CompletionNotesModal({ isOpen, onClose, onConfirm, client }: CompletionNotesModalProps) {
  const [notes, setNotes] = React.useState('');

  if (!isOpen || !client) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-content-navy/50 backdrop-blur-sm">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8">
          {/* Header */}
          <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                  <CheckSquare className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Mark Client as Completed</h3>
                  <p className="text-sm text-white/80">
                    {client.full_name || client.email}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="mb-4">
              <p className="text-gray-700 mb-4">
                You're about to mark this client as completed. This will move them to the "Completed Clients" section.
                You can add optional notes about the completion below.
              </p>
              <label htmlFor="completion-notes" className="block text-sm font-medium text-gray-700 mb-2">
                Completion Notes (Optional)
              </label>
              <textarea
                id="completion-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about why this client is being marked as completed..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy resize-none"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(notes)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <Save className="h-4 w-4 mr-2" />
                Confirm Completion
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompletionNotesModal;