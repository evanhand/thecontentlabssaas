import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { X, Mail, User, Lock, Loader2, UserX, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';

interface TeamMemberForm {
  email: string;
  password: string;
  fullName: string;
  accessLevel: 'viewer' | 'editor'
}

interface TeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clientId: string;
}

export function TeamMemberModal({ isOpen, onClose, onSuccess, clientId }: TeamMemberModalProps) {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<TeamMemberForm>();
  const [error, setError] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showAddForm, setShowAddForm] = React.useState(false);

  // Fetch existing team members
  const { data: teamMembers } = useQuery({
    queryKey: ['team-members', clientId],
    queryFn: async () => {
      const { data } = await supabase
        .from('team_member_access')
        .select(`
          id,
          team_member:profiles!team_member_access_team_member_id_fkey(
            id,
            email,
            full_name,
            role
          ),
          access_level
        `)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });
      return data;
    },
    enabled: Boolean(clientId)
  });

  const removeTeamMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from('team_member_access')
        .delete()
        .eq('id', memberId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members', clientId] });
      onSuccess();
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'Failed to remove team member');
    }
  });

  const onSubmit = async (data: TeamMemberForm) => {
    try {
      setError('');

      // First check if user already exists
      // Check profiles table
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('email', data.email)
        .single();

      let userId;

      if (existingProfile) {
        // If user exists in either system with a different role, show error
        if (existingProfile.role !== 'team_member') {
          throw new Error('This email is already registered with a different role.');
        }
        
        // Use existing user ID if available
        userId = existingProfile.id;
      } else {
        // Store current admin session
        const { data: currentSession } = await supabase.auth.getSession();

        // Create new user account
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              full_name: data.fullName,
              email: data.email,
              role: 'team_member'
            },
            emailConfirm: false
          }
        });

        if (signUpError) throw signUpError;
        if (!authData.user) throw new Error('Failed to create user');
        
        // Create profile record
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: authData.user.id,
              email: data.email,
              full_name: data.fullName,
              role: 'team_member'
            }
          ]);

        if (profileError) throw profileError;
        userId = authData.user.id;

        // Restore admin session
        if (currentSession?.session) {
          await supabase.auth.setSession(currentSession.session);
        }
      }

      // Create team member access record
      const { error: accessError } = await supabase
        .from('team_member_access')
        .insert([
          {
            team_member_id: userId,
            client_id: clientId,
            access_level: data.accessLevel,
            created_by: profile?.id
          }
        ]);

      if (accessError) throw accessError;

      reset();
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create team member account';
      if (errorMessage.includes('duplicate key value violates unique constraint')) {
        setError('This team member is already assigned to this client');
      } else {
        setError(errorMessage);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-500/50 backdrop-blur-sm">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8">
          {/* Header */}
          <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white">Team Members</h3>
                <p className="text-sm text-white/80">Manage team access and permissions</p>
              </div>
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Existing Team Members List */}
            {teamMembers && teamMembers.length > 0 ? (
              <div className="mb-6 space-y-4">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div>
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-content-navy/10 flex items-center justify-center">
                          <span className="text-content-navy font-medium">
                            {member.team_member.full_name?.[0] || member.team_member.email[0].toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {member.team_member.full_name || 'Unnamed Member'}
                          </h4>
                          <p className="text-sm text-gray-500">{member.team_member.email}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center space-x-4 text-sm">
                        <span className={`
                          px-2 py-1 rounded-full text-xs font-medium
                          ${member.access_level === 'editor' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}
                        `}>
                          {member.access_level}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to remove ${member.team_member.full_name || 'this team member'}? This action cannot be undone.`)) {
                          removeTeamMember.mutate(member.id);
                        }
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove team member"
                    >
                      <UserX className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 mb-6">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <h3 className="text-lg font-medium text-gray-900">No team members yet</h3>
                <p className="text-sm text-gray-500">Add team members to manage access</p>
              </div>
            )}

            {/* Add Member Button */}
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy"
              >
                <User className="h-5 w-5 mr-2" />
                Add New Team Member
              </button>
            ) : (<>
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm animate-fade-in">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="fullName"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm"
                    placeholder="Enter team member's name"
                    {...register('fullName', { required: 'Full name is required' })}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1.5 text-sm text-red-600">{errors.fullName.message}</p>
                )}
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
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm"
                    placeholder="team.member@example.com"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Initial Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    className="block w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="accessLevel" className="block text-sm font-medium text-gray-700">
                  Access Level
                </label>
                <select
                  id="accessLevel"
                  className="mt-1 block w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-content-navy sm:text-sm"
                  {...register('accessLevel', { required: 'Access level is required' })}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                      Creating...
                    </>
                  ) : (
                    'Create Team Member'
                  )}
                </button>
              </div>
              </form>
            </>)}
          </div>
        </div>
      </div>
    </div>
  );
}