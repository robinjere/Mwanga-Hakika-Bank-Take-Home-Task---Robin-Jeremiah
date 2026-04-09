import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  PlusCircle,
  LogOut,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

const userNav: NavSection[] = [
  {
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/transfer', label: 'Transfer Money', icon: ArrowLeftRight },
      { to: '/history', label: 'Transactions', icon: Receipt },
      { to: '/top-up', label: 'Request Top-Up', icon: PlusCircle },
    ],
  },
];

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function SidebarNav({
  sections,
  onNavigate,
}: {
  sections: NavSection[];
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 px-3 space-y-4 overflow-y-auto">
      {sections.map((section, i) => (
        <div key={i}>
          {section.title && (
            <>
              {i > 0 && <Separator className="mb-3" />}
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {section.title}
              </p>
            </>
          )}
          <div className="space-y-1">
            {section.items.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{label}</span>
                {badge != null && badge > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const { mutate: logout, isPending } = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-md p-1.5 hover:bg-accent/50 transition-colors focus:outline-none"
      >
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
            {user?.fullName ? getInitials(user.fullName) : '?'}
          </AvatarFallback>
        </Avatar>
        <span className="hidden sm:block text-sm text-foreground truncate max-w-[120px]">
          {user?.fullName ?? 'User'}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-medium">{user?.fullName}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isPending}
          onSelect={() => logout()}
          className="text-muted-foreground focus:text-foreground"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {isPending ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AppLayout({ sections = userNav }: { sections?: NavSection[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 flex-col border-r border-sidebar-border bg-sidebar-background">
        <div className="p-6">
          <h1 className="font-mono text-xl font-bold text-white">MHB</h1>
        </div>
        <SidebarNav sections={sections} />
        <div className="border-t border-sidebar-border p-4">
          <UserMenu />
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:px-6">
          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" />
              }
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="p-6">
                <h1 className="font-mono text-xl font-bold text-white">MHB</h1>
              </div>
              <SidebarNav sections={sections} onNavigate={() => setMobileOpen(false)} />
              <div className="border-t border-sidebar-border p-4">
                <UserMenu />
              </div>
            </SheetContent>
          </Sheet>

          <h2 className="font-mono text-sm font-bold text-foreground md:hidden">MHB</h2>
          <div className="flex-1" />
          <div className="hidden md:block" />
          <div className="md:hidden">
            <UserMenu />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
