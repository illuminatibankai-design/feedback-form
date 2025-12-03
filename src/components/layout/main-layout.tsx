"use client";

import { SidebarProvider, Sidebar, SidebarTrigger } from '@/components/ui/sidebar';
import { SidebarNav } from './sidebar-nav';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Bell, MessageCircle, Search } from 'lucide-react';
import { Input } from '../ui/input';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ThemeToggle } from '../theme-toggle';

function RightSidebar() {
    return (
        <aside className="hidden lg:block w-80 p-6 space-y-6">
            <div className="bg-card rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-4">Community Chats</h3>
                {/* Placeholder */}
            </div>
            <div className="bg-card rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-4">Online Contacts</h3>
                {/* Placeholder */}
            </div>
        </aside>
    );
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  // Mock user state
  const [user, setUser] = useState<{ displayName: string; email: string; photoURL: string } | null>(null);

  useEffect(() => {
    setIsClient(true);
    // Simulate user login
    setUser({
        displayName: 'Demo User',
        email: 'demo@example.com',
        photoURL: 'https://picsum.photos/seed/demouser/100/100'
    });
  }, []);
  
  const handleSignOut = () => {
    setUser(null);
    router.push('/');
    router.refresh();
  };

  const handleSignIn = () => {
    // In a real app, this would open a login modal/page
    setUser({
        displayName: 'Demo User',
        email: 'demo@example.com',
        photoURL: 'https://picsum.photos/seed/demouser/100/100'
    });
  }


  return (
    <SidebarProvider>
        <div className='min-h-screen bg-background'>
            <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-card px-4 lg:px-6">
                <div className='flex items-center gap-4'>
                    <Link href="/" className="flex items-center gap-2 font-semibold text-primary text-lg">
                        <span>Ideation Station</span>
                    </Link>
                    <div className="relative hidden md:block">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Type in search"
                            className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px] rounded-full bg-background"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                     <ThemeToggle />
                     <Button variant="ghost" size="icon" className="rounded-full">
                        <MessageCircle className="h-5 w-5" />
                        <span className="sr-only">Messages</span>
                    </Button>
                     <Button variant="ghost" size="icon" className="rounded-full">
                        <Bell className="h-5 w-5" />
                        <span className="sr-only">Notifications</span>
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                                <Avatar className="h-9 w-9">
                                    {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || ''} />}
                                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            {user ? (
                                <>
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">{user.displayName}</p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => router.push('/profile')}>Profile</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => router.push('/settings')}>Settings</DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleSignOut}>Log out</DropdownMenuItem>
                                </>
                            ) : (
                                <>
                                    <DropdownMenuItem onClick={handleSignIn}>
                                        Log In
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleSignIn}>
                                        Sign Up
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                     <SidebarTrigger className="md:hidden" />
                </div>
            </header>

            <div className="flex">
                <Sidebar className="hidden md:flex md:w-64" collapsible="none">
                    <SidebarNav />
                </Sidebar>
        
                <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-2xl mx-auto">
                    {children}
                </main>
                
                {isClient && <RightSidebar />}
            </div>
        </div>
    </SidebarProvider>
  );
}
