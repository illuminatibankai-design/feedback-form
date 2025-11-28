"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  Home,
  User,
  MessageSquare,
  Users,
  History,
  Calendar,
  Heart,
  Settings,
  BarChart2
} from "lucide-react";
import { useUser } from "@/firebase";

const mainNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/profile", label: "Profile", icon: User, protected: true },
  { href: "/chat", label: "Messages", icon: MessageSquare, protected: true },
  { href: "/friends", label: "Friends", icon: Users, protected: true },
  { href: "/polls", label: "Polls", icon: BarChart2 },
  { href: "/feedback", label: "Feedback", icon: Heart },

];

const libraryNav = [
  { href: "/memories", label: "Memories", icon: History },
  { href: "/events", label: "Events", icon: Calendar },
]

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();

  const renderNav = (items: typeof mainNav, title?: string) => (
    <div className="py-2">
        {title && <h3 className="px-4 mb-2 text-sm font-semibold text-muted-foreground">{title}</h3>}
        <SidebarMenu>
            {items.filter(item => !item.protected || user).map((item) => (
            <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                asChild
                variant="ghost"
                className="justify-start w-full"
                isActive={pathname === item.href}
                >
                <Link href={item.href}>
                    <item.icon className="w-5 h-5 mr-3" />
                    <span>{item.label}</span>
                </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            ))}
        </SidebarMenu>
    </div>
  )

  return (
    <>
      <SidebarContent className="p-2 pt-8">
        {renderNav(mainNav)}
        <div className="px-4 py-2">
            <div className="border-t"></div>
        </div>
        {user && renderNav(libraryNav, 'Library')}

      </SidebarContent>
      <SidebarContent className="p-2 mt-auto">
        <SidebarMenu>
             <SidebarMenuItem>
                <SidebarMenuButton asChild variant="ghost" className="justify-start w-full" isActive={pathname === "/settings"}>
                    <Link href="/settings">
                        <Settings className="w-5 h-5 mr-3" />
                        <span>Settings</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
