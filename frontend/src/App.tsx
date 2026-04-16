import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { AuthModal } from '@/components/AuthModal';
import { LandingPage } from '@/pages/LandingPage';
import { WritingAssistant } from '@/pages/WritingAssistant';
import { AdminLayout } from '@/components/AdminLayout';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminUsers } from '@/pages/admin/AdminUsers';
import { AdminSettings } from '@/pages/admin/AdminSettings';
import { Toaster } from '@/components/ui/sonner';
import { User } from '@/types';
import { setAuthToken } from '@/api';
import '@/App.css';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleAuthSuccess = (user: User, token: string) => {
    setUser(user);
    localStorage.setItem('user', JSON.stringify(user));
    setAuthToken(token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setAuthToken(null);
  };

  const openSignIn = () => {
    setAuthMode('signin');
    setAuthModalOpen(true);
  };

  const openSignUp = () => {
    setAuthMode('signup');
    setAuthModalOpen(true);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <BrowserRouter>
      <div className="App">
        <Navbar
          onSignIn={openSignIn}
          onSignUp={openSignUp}
          isAuthenticated={!!user}
          onLogout={handleLogout}
          userEmail={user?.email}
        />

        <Routes>
          <Route
            path="/"
            element={
              user ? (
                isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/assistant" replace />
              ) : (
                <LandingPage onGetStarted={openSignUp} />
              )
            }
          />
          
          <Route
            path="/assistant"
            element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin" replace /> : <WritingAssistant />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              user?.role === 'admin' ? (
                <AdminLayout>
                  <Routes>
                    <Route index element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Routes>
                </AdminLayout>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          mode={authMode}
          onSuccess={handleAuthSuccess}
        />

        <Toaster position="top-right" richColors />
      </div>
    </BrowserRouter>
  );
}

export default App;
