import { Button } from "./ui/button";
import { Package, LayoutDashboard, List, Bell, LogOut } from "lucide-react";
import { Badge } from "./ui/badge";

interface HeaderProps {
  currentScreen: 'dashboard' | 'inventory' | 'alerts';
  onNavigate: (screen: 'dashboard' | 'inventory' | 'alerts') => void;
  onLogout: () => void;
  userEmail: string;
  alertCount: number;
}

export function Header({ currentScreen, onNavigate, onLogout, userEmail, alertCount }: HeaderProps) {
  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory' as const, label: 'Inventory', icon: List },
    { id: 'alerts' as const, label: 'Alerts', icon: Bell, badge: alertCount }
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm animate-slide-up">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <h3 className="leading-none transition-colors duration-300 group-hover:text-primary">Home Inventory</h3>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onNavigate(item.id)}
                  className="relative ripple"
                >
                  <Icon className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs animate-bounce-in"
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </nav>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-sm animate-fade-in">{userEmail}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-muted-foreground ripple hover:text-destructive transition-colors duration-200"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
