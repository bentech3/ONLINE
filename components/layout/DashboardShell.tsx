'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface DashboardShellProps {
  children: ReactNode;
  userRole: string;
}

export function DashboardShell({ children, userRole }: DashboardShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-65px)]">
      <Sidebar userRole={userRole} />
      <main className="flex-1 p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
}