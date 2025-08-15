export interface Client {
  id: string;
  email: string;
  full_name: string | null;
  footage_upload_link?: string | null;
  footage_upload_enabled?: boolean;
  is_completed?: boolean;
  completion_date?: string | null;
  completion_notes?: string | null;
  tiktok_username?: string | null;
  instagram_username?: string | null;
  plan_name?: string | null;
  client_health_scores?: [{
    health_score: number;
    health_status: 'excellent' | 'good' | 'fair' | 'needs_attention';
  }];
  sort_order?: number;
  lastContentDate?: string;
  remainingDays?: number;
}