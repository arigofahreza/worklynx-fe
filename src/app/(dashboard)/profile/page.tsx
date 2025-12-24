'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Mail, Calendar, Shield, Building, Briefcase, MapPin, Clock, Phone, User as UserIcon } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface UserProfile {
  id: number;
  email: string;
  name: string;
  position?: string;
  department?: string;
  phone_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await apiClient.get('/users/me');
      setUserProfile(response.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPosition = (text: string | undefined) => {
    if (!text) return 'N/A';
    return text.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="max-w-4xl mx-auto">
        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          {/* Cover Image */}
          <div className="h-32 bg-gradient-to-r from-blue-600 to-sky-600 relative">
            <div className="absolute inset-0 bg-black/10"></div>
          </div>

          {/* Profile Section */}
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-16 relative">
              {/* Avatar */}
              <div className="relative">
                {session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt="Profile"
                    width={128}
                    height={128}
                    className="rounded-2xl ring-4 ring-white shadow-xl"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-2xl ring-4 ring-white shadow-xl bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white font-bold text-5xl">
                    {session?.user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full ring-4 ring-white"></div>
              </div>

              {/* Name and Role */}
              <div className="flex-1 pt-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {userProfile?.name || session?.user?.name}
                </h1>
                <div className="flex flex-wrap gap-2">
                  {userProfile?.position && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                      {formatPosition(userProfile.position)}
                    </span>
                  )}
                  {userProfile?.department && (
                    <span className="px-3 py-1 bg-sky-100 text-sky-700 rounded-lg text-sm font-medium">
                      {formatPosition(userProfile.department)}
                    </span>
                  )}
                  {userProfile?.is_active && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Active
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Account Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Shield className="text-blue-600" size={24} />
              Account Information
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <UserIcon className="text-gray-400 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">User ID</p>
                  <p className="text-sm text-gray-900 font-medium">{userProfile?.id}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <Mail className="text-gray-400 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Email Address</p>
                  <p className="text-sm text-gray-900 font-medium">{userProfile?.email || session?.user?.email}</p>
                  <p className="text-xs text-green-600 mt-1">✓ Verified via Google</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <Calendar className="text-gray-400 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Member Since</p>
                  <p className="text-sm text-gray-900 font-medium">
                    {formatDate(userProfile?.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <Clock className="text-gray-400 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Last Updated</p>
                  <p className="text-sm text-gray-900 font-medium">
                    {formatDate(userProfile?.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Work Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Briefcase className="text-blue-600" size={24} />
              Work Details
            </h2>
            <div className="space-y-4">
              {userProfile?.position && (
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <Briefcase className="text-gray-400 mt-1" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 font-medium mb-1">Position</p>
                    <p className="text-sm text-gray-900 font-medium">
                      {formatPosition(userProfile.position)}
                    </p>
                  </div>
                </div>
              )}

              {userProfile?.department && (
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <Building className="text-gray-400 mt-1" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 font-medium mb-1">Department</p>
                    <p className="text-sm text-gray-900 font-medium">
                      {formatPosition(userProfile.department)}
                    </p>
                  </div>
                </div>
              )}

              {userProfile?.phone_number && (
                <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <Phone className="text-gray-400 mt-1" size={20} />
                  <div>
                    <p className="text-xs text-gray-500 font-medium mb-1">Phone Number</p>
                    <p className="text-sm text-gray-900 font-medium">
                      {userProfile.phone_number}
                    </p>
                  </div>
                </div>
              )}

              {!userProfile?.position && !userProfile?.department && !userProfile?.phone_number && (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-sm">No work details available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notice Card */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex gap-3">
            <Shield className="text-blue-600 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Google Account Authentication
              </h3>
              <p className="text-sm text-blue-700 leading-relaxed">
                Your profile is linked to your Google account. Profile information such as name, email, 
                and photo are managed through your Google account settings. To update these details, 
                please visit your <a href="https://myaccount.google.com" target="_blank" rel="noopener noreferrer" className="underline font-medium hover:text-blue-900">Google Account Settings</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
