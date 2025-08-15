import React from 'react';
import CreateUserModal from '../CreateUserModal';
import CompletionNotesModal from '../CompletionNotesModal';
import { SocialMediaStatsModal } from '../SocialMediaStatsModal';
import { TeamMemberModal } from '../TeamMemberModal';
import { UserPlus, X, ChevronRight } from 'lucide-react';
import { Client } from '../../types/client';

interface ClientModalsProps {
  showCreateModal: boolean;
  setShowCreateModal: (show: boolean) => void;
  showStatsModal: boolean;
  setShowStatsModal: (show: boolean) => void;
  selectedStatsClient: { id: string; name: string } | null;
  showCompletionModal: boolean;
  setShowCompletionModal: (show: boolean) => void;
  clientToComplete: Client | null;
  handleConfirmCompletion: (notes: string) => void;
  showAssignEditorModal: boolean;
  setShowAssignEditorModal: (show: boolean) => void;
  selectedClientId: string | null;
  editors?: any[];
  assignmentError: string | null;
  assignEditor: { mutate: (params: { editorId: string; clientId: string }) => void };
  showTeamMemberModal?: boolean;
  setShowTeamMemberModal?: (show: boolean) => void;
  selectedClientForTeamMember?: string | null;
}

export function ClientModals({
  showCreateModal,
  setShowCreateModal,
  showStatsModal,
  setShowStatsModal,
  selectedStatsClient,
  showCompletionModal,
  setShowCompletionModal,
  clientToComplete,
  handleConfirmCompletion,
  showAssignEditorModal,
  setShowAssignEditorModal,
  selectedClientId,
  editors,
  assignmentError,
  assignEditor,
  showTeamMemberModal,
  setShowTeamMemberModal,
  selectedClientForTeamMember
}: ClientModalsProps) {
  return (
    <>
      {/* Create Client Modal */}
      {showCreateModal && (
        <CreateUserModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            // Success callback
          }}
        />
      )}

      {/* Social Media Stats Modal */}
      {showStatsModal && selectedStatsClient && (
        <SocialMediaStatsModal
          isOpen={showStatsModal}
          onClose={() => {
            setShowStatsModal(false);
            setShowStatsModal(null);
          }}
          clientId={selectedStatsClient.id}
          clientName={selectedStatsClient.name}
        />
      )}

      {/* Completion Notes Modal */}
      {showCompletionModal && (
        <CompletionNotesModal
          isOpen={showCompletionModal}
          onClose={() => {
            setShowCompletionModal(false);
            setShowCompletionModal(null);
          }}
          onConfirm={handleConfirmCompletion}
          client={clientToComplete}
        />
      )}

      {/* Team Member Modal */}
      {showTeamMemberModal && selectedClientForTeamMember && setShowTeamMemberModal && (
        <TeamMemberModal
          isOpen={showTeamMemberModal}
          onClose={() => {
            setShowTeamMemberModal(false);
            setShowTeamMemberModal(null);
          }}
          onSuccess={() => {
            // Success callback
          }}
          clientId={selectedClientForTeamMember}
        />
      )}

      {/* Editor Assignment Modal */}
      {showAssignEditorModal && selectedClientId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-content-navy/60 backdrop-blur-md">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
              <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3 relative z-10">
                    <div className="p-2 bg-white/10 backdrop-blur-sm rounded-lg">
                      <UserPlus className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Assign Editor</h3>
                      <p className="text-sm text-white/80">Select an editor to assign to this client</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowAssignEditorModal(false);
                      setShowAssignEditorModal(null);
                    }}
                    className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors relative z-10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 bg-gradient-to-br from-gray-50 to-white">
                {assignmentError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm animate-fade-in">
                    {assignmentError}
                  </div>
                )}
                <div className="space-y-4">
                  {editors?.map((editor) => (
                    <button
                      key={editor.id}
                      onClick={() => assignEditor.mutate({ 
                        editorId: editor.id,
                        clientId: selectedClientId
                      })}
                      className="w-full flex items-center p-4 bg-white border border-gray-200 hover:border-content-navy/30 rounded-xl transition-all duration-200 hover:shadow-lg group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-content-navy/[0.02] to-content-navy/[0.01] opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                      <div className="h-12 w-12 rounded-xl bg-content-navy/10 flex items-center justify-center mr-4 group-hover:scale-105 transition-transform duration-200">
                        <span className="text-content-navy font-medium">
                          {editor.full_name?.[0] || editor.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-medium text-gray-900 group-hover:text-content-navy transition-colors">
                          {editor.full_name || 'Unnamed Editor'}
                        </div>
                        <div className="text-sm text-gray-500">{editor.email}</div>
                      </div>
                      <div className="ml-4">
                        <div className="p-2 text-content-navy/30 group-hover:text-content-navy/60 transition-colors">
                          <ChevronRight className="h-5 w-5" />
                        </div>
                      </div>
                    </button>
                  ))}
                  {editors?.length === 0 && (
                    <div className="text-center py-12 px-6 bg-gray-50 rounded-xl border border-gray-200">
                      <UserPlus className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <h3 className="text-base font-medium text-gray-900 mb-1">No Editors Available</h3>
                      <p className="text-sm text-gray-500">
                        Create an editor first before assigning them to clients.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}