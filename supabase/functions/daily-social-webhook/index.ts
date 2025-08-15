import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

// Initialize Supabase client with environment variables
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Webhook URL to send data to
const WEBHOOK_URL = 'https://evhand.app.n8n.cloud/webhook-test/180e1bcf-0cd4-4543-9806-4a876935ef10';

Deno.serve(async (req) => {
  try {
    // This endpoint can be triggered by a scheduled job or manually
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }

    console.log('Starting daily social media webhook process');
    
    // Query for all profiles that have either TikTok or Instagram usernames
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, tiktok_username, instagram_username')
      .or('tiktok_username.not.is.null,instagram_username.not.is.null');
    
    if (error) {
      console.error('Error fetching profiles:', error.message);
      throw error;
    }
    
    console.log(`Found ${profiles?.length || 0} profiles with social media usernames`);
    
    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'No profiles with social media usernames found' 
        }),
        { 
          headers: { 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }
    
    const results = await Promise.all(profiles.map(async (profile) => {
      const userPayload = {
        timestamp: new Date().toISOString(),
        userId: profile.id,
        userName: profile.full_name || profile.email,
        tiktokUsername: profile.tiktok_username,
        instagramUsername: profile.instagram_username
      };

      try {
        console.log(`Sending webhook for user: ${profile.id}`);
        const response = await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userPayload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Webhook request failed for user ${profile.id} with status ${response.status}: ${errorText}`);
          return { userId: profile.id, success: false, error: errorText };
        }

        const responseData = await response.json();
        console.log(`Webhook response for user ${profile.id}:`, responseData);
        return { userId: profile.id, success: true, response: responseData };
      } catch (fetchError) {
        console.error(`Error sending webhook for user ${profile.id}:`, fetchError.message);
        return { userId: profile.id, success: false, error: fetchError.message };
      }
    }));

    const successfulSends = results.filter(r => r.success).length;
    const failedSends = results.filter(r => !r.success).length;

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Attempted to send webhooks for ${profiles.length} profiles. Successful: ${successfulSends}, Failed: ${failedSends}.`,
        results: results,
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { 'Content-Type': 'application/json' },
        status: 200
      }
    );
    
  } catch (error) {
    console.error('Error in daily social webhook function:', error.message);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Unknown error occurred',
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});