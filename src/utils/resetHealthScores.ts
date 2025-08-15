import { supabase } from '../lib/supabase';

export async function resetHealthScores() {
  try {
    // Delete all existing health scores
    const { error: deleteError } = await supabase
      .from('client_health_scores')
      .delete()
      .neq('client_id', '00000000-0000-0000-0000-000000000000');
    
    if (deleteError) throw deleteError;

    // Get all clients
    const { data: clients, error: clientError } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'client');

    if (clientError) throw clientError;

    // Recalculate health scores for each client
    for (const client of clients) {
      const { error: updateError } = await supabase
        .rpc('update_client_health_score', {
          p_client_id: client.id
        });
      
      if (updateError) throw updateError;
    }

    return { success: true };
  } catch (error) {
    console.error('Error resetting health scores:', error);
    return { success: false, error };
  }
}