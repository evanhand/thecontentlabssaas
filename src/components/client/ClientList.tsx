import React from 'react';
import SortableClientCard from './SortableClientCard';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Client } from '../../types/client';

interface ClientListProps {
  clients: Client[];
  profile: any;
  editorAssignments: any[];
  socialMediaStats: Record<string, number>;
  navigate: (path: string) => void;
  editingClientId: string | null;
  editingName: string;
  editingTiktokUsername: string;
  editingInstagramUsername: string;
  onEdit: (id: string, name: string, tiktok_username?: string, instagram_username?: string) => void;
  editingUploadLink: string | null;
  setEditingUploadLink: (id: string | null) => void;
  updateFootageUpload: { mutate: (params: { clientId: string; link: string | null; enabled?: boolean }) => void };
  onOpenStatsModal: (client: { id: string; name: string }) => void;
  onDelete: (client: Client) => void;
  setSelectedClientId: (id: string | null) => void;
  setShowAssignEditorModal: (show: boolean) => void;
  onMarkCompleted: (client: Client) => void;
  onReactivateClient: (client: Client) => void;
  onViewRoadmap: (id: string) => void;
  onViewIdeas: (id: string) => void;
  onViewContent: (id: string) => void;
  onViewOnboarding: (id: string) => void;
  contentExpiration?: Record<string, { last_content_date: string; remaining_days: number }>;
  onDragEnd: (event: DragEndEvent) => void;
  onSendOnboardingData: (clientId: string) => void;
}

export function ClientList({
  clients,
  profile,
  editorAssignments,
  socialMediaStats,
  navigate,
  editingClientId,
  editingName,
  editingTiktokUsername,
  editingInstagramUsername,
  onEdit,
  editingUploadLink,
  setEditingUploadLink,
  updateFootageUpload,
  onOpenStatsModal,
  onDelete,
  setSelectedClientId,
  setShowAssignEditorModal,
  onMarkCompleted,
  onReactivateClient,
  onViewRoadmap,
  onViewIdeas,
  onViewContent,
  onViewOnboarding,
  contentExpiration,
  onDragEnd,
  onSendOnboardingData,
}: ClientListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext 
        items={clients.map(client => client.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {clients.map((client) => (
            <SortableClientCard
              key={client.id}
              client={client}
              profile={profile}
              setSelectedClientId={setSelectedClientId}
              setShowAssignEditorModal={setShowAssignEditorModal}
              navigate={navigate}
              onViewIdeas={onViewIdeas}
              onViewContent={onViewContent}
              onViewOnboarding={onViewOnboarding}
              onMarkCompleted={onMarkCompleted}
              onReactivateClient={onReactivateClient}
              onViewRoadmap={onViewRoadmap}
              editingClientId={editingClientId}
              editingName={editingName}
              editingTiktokUsername={editingTiktokUsername}
              editingInstagramUsername={editingInstagramUsername}
              onEdit={onEdit}
              editingUploadLink={editingUploadLink}
              setEditingUploadLink={setEditingUploadLink}
              updateFootageUpload={updateFootageUpload}
              editorAssignments={editorAssignments}
              totalFollowersGained={typeof socialMediaStats?.[client.id] === 'number' ? socialMediaStats[client.id] : 0}
              onOpenStatsModal={onOpenStatsModal}
              onDelete={onDelete}
              contentExpiration={contentExpiration?.[client.id]}
              onSendOnboardingData={() => onSendOnboardingData(client.id)}
              navigate={navigate}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}