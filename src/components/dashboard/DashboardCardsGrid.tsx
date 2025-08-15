import React from 'react';
import { ContentScheduleSection } from './ContentScheduleSection';
import { EducationResourcesSection } from './EducationResourcesSection';
import { FeaturedToolsSection } from './FeaturedToolsSection';
import { FollowerGrowthSection } from './FollowerGrowthSection';
import { ChemistAISection } from './ChemistAISection';
import { ContentIdeasSection } from './ContentIdeasSection';

interface DashboardCardsGridProps {
  profile: any;
  clientId?: string | null;
  socialMediaStats?: Array<{
    platform: string;
    clientId: string;
    starting: number;
    current: number;
    followerChange: number;
  }>;
  isStarterPlan: boolean;
}

export function DashboardCardsGrid({ profile, clientId, socialMediaStats, isStarterPlan }: DashboardCardsGridProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* Main Column - 2/3 width on large screens */}
      <div className="lg:col-span-2 space-y-4 sm:space-y-6">
        {/* Content Schedule Section */}
        <ContentScheduleSection profile={profile} clientId={clientId} isStarterPlan={isStarterPlan} />
        
        {/* Chemist AI Section */}
        <ChemistAISection isStarterPlan={isStarterPlan} />
        
        {/* Featured Tools Section */}
        <FeaturedToolsSection />
      </div>
      
      {/* Side Column - 1/3 width on large screens */}
      <div className="space-y-4 sm:space-y-6">
        {/* Content Ideas Section */}
        <ContentIdeasSection profile={profile} clientId={clientId} isStarterPlan={isStarterPlan} />
        
        {/* Education Resources Section */}
        <EducationResourcesSection />
        
        {/* Follower Growth Section - only show if there are stats */}
        {socialMediaStats && socialMediaStats.length > 0 && (
          <FollowerGrowthSection stats={socialMediaStats} isStarterPlan={isStarterPlan} />
        )}
      </div>
    </div>
  );
}