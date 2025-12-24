'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Columns, 
  Calendar, 
  Database, 
  Package,
  Users,
  LogOut
} from 'lucide-react';
import { signOut } from 'next-auth/react';

const menuItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/work', icon: CheckSquare, label: 'Work' },
  { href: '/calendar', icon: Calendar, label: 'Calendar' },
  { href: '/members', icon: Users, label: 'Members' },
  { href: '/data', icon: Database, label: 'Data' },
  { href: '/catalog', icon: Package, label: 'Catalog' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-[73px] bottom-0 left-0 z-30 w-64 bg-white border-r border-gray-200 hidden lg:block">
      <div className="flex flex-col h-full">

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        
      </div>
    </aside>
  );
}
