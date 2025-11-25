import { Link, useLocation } from 'wouter';
import { Home, Compass, User, LogOut, Search, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/lib/auth';
import logoSquare from '@assets/generated_images/blue_gradient_square_logo.png';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

export default function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 w-full bg-background border-b">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/">
            <a className="flex items-center gap-2 hover-elevate active-elevate-2 rounded-lg p-2 -ml-2" data-testid="link-home-logo">
              <img src={logoSquare} alt="Social Media" className="w-8 h-8" />
              <span className="font-semibold text-lg hidden sm:inline">Social Media</span>
            </a>
          </Link>
        </div>

        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search posts, users, hashtags..."
              className="pl-10 bg-muted/50"
              data-testid="input-search"
            />
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <Link href="/">
            <Button
              variant={location === '/' ? 'secondary' : 'ghost'}
              size="icon"
              data-testid="button-nav-home"
            >
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          
          <Link href="/explore">
            <Button
              variant={location === '/explore' ? 'secondary' : 'ghost'}
              size="icon"
              data-testid="button-nav-explore"
            >
              <Compass className="w-5 h-5" />
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">3</Badge>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="px-2 py-1.5 text-sm font-semibold">Notifications</div>
              <DropdownMenuSeparator />
              <div className="max-h-96 overflow-y-auto">
                <DropdownMenuItem className="flex gap-3 p-3">
                  <div className="text-sm">
                    <span className="font-medium">@johndoe</span> liked your post
                    <div className="text-xs text-muted-foreground mt-0.5">2 hours ago</div>
                  </div>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-user-menu">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.avatar || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/profile/${user.username}`}>
                  <a className="flex items-center gap-2 w-full" data-testid="link-my-profile">
                    <User className="w-4 h-4" />
                    My Profile
                  </a>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} data-testid="button-logout">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  );
}
