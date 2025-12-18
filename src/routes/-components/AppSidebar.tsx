import { Home, Settings, Users, Book } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Siteicon } from "@/components/icons/Siteicon";
import { Link } from "@tanstack/react-router";

const menuItems = [
  {
    title: "Home",
    icon: Home,
    href: "/",
  },
  {
    title: "Users",
    icon: Users,
    href: "/users",
  },
  {
    title: "Notes",
    icon: Book,
    href: "/notes",
  },
  {
    title: "Settings",
    icon: Settings,
    href: "/settings",
  },

] as const

export function AppSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="">
      <SidebarHeader className="bg-accent/10">
      <Link to="/">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 rounded-lg p-3 ">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 ring-2 ring-primary/30 transition-all hover:bg-primary/25 hover:ring-primary/40">
              <Siteicon size={24} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold tracking-tight text-foreground">App</span>
              <span className="text-xs text-muted-foreground/80">Dashboard</span>
            </div>
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 ring-2 ring-primary/30 transition-all hover:bg-primary/25 hover:ring-primary/40 mx-auto">
            <Siteicon size={24} />
          </div>
        )}
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <SidebarGroup className="gap-2 py-4">
          {!isCollapsed && (
            <SidebarGroupLabel className="text-xs font-semibold text-primary/60 uppercase tracking-widest px-2">
              Navigation
            </SidebarGroupLabel>
          )}
          <SidebarMenu className="gap-2">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton 
                  tooltip={isCollapsed ? item.title : undefined}
                  className="rounded-lg transition-all duration-200 hover:bg-primary/20 hover:text-primary active:bg-primary/30 group"
                >
                  <Link to={item.href} className="flex items-center gap-3 w-full">
                    <div className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/15 text-primary group-hover:bg-primary/25 transition-all shrink-0">
                      <item.icon className="h-4 w-4" />
                    </div>
                    {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
