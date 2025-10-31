
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { UserNav } from '@/components/user-nav';
import {
  BookUser,
  LayoutDashboard,
  Settings,
  Bot,
  TrendingUp,
  Users,
  UsersRound,
  Loader2,
  CalendarCheck,
  Wallet,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import type { Employee } from '@/lib/types';
import { doc } from 'firebase/firestore';

type UserRole = 'Management Admin' | 'HR Recruiter' | 'Senior Manager' | 'Employee' | 'Candidate';

const allNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['Management Admin', 'Senior Manager', 'HR Recruiter', 'Employee'] },
  { href: '/dashboard/recruitment', icon: UsersRound, label: 'Recruitment', roles: ['Management Admin', 'HR Recruiter'] },
  { href: '/dashboard/screening', icon: Bot, label: 'Screening', roles: ['Management Admin', 'HR Recruiter', 'Candidate'] },
  { href: '/dashboard/attendance', icon: CalendarCheck, label: 'Attendance', roles: ['Management Admin', 'HR Recruiter', 'Senior Manager', 'Employee'] },
  { href: '/dashboard/performance', icon: TrendingUp, label: 'Performance', roles: ['Management Admin', 'Senior Manager', 'Employee'] },
  { href: '/dashboard/payroll', icon: Wallet, label: 'Payroll', roles: ['Management Admin', 'Employee'] },
  { href: '/dashboard/onboarding', icon: BookUser, label: 'Onboarding', roles: ['Management Admin', 'HR Recruiter', 'Employee'] },
  { href: '/dashboard/employees', icon: Users, label: 'Employees', roles: ['Management Admin', 'HR Recruiter', 'Senior Manager'] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user: authUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [role, setRole] = useState<UserRole | null>(null);
  const [mockUserId, setMockUserId] = useState<string | null>(null);

  useEffect(() => {
    const mockUserItem = sessionStorage.getItem('mockUser');
    if (mockUserItem) {
        setMockUserId(JSON.parse(mockUserItem)?.uid);
    }
  }, []);

  const userDocRef = useMemoFirebase(() => {
    // We must wait for auth to be ready, and for us to have a mockUserId if we are in that flow.
    if (isUserLoading || !firestore) return null;
    
    // If we have a mock user ID, use it. This happens *after* anonymous sign-in has completed.
    if (mockUserId) {
      return doc(firestore, 'users', mockUserId);
    }
    
    // Otherwise, use the real authenticated user, but only if they exist.
    if (authUser) {
      return doc(firestore, 'users', authUser.uid);
    }

    return null; // Return null if no user is available yet
  }, [firestore, authUser, isUserLoading, mockUserId]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc<Employee>(userDocRef);
  
  const [navItems, setNavItems] = useState<typeof allNavItems>([]);
  
  useEffect(() => {
    // Redirect to login if auth is checked and no user is found (and no mock session exists)
    const mockUser = sessionStorage.getItem('mockUser');
    if (!isUserLoading && !authUser && !mockUser) {
      router.push('/login');
    }
  }, [isUserLoading, authUser, router]);

  useEffect(() => {
    const userRole = userData?.role as UserRole | null;
    if (userRole) {
      setRole(userRole);
      const allowedNavItems = allNavItems.filter(item => item.roles.includes(userRole));
      setNavItems(allowedNavItems);
      
      if (userRole === 'Candidate' && !pathname.startsWith('/dashboard/screening')) {
          router.push('/dashboard/screening');
      }
    }
  }, [userData, router, pathname]);


  if (isUserLoading || isUserDataLoading || !role) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton href={item.href}
                  isActive={pathname.startsWith(item.href)}
                  tooltip={{
                    children: item.label,
                    className: 'font-headline',
                  }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="/dashboard/settings"
                isActive={pathname.startsWith('/dashboard/settings')}
                tooltip={{
                  children: 'Settings',
                  className: 'font-headline',
                }}
              >
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/50 backdrop-blur-sm px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
          <SidebarTrigger className="flex md:hidden" />
          <div className="w-full flex-1">
            {/* Can add breadcrumbs here */}
          </div>
          <UserNav />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
