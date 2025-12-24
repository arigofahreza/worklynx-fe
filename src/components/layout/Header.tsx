'use client';

import { useSession } from 'next-auth/react';
import { Bell, User, LogOut, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { signOut } from 'next-auth/react';

export default function Header() {
  const { data: session } = useSession();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200/50 w-full">
      <div className="flex items-center justify-between px-6 py-3 w-full">
        {/* Left Section - Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
            W
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">WorkLynx</h1>
            <p className="text-xs text-gray-500">Project Management</p>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button className="relative p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all hover:scale-105">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 p-2 pr-3 hover:bg-gray-100 rounded-xl transition-all group"
            >
              {session?.user?.image ? (
                <Image
                  src={session.user.image}
                  alt="Profile"
                  width={36}
                  height={36}
                  className="rounded-lg ring-2 ring-gray-200 group-hover:ring-blue-500 transition-all"
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-gray-200 group-hover:ring-blue-500 transition-all">
                  {session?.user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="text-left hidden lg:block">
                <p className="text-sm font-semibold text-gray-900">
                  {session?.user?.name || 'User'}
                </p>
                <p className="text-xs text-gray-500">
                  {session?.user?.email}
                </p>
              </div>
              <ChevronDown 
                size={16} 
                className={`text-gray-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`}
              />
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 z-20 overflow-hidden">
                  {/* Profile Header */}
                  <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-sky-600">
                    <p className="text-sm font-semibold text-white">
                      {session?.user?.name}
                    </p>
                    <p className="text-xs text-blue-100">
                      {session?.user?.email}
                    </p>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    <Link
                      href="/profile"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User size={18} className="text-gray-400" />
                      <span className="font-medium">My Profile</span>
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={18} />
                      <span className="font-medium">Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
