import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import Stripe from 'npm:stripe@17.7.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';
import { format } from 'npm:date-fns@4.1.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')!;
const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
const stripe = new Stripe(stripeSecret, {
  appInfo: {
    name: 'Content Labs',
    version: '1.0.0',
  },
});

Deno.serve(async (req) => {
  try {
    // Handle OPTIONS request for CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, stripe-signature',
        },
      });
    }

    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // Get the signature from the header
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      console.error('No Stripe signature found in request headers');
      return new Response('No signature found', { status: 400 });
    }

    // Get the raw body
    const body = await req.text();

    // Verify the webhook signature
    let event: Stripe.Event;

    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, stripeWebhookSecret);
    } catch (error: any) {
      console.error(`Webhook signature verification failed: ${error.message}`);
      return new Response(`Webhook signature verification failed: ${error.message}`, { status: 400 });
    }

    console.log(`Received Stripe event: ${event.type}`);

    // Process the event
    if (event.type === 'customer.subscription.updated') {
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
    }

    return Response.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  try {
    console.log(`Processing subscription update for subscription ${subscription.id}`);
    
    // Check if this is a renewal by comparing the current_period_start with the previous value
    // We need to get the previous subscription data from our database
    const customerId = subscription.customer as string;
    
    // Get the user_id associated with this customer
    const { data: customerData, error: customerError } = await supabase
      .from('stripe_customers')
      .select('user_id')
      .eq('customer_id', customerId)
      .single();
    
    if (customerError) {
      console.error(`Error fetching customer data: ${customerError.message}`);
      throw customerError;
    }
    
    if (!customerData) {
      console.error(`No customer found for Stripe customer ID: ${customerId}`);
      return;
    }
    
    const userId = customerData.user_id;
    
    // Get the current subscription data from our database
    const { data: subscriptionData, error: subscriptionError } = await supabase
      .from('stripe_subscriptions')
      .select('current_period_start')
      .eq('customer_id', customerId)
      .single();
    
    if (subscriptionError) {
      console.error(`Error fetching subscription data: ${subscriptionError.message}`);
      throw subscriptionError;
    }
    
    // If we don't have subscription data yet, this might be a new subscription
    if (!subscriptionData) {
      console.log(`No existing subscription data found for customer ${customerId}`);
      return;
    }
    
    const previousPeriodStart = subscriptionData.current_period_start;
    const newPeriodStart = subscription.current_period_start;
    
    // Check if this is a renewal (new period start is greater than the previous one)
    if (newPeriodStart > previousPeriodStart) {
      console.log(`Subscription renewal detected for user ${userId}`);
      
      // Update the subscription data in our database
      const { error: updateError } = await supabase
        .from('stripe_subscriptions')
        .update({
          user_id: userId,
          current_period_start: newPeriodStart,
          current_period_end: subscription.current_period_end,
          status: subscription.status,
          cancel_at_period_end: subscription.cancel_at_period_end,
        })
        .eq('customer_id', customerId);
      
      if (updateError) {
        console.error(`Error updating subscription data: ${updateError.message}`);
        throw updateError;
      }
      
      // Reset the content strategy for the new billing period
      await resetContentStrategy(userId);
    } else {
      console.log(`Not a renewal event for subscription ${subscription.id}`);
    }
  } catch (error) {
    console.error('Error handling subscription update:', error);
    throw error;
  }
}

async function resetContentStrategy(userId: string) {
  try {
    console.log(`Resetting content strategy for user ${userId}`);
    
    // 1. Update the current strategy to set is_current = false
    const { error: updateError } = await supabase
      .from('content_strategy')
      .update({ is_current: false })
      .eq('user_id', userId)
      .eq('is_current', true);
    
    if (updateError) {
      console.error(`Error updating existing strategy: ${updateError.message}`);
      throw updateError;
    }
    
    // 2. Create a new content strategy record for the current month
    const currentMonth = format(new Date(), 'yyyy-MM');
    
    const { error: insertError } = await supabase
      .from('content_strategy')
      .insert({
        user_id: userId,
        strategy_month: currentMonth,
        is_current: true,
        generation_status: 'pending',
        overall_analysis_summary: 'Your content strategy is being generated...',
        key_performance_patterns: [],
        repeatable_content_frameworks: [],
        '30_day_strategy_recommendations': {},
        caption_and_hashtags: {},
      });
    
    if (insertError) {
      console.error(`Error creating new strategy: ${insertError.message}`);
      throw insertError;
    }

    // 3. Reset calendar generation status for the user
    const { error: calendarResetError } = await supabase
      .from('calendar_generation_status')
      .upsert({
        user_id: userId,
        status: 'pending',
        started_at: null,
        completed_at: null,
        error_message: null,
        idea_status: 'pending',
        details_status: 'pending'
      }, { onConflict: 'user_id' });

    if (calendarResetError) {
      console.error(`Error resetting calendar generation status: ${calendarResetError.message}`);
      throw calendarResetError;
    }
    
    console.log(`Successfully reset content strategy and calendar status for user ${userId}`);
    
    // 4. Reset competitor analysis status for the user
    const { error: competitorResetError } = await supabase
      .from('competitor_analysis_status')
      .upsert({
        user_id: userId,
        status: 'pending',
        started_at: null,
        completed_at: null,
        error_message: null
      }, { onConflict: 'user_id' });

    if (competitorResetError) {
      console.error(`Error resetting competitor analysis status: ${competitorResetError.message}`);
      throw competitorResetError;
    }
    
    console.log(`Successfully reset competitor analysis status for user ${userId}`);
  } catch (error) {
    console.error('Error resetting content strategy:', error);
    throw error;
  }
}