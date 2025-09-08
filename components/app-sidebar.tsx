"use client"

import type * as React from "react"
import {
  Bot,
  Command,
  LifeBuoy,
  Send,
  Settings2,
  SquareTerminal,
  MessageSquare,
  Users,
  BarChart3,
  Shield,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar"

// This is sample data.
const data = {
  user: {
    name: "LEGACORE Admin",
    email: "admin@legacore.ai",
    avatar: "/placeholder-user.jpg",
  },
  teams: [
    {
      name: "LEGACORE™",
      logo: Command,
      plan: "Enterprise",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: SquareTerminal,
      isActive: true,
    },
    {
      title: "AI Agent Hub",
      url: "/agents",
      icon: Bot,
    },
    {
      title: "Chat Interface",
      url: "/chat",
      icon: MessageSquare,
    },
    {
      title: "System Admin",
      url: "/admin",
      icon: Settings2,
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
  projects: [
    {
      name: "Surplus Funds Recovery",
      url: "/agents?category=surplus-funds",
      icon: BarChart3,
    },
    {
      name: "Credit Repair Services",
      url: "/agents?category=credit-repair",
      icon: Users,
    },
    {
      name: "Government Contracts",
      url: "/agents?category=government-contracts",
      icon: Shield,
    },
    {
      name: "Trust Management",
      url: "/agents?category=trust-management",
      icon: Settings2,
    },
    {
      name: "Debt Collection",
      url: "/agents?category=debt-collection",
      icon: BarChart3,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
