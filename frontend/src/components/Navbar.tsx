import { Button } from '@/components/ui/button';
import { Shield } from 'lucide-react';

interface NavbarProps {
  onSignIn: () => void;
  onSignUp: () => void;
  isAuthenticated: boolean;
  onLogout?: () => void;
  userEmail?: string;
}

export const Navbar = ({ onSignIn, onSignUp, isAuthenticated, onLogout, userEmail }: NavbarProps) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
            <span className="text-xl font-bold font-heading tracking-tight text-slate-900">PlegiAi</span>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600 hidden md:inline">{userEmail}</span>
                <Button
                  onClick={onLogout}
                  variant="ghost"
                  className="text-slate-600 hover:text-slate-900 hover:bg-slate-100/50 rounded-lg px-4 py-2"
                  data-testid="logout-btn"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={onSignIn}
                  variant="ghost"
                  className="text-slate-600 hover:text-slate-900 hover:bg-slate-100/50 rounded-lg px-4 py-2"
                  data-testid="signin-btn"
                >
                  Sign In
                </Button>
                <Button
                  onClick={onSignUp}
                  className="bg-slate-900 text-white hover:bg-slate-800 rounded-lg px-6 py-2 font-medium shadow-sm hover:shadow-md transition-all active:scale-95"
                  data-testid="signup-btn"
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
