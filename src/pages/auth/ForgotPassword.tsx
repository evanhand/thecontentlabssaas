import React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase';
import { Mail, ArrowLeft, Check, ChevronLeft } from 'lucide-react';

interface ForgotPasswordForm {
  email: string;
}

function ForgotPassword() {
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [error, setError] = React.useState('');
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting },
    getValues
  } = useForm<ForgotPasswordForm>();

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      setError('');
      
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
      
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        {/* Return to Login Button */}
        <Link 
          to="/login" 
          className="fixed top-4 left-4 z-50 flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue/20 hover:bg-content-blue/30 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/10"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Link>

        <div className="w-full md:w-1/2 flex flex-col justify-center p-4 md:py-12 md:px-8 relative">
          {/* Background decorative elements */}
          <div className="absolute top-20 right-20 w-64 h-64 bg-content-blue/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-content-purple/20 rounded-full blur-3xl"></div>
          
          <div className="mx-auto w-full max-w-md text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="p-3 bg-green-500/20 rounded-full">
                <Check className="h-8 w-8 text-green-400" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-4">
              Check your email
            </h2>
            
            <p className="text-gray-400 text-sm mb-6">
              We've sent a password reset link to <strong className="text-white">{getValues('email')}</strong>
            </p>
            
            <p className="text-gray-400 text-sm mb-8">
              Click the link in the email to reset your password. If you don't see the email, check your spam folder.
            </p>

            <div className="space-y-4">
              <Link
                to="/login"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-200"
              >
                Back to Login
              </Link>
              
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setError('');
                }}
                className="w-full text-sm text-content-blue hover:text-content-blue/80 transition-colors"
              >
                Try a different email address
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      {/* Return to Login Button */}
      <Link 
        to="/login" 
        className="fixed top-4 left-4 z-50 flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue/20 hover:bg-content-blue/30 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/10"
      >
        <ChevronLeft className="h-4 w-4 mr-2" />
        Back to Login
      </Link>

      {/* Left column - Forgot password form */}
      <div className="w-full md:w-1/2 flex flex-col justify-center p-4 md:py-12 md:px-8 relative">
        {/* Background decorative elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-content-blue/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-content-purple/20 rounded-full blur-3xl"></div>
        
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-center mb-6">
            <div className="p-2 bg-content-blue/20 rounded-lg mr-3">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white">
              Reset your password
            </h2>
          </div>
          
          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm">
              Enter your email address and we'll send you a link to reset your password
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-900/30 border border-red-800/50 text-red-200 px-4 py-3 rounded-md text-sm animate-fade-in">
              {error}
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                Email address
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-700 bg-gray-800 rounded-lg shadow-sm placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-content-blue focus:border-transparent transition-all duration-200 text-sm"
                  placeholder="you@example.com"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-400 animate-fade-in">{errors.email.message}</p>
                )}
              </div>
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
                    Sending reset link...
                  </div>
                ) : (
                  'Send reset link'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Remember your password?{' '}
              <Link to="/login" className="text-content-blue hover:text-content-blue/80 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right column - Info */}
      <div className="hidden md:block md:w-1/2 bg-blue-50 relative overflow-hidden h-screen">
        <div className="absolute top-40 right-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 left-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>

        <div className="flex items-center justify-center h-full p-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-content-blue/20 shadow-2xl max-w-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Secure Password Reset</h3>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Secure email verification</h4>
                  <p className="text-gray-700 text-sm">We'll send a secure link to your email address</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">One-time use link</h4>
                  <p className="text-gray-700 text-sm">The reset link expires after use for your security</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Quick and easy process</h4>
                  <p className="text-gray-700 text-sm">Reset your password in just a few clicks</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;