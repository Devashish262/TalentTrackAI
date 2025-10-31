
'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Employee } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';

export function UserNav() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);

  useEffect(() => {
    const mockUserStr = sessionStorage.getItem('mockUser');
    if (mockUserStr) {
        const partialUser: Partial<Employee> = JSON.parse(mockUserStr);
        // Find the full user object from mock data to get avatar etc.
        const fullUser = mockUsers.find(u => u.uid === partialUser.uid);
        setCurrentUser(fullUser || null);
    }
  }, []);

  const handleLogout = async () => {
    sessionStorage.removeItem('mockUser');
    router.push('/login');
  };

  if (!currentUser) {
    return null;
  }
  
  const { name, email, avatar } = currentUser;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <Avatar className="h-9 w-9 border">
            {avatar && <AvatarImage src={avatar} alt={name || 'User avatar'} />}
            <AvatarFallback>{name ? name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{name || 'My Account'}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/dashboard/settings">Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/dashboard/settings">Settings</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

    