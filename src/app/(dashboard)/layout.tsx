'use client';

import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { redirect } from 'next/navigation';
import { tokenManager } from '@/lib/tokenManager';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  // Initialize token manager
  useEffect(() => {
    if (session?.accessToken) {
      // Sync session token to localStorage for consistency
      localStorage.setItem('access_token', session.accessToken);
      
      // Start auto-refresh for JWT tokens
      tokenManager.startAutoRefresh(3600); // Default to 1 hour
      
      console.log('✅ Token synced and auto-refresh started');
    }

    return () => {
      tokenManager.stopAutoRefresh();
    };
  }, [session?.accessToken]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 lg:ml-64 overflow-y-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
