import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { supabase } from '../lib/supabase';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Lock, Check, Loader2, Upload, TrendingUp, CreditCard } from 'lucide-react';
import { SocialMediaStatsModal } from '../components/SocialMediaStatsModal';
import { resetHealthScores } from '../utils/resetHealthScores';
import { ManageSubscriptionButton } from '../components/ManageSubscriptionButton';
import { SubscriptionStatus } from '../components/SubscriptionStatus';
import { UpgradeToProButton } from '../components/UpgradeToProButton';
import { useQuery } from '@tanstack/react-query';

interface SettingsForm {
  full_name: string;
  email: string;
  current_password?: string;
  new_password?: string;
  confirm_password?: string;
  footage_upload_link?: string;
  footage_upload_enabled?: boolean;
}

function Settings() {
  const { profile, user } = useAuth();
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = React.useState('');
  const [error, setError] = React.useState('');
  const [showStatsModal, setShowStatsModal] = React.useState(false);
  const [isResetting, setIsResetting] = React.useState(false);
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<SettingsForm>({
    defaultValues: {
      full_name: profile?.full_name || '',
      email: profile?.email || '',
      footage_upload_link: profile?.footage_upload_link || '',
      footage_upload_enabled: profile?.footage_upload_enabled || false
    }
  });

  // Check subscription status
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id')
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: Boolean(user?.id)
  });

  const isStarterPlan = subscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs';

  const updateProfile = useMutation({
    mutationFn: async (data: SettingsForm) => {
      setError('');
      setSuccessMessage('');

      try {
        // Update profile information
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: data.full_name
          })
          .eq('id', user?.id);

        if (profileError) throw profileError;

        // Update password if provided
        if (data.current_password && data.new_password) {
          const { error: passwordError } = await supabase.auth.updateUser({
            password: data.new_password
          });

          if (passwordError) throw passwordError;
        }

        setSuccessMessage('Settings updated successfully');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update settings');
      }
    }
  });

  const onSubmit = (data: SettingsForm) => {
    updateProfile.mutate(data);
  };

  const handleResetHealthScores = async () => {
    if (!window.confirm('Are you sure you want to reset all health scores? This will recalculate scores for all clients.')) {
      return;
    }
    
    setIsResetting(true);
    try {
      const result = await resetHealthScores();
      if (result.success) {
        setSuccessMessage('Health scores have been reset and recalculated');
        queryClient.invalidateQueries({ queryKey: ['clients'] });
      } else {
        setError('Failed to reset health scores');
      }
    } catch (err) {
      setError('An error occurred while resetting health scores');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-content-navy/10 rounded-lg">
          <User className="h-6 w-6 text-content-navy" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600">Manage your account preferences</p>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center space-x-2 animate-fade-in">
          <Check className="h-5 w-5 text-green-500" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg animate-fade-in">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-visible">
        <form onSubmit={handleSubmit(onSubmit)} className="divide-y divide-gray-200">
          {/* Profile Section */}
          <div className="p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="full_name"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm transition-colors"
                    placeholder="Your full name"
                    {...register('full_name')}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed sm:text-sm"
                    disabled
                    {...register('email')}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Email address cannot be changed
                </p>
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div className="p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="current_password" className="block text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    id="current_password"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm transition-colors"
                    {...register('current_password')}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new_password" className="block text-sm font-medium text-gray-700">
                  New Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    id="new_password"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm transition-colors"
                    {...register('new_password', {
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                  />
                </div>
                {errors.new_password && (
                  <p className="mt-1 text-sm text-red-600">{errors.new_password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    id="confirm_password"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm transition-colors"
                    {...register('confirm_password', {
                      validate: value => !watch('new_password') || value === watch('new_password') || 'Passwords do not match'
                    })}
                  />
                </div>
                {errors.confirm_password && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirm_password.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Subscription Management Section */}
          <div className="p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Subscription Management</h2>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">Current Plan</h3>
                <SubscriptionStatus showManageButton={false} />
              </div>
              <p className="text-sm text-gray-600">
                Manage your subscription, update payment methods, or change your billing cycle.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <ManageSubscriptionButton />
                {isStarterPlan && (
                  <UpgradeToProButton message="Upgrade to Pro Plan" />
                )}
              </div>
            </div>
          </div>

          {/* Footage Upload Section (for admin only) */}
          {profile?.role === 'admin' && (
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Footage Upload Settings</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="footage_upload_link" className="block text-sm font-medium text-gray-700">
                    Footage Upload Link
                  </label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Upload className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      id="footage_upload_link"
                      className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm transition-colors"
                      placeholder="Enter footage upload link"
                      {...register('footage_upload_link')}
                    />
                  </div>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="footage_upload_enabled"
                    className="h-4 w-4 text-content-navy focus:ring-content-navy border-gray-300 rounded"
                    {...register('footage_upload_enabled')}
                  />
                  <label htmlFor="footage_upload_enabled" className="ml-2 block text-sm text-gray-900">
                    Enable footage upload button
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Admin Controls */}
          {profile?.role === 'admin' && (
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-6">Admin Controls</h2>
              <div className="space-y-4">
                <button
                  onClick={handleResetHealthScores}
                  disabled={isResetting}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 w-full justify-center"
                >
                  {isResetting ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Resetting Health Scores...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Reset All Health Scores
                    </>
                  )}
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  This will recalculate health scores for all clients using the latest metrics and scoring system.
                </p>
              </div>
            </div>
          )}

          {/* Contact Support Section */}
          <div className="p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Contact Support</h2>
            <div className="space-y-4">
              <p className="text-gray-600">
                Need help with your account or have questions about our services? Our support team is here to help.
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-content-blue/10 rounded-lg">
                    <Mail className="h-5 w-5 text-content-blue" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Email Support</h3>
                    <p className="text-sm text-gray-600">Get help from our support team</p>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3">
              <a
                href="mailto:business@thecontentlabs.io?subject=Support Request&body=Hi Content Labs Team,%0D%0A%0D%0APlease describe your issue or question below:%0D%0A%0D%0A"
                className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors shadow-sm hover:shadow-md"
              >
                <Mail className="h-4 w-4 mr-2" />
                Send Support Email
              </a>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=business@thecontentlabs.io&su=Support%20Request&body=Hi%20Content%20Labs%20Team,%0D%0A%0D%0APlease%20describe%20your%20issue%20or%20question%20below:%0D%0A%0D%0A"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors shadow-sm hover:shadow-md"
              >
                <Mail className="h-4 w-4 mr-2" />
                Send Support Email (Gmail)
              </a>
              </div>
              <p className="text-sm text-gray-500">
                We typically respond within 24 hours during business days.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="px-6 py-4 bg-gray-50 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => reset()}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy transition-colors"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* Social Media Stats Section */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-visible">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-content-navy/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-content-navy" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-gray-900">Social Media Growth</h2>
                <p className="text-sm text-gray-500">Track your follower growth across platforms</p>
              </div>
            </div>
            <button
              onClick={() => setShowStatsModal(true)}
              className="px-4 py-2 text-sm font-medium text-white bg-content-navy border border-transparent rounded-lg shadow-sm hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy transition-all duration-200"
            >
              Update Stats
            </button>
          </div>
        </div>
      </div>
    </div>

      {/* Social Media Stats Modal */}
      {showStatsModal && (
        <SocialMediaStatsModal
          isOpen={showStatsModal}
          onClose={() => setShowStatsModal(false)}
          clientId={profile?.id}
          clientName={profile?.full_name || profile?.email}
        />
      )}
    </div>
  );
}

export default Settings;