import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase';
import { Lock, Eye, EyeOff, Check, AlertTriangle } from 'lucide-react';

interface ResetPasswordForm {
  password: string;
  confirmPassword: string;
}

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = React.useState('');
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting },
    watch
  } = useForm<ResetPasswordForm>();

  const password = watch('password');

  // Check if we have the required tokens from the URL
  const accessToken = searchParams.get('access_token');
  const refreshToken = searchParams.get('refresh_token');

  React.useEffect(() => {
    // If we have tokens, set the session
    if (accessToken && refreshToken) {
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    }
  }, [accessToken, refreshToken]);

  const onSubmit = async (data: ResetPasswordForm) => {
    try {
      setError('');
      
      if (data.password !== data.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: data.password
      });

      if (error) throw error;
      
      setIsSuccess(true);
      
      // Redirect to login after a short delay
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    }
  };

  if (!accessToken || !refreshToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-full max-w-md p-8 text-center">
          <div className="flex items-center justify-center mb-6">
            <div className="p-3 bg-red-500/20 rounded-full">
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-4">
            Invalid Reset Link
          </h2>
          
          <p className="text-gray-400 text-sm mb-8">
            This password reset link is invalid or has expired. Please request a new password reset.
          </p>

          <button
            onClick={() => navigate('/forgot-password')}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-200"
          >
            Request New Reset Link
          </button>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="w-full max-w-md p-8 text-center">
          <div className="flex items-center justify-center mb-6">
            <div className="p-3 bg-green-500/20 rounded-full">
              <Check className="h-8 w-8 text-green-400" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-4">
            Password Reset Successful
          </h2>
          
          <p className="text-gray-400 text-sm mb-8">
            Your password has been successfully reset. You will be redirected to the login page shortly.
          </p>

          <button
            onClick={() => navigate('/login')}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-200"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full md:w-1/2 flex flex-col justify-center p-4 md:py-12 md:px-8 relative">
        {/* Background decorative elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-content-blue/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-content-purple/20 rounded-full blur-3xl"></div>
        
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-center mb-6">
            <div className="p-2 bg-content-blue/20 rounded-lg mr-3">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white">
              Set new password
            </h2>
          </div>
          
          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm">
              Enter your new password below
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-900/30 border border-red-800/50 text-red-200 px-4 py-3 rounded-md text-sm animate-fade-in">
              {error}
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                New Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-700 bg-gray-800 rounded-lg shadow-sm placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-content-blue focus:border-transparent transition-all duration-200 text-sm"
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-400 animate-fade-in">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">
                Confirm New Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-700 bg-gray-800 rounded-lg shadow-sm placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-content-blue focus:border-transparent transition-all duration-200 text-sm"
                  placeholder="••••••••"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: value => value === password || 'Passwords do not match'
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-400 animate-fade-in">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Updating password...
                  </div>
                ) : (
                  'Update password'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right column - Info */}
      <div className="hidden md:block md:w-1/2 bg-blue-50 relative overflow-hidden h-screen">
        <div className="absolute top-40 right-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 left-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>

        <div className="flex items-center justify-center h-full p-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-content-blue/20 shadow-2xl max-w-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Almost there!</h3>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Choose a strong password</h4>
                  <p className="text-gray-700 text-sm">Use at least 6 characters for better security</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Secure and encrypted</h4>
                  <p className="text-gray-700 text-sm">Your password is encrypted and stored securely</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Instant access</h4>
                  <p className="text-gray-700 text-sm">Sign in immediately after resetting your password</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;