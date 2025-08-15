import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Eye, EyeOff, Check, ChevronLeft } from 'lucide-react';

interface LoginForm {
  email: string;
  password: string;
}

function Login() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting } 
  } = useForm<LoginForm>();
  const [error, setError] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  // Get redirect path from location state or query parameter
  const from = location.state?.from?.pathname || 
               new URLSearchParams(location.search).get('redirect') || 
               '/dashboard';

  // Handle redirection after successful authentication
  React.useEffect(() => {
    if (user && !loading) {
      console.log('User authenticated in Login component, redirecting to:', from);
      navigate(from, { replace: true });
    }
  }, [user, loading, navigate, from]);

  const onSubmit = async (data: LoginForm) => {
    try {
      setError('');
      await signIn(data.email, data.password);
      // Navigation will be handled by the useEffect above
    } catch (err) {
      setError('Failed to sign in. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      {/* Return to Home Button */}
      <Link 
        to="/" 
        className="fixed top-4 left-4 z-50 flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue/20 hover:bg-content-blue/30 rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/10"
      >
        <ChevronLeft className="h-4 w-4 mr-2" />
        Return to Home
      </Link>

      {/* Left column - Login form */}
      <div className="w-full md:w-1/2 flex flex-col justify-center p-4 md:py-12 md:px-8 relative">
        {/* Background decorative elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-content-blue/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-content-purple/20 rounded-full blur-3xl"></div>
        
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-center mb-6">
            <div className="p-2 bg-content-blue/20 rounded-lg mr-3">
              <LogIn className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white">
              Welcome back
            </h2>
          </div>
          
          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm">
              Sign in to your account to continue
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
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="appearance-none block w-full px-4 py-3 border border-gray-700 bg-gray-800 rounded-lg shadow-sm placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-content-blue focus:border-transparent transition-all duration-200 text-sm"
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
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                  Password
                </label>
                <Link to="/forgot-password" className="text-sm text-content-blue hover:text-content-blue/80">
                  Forgot password?
                </Link>
              </div>
              <div className="mt-1 relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="appearance-none block w-full px-4 py-3 border border-gray-700 bg-gray-800 rounded-lg shadow-sm placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-content-blue focus:border-transparent transition-all duration-200 text-sm"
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
                {errors.password && (
                  <p className="mt-2 text-sm text-red-400 animate-fade-in">{errors.password.message}</p>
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
                    Signing in...
                  </div>
                ) : (
                  'Sign in'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-content-blue hover:text-content-blue/80 font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right column - Features */}
      <div className="hidden md:block md:w-1/2 bg-blue-50 relative overflow-hidden h-screen">
        <div className="absolute top-40 right-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 left-20 w-80 h-80 bg-content-blue/30 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>

        <div className="flex items-center justify-center h-full p-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-content-blue/20 shadow-2xl max-w-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Unlock Your Content's Full Potential</h3>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Identify emerging trends and predict content virality</h4>
                  <p className="text-gray-700 text-sm">Leverage AI to know what will perform before you even post</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Gain deep insights into viewer behavior</h4>
                  <p className="text-gray-700 text-sm">Understand exactly when and why viewers engage or drop off</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1">
                  <Check className="h-5 w-5 text-content-blue bg-content-blue/30 rounded-full p-1" />
                </div>
                <div className="ml-3">
                  <h4 className="text-gray-900 font-medium">Get AI-driven optimization recommendations</h4>
                  <p className="text-gray-700 text-sm">Receive personalized, actionable tips to improve your content strategy</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-content-blue/20">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="flex -space-x-1">
                    <img className="h-8 w-8 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop" alt="" />
                    <img className="h-8 w-8 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop" alt="" />
                    <img className="h-8 w-8 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1888&auto=format&fit=crop" alt="" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Used by 10k+ creators</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;