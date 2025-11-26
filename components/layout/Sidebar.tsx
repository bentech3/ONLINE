'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard,
  FileText,
  CheckSquare,
  Users,
  Settings,
  BarChart3,
  PlusCircle,
  Tv,
  Clock,
  Archive
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  userRole: string;
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'PUBLISHER', 'APPROVER', 'STUDENT'],
    },
    {
      label: 'My Notices',
      href: '/dashboard/notices',
      icon: FileText,
      roles: ['ADMIN', 'PUBLISHER', 'APPROVER'],
    },
    {
      label: 'Create Notice',
      href: '/dashboard/notices/create',
      icon: PlusCircle,
      roles: ['ADMIN', 'PUBLISHER', 'APPROVER'],
    },
    {
      label: 'Pending Approvals',
      href: '/dashboard/approvals',
      icon: CheckSquare,
      roles: ['ADMIN', 'APPROVER'],
      badge: true,
    },
    {
      label: 'Analytics',
      href: '/dashboard/analytics',
      icon: BarChart3,
      roles: ['ADMIN', 'APPROVER'],
    },
    {
      label: 'User Management',
      href: '/dashboard/users',
      icon: Users,
      roles: ['ADMIN'],
    },
    {
      label: 'Archive',
      href: '/dashboard/archive',
      icon: Archive,
      roles: ['ADMIN', 'PUBLISHER'],
    },
  ];

  const quickLinks = [
    {
      label: 'View Public Board',
      href: '/notices',
      icon: FileText,
      external: false,
    },
    {
      label: 'Digital Signage',
      href: '/signage',
      icon: Tv,
      external: true,
    },
  ];

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-65px)] flex flex-col">
      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Main Menu
        </p>
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick Links Section */}
      <div className="p-4 border-t border-gray-200">
        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Quick Links
        </p>
        <div className="space-y-1">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                target={link.external ? '_blank' : undefined}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Settings */}
      <div className="p-4 border-t border-gray-200">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}