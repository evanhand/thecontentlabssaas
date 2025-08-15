import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProfileFetching, setIsProfileFetching] = useState(false);
  const [lastFetchedUserId, setLastFetchedUserId] = useState<string | null>(null);

  // Define signOut function first so it can be used in fetchProfile
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Sign out error:', errorMessage);
      // Force redirect even if sign out fails
      setUser(null);
      setProfile(null);
      setLoading(false);
      window.location.href = '/login';
    }
  };

  // Use React.useCallback to memoize the fetchProfile function
  const fetchProfile = React.useCallback(async (userId: string) => {
    try {
      // Prevent concurrent fetches
      if (isProfileFetching) return;

      // Skip if we've already fetched this user's profile
      if (lastFetchedUserId === userId) {
        console.log('Skipping duplicate profile fetch for user:', userId);
        return;
      }

      setIsProfileFetching(true);
      console.log('Fetching profile for user:', userId);
      setLoading(true);
      setLastFetchedUserId(userId);

      // Add timeout and better error handling
      const { data, error: userError } = await supabase.auth.getUser();

      if (userError) {
        console.error('Error fetching user:', userError.message);
        // If it's a network error, don't sign out immediately
        if (userError.message.includes('Failed to fetch') || userError.message.includes('timeout')) {
          setIsProfileFetching(false);
          setLoading(false);
          return;
        }
        setIsProfileFetching(false);
        setLoading(false);
        return;
      }

      const user = data?.user;
      if (!user) {
        console.error('No user found');
        setIsProfileFetching(false);
        setLoading(false);
        return;
      }

      // Get profile with better error handling
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('id, email, full_name, role')
        .eq('id', userId)
        .maybeSingle();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          // Profile doesn't exist, handle this case
          console.error('Profile does not exist - forcing setup wizard flow');
        } else {
          console.error('Error fetching profile:', fetchError.message);
          // Don't sign out on network errors, just set loading to false
          setIsProfileFetching(false);
          setLoading(false);
          return;
        }
      }

      setProfile(existingProfile);
      
      // Check if user needs to complete setup wizard
      // Finally set loading to false after all checks are complete
      setIsProfileFetching(false);
      setLoading(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error fetching profile:', errorMessage);
      
      // Only sign out on authentication-related errors, not network errors
      if (error instanceof Error && (
        errorMessage.includes('Permission denied') || 
        errorMessage.includes('not found') ||
        errorMessage.includes('violates') ||
        errorMessage.includes('JWT') ||
        errorMessage.includes('Invalid JWT') ||
        errorMessage.includes('Refresh Token Not Found')
      )) {
        await signOut();
      } else if (errorMessage.includes('Failed to fetch') || errorMessage.includes('timeout')) {
        // For network errors, just set loading to false and don't sign out
        console.warn('Network error detected, not signing out user');
        setIsProfileFetching(false);
        setLoading(false);
      } else {
        // For other errors, set loading to false
        setIsProfileFetching(false);
        setLoading(false);
      }
    }
  }, [isProfileFetching, lastFetchedUserId]); // Only depend on isProfileFetching and lastFetchedUserId

  // Initial auth setup and listener
  useEffect(() => {
    // Add error handling for initial session fetch
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (error) {
          console.error('Error getting initial session:', error.message);
          setLoading(false);
          return;
        }
        
        setUser(session?.user ?? null);
        // Don't call fetchProfile here, let the user effect handle it
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle user changes and reset states
  useEffect(() => {
    const newUser = user;
    
    // Reset lastFetchedUserId when user changes to force a new profile fetch
    if (newUser?.id !== lastFetchedUserId) {
      setLastFetchedUserId(null);
    }
  }, [user?.id]);

  // Handle profile fetching when user changes
  useEffect(() => {
    if (user) {
      fetchProfile(user.id);
    } else {
      // Reset states when user is null (logged out)
      setProfile(null);
      setLastFetchedUserId(null);
      setLoading(false);
    }
  }, [user, fetchProfile]);

  // Fallback to re-fetch session if user is null but not explicitly loading
  // This helps catch transient null states during navigation
  useEffect(() => {
    if (!user && !loading && !isProfileFetching) {
      console.log('Attempting to re-fetch session as user is null and not loading.');
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
          console.error('Error re-fetching session in fallback:', error.message);
        } else if (session) {
          console.log('Fallback session re-fetched successfully.');
          setUser(session.user);
          // Trigger profile fetch
          setLastFetchedUserId(null); // Force re-fetch profile
        }
      });
    }
  }, [user, loading, isProfileFetching]); // Depend on user, loading, isProfileFetching

  const signIn = async (email: string, password: string) => {
    console.group('Sign In Process');
    console.log('Attempting sign in for user:', email);
    setLoading(true); 
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      console.log('Sign in result:', { success: !error, userId: data?.user?.id });
      
      if (error) {
        setLoading(false);
        // Provide more user-friendly error messages
        if (error.message.includes('Failed to fetch')) {
          throw new Error('Unable to connect to the server. Please check your internet connection and try again.');
        }
        throw error;
      }
      
      // Explicitly set the user to ensure immediate state update
      if (data?.user) {
        setUser(data.user);
        // Reset lastFetchedUserId to force a fresh profile fetch
        setLastFetchedUserId(null);
        
        // Invalidate any cached queries related to user data
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-status'] });
        queryClient.invalidateQueries({ queryKey: ['subscription-status'] });
      }
      
      console.groupEnd();
      // Loading will be set to false after profile is fetched
      
      // Don't navigate here - let ProtectedRoute handle all post-login navigation
      // based on subscription status and onboarding completion
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Sign in error:', errorMessage);
      setLoading(false);
      throw error;
    } finally {
      console.groupEnd();
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    console.group('Sign Up Process');
    console.log('Starting sign up for:', email);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      });

      if (error) {
        setLoading(false);
        throw error;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Sign up error:', errorMessage);
      console.groupEnd();
      setLoading(false);
      throw error;
    }
  };

  const value = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}