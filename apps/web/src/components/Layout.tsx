import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { NotificationCenter } from './NotificationCenter';
import { InstallButton } from './InstallButton';
import { 
  Home, 
  Users, 
  Search, 
  Plus, 
  User, 
  LogOut,
  Wifi,
  WifiOff
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Browse Games', href: '/browse', icon: Search },
    { name: 'Create Game', href: '/create', icon: Plus },
    { name: 'Friends', href: '/friends', icon: Users },
  ];

  const isActive = (href: string) => {
    return location.pathname === href;
  };

  return (
    <div className="min-h-screen" style={{backgroundColor: '#141004'}}>
      {/* Header */}
      <header className="shadow-sm border-b border-gray-600" style={{backgroundColor: '#141004'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <img src="/icons/android-chrome-192x192.png" alt="Robits" className="w-12 h-12" />
              <span className="text-xl font-bold text-gray-100">Robits</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? 'bg-primary-900 text-primary-200'
                        : 'text-gray-200 hover:text-gray-100 hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* User menu */}
            <div className="flex items-center space-x-4">
              {/* Install button */}
              <InstallButton />
              
              {/* Notifications */}
              <NotificationCenter />
              
              {/* Connection status */}
              <div className="flex items-center space-x-2">
                {connected ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
                <span className="text-xs text-gray-300">
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              {/* Profile menu */}
              <div className="flex items-center space-x-3">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 text-gray-200 hover:text-gray-100"
                >
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">{user?.displayName}</span>
                </Link>
                
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-gray-300 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <nav className="md:hidden bg-white border-b border-gray-600">
        <div className="px-4 py-2">
          <div className="flex space-x-4 overflow-x-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive(item.href)
                      ? 'bg-gray-700 text-primary-700'
                      : 'text-gray-300 hover:text-gray-100 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
