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
    { name: 'Games', href: '/browse', icon: Search },
    { name: 'Create', href: '/create', icon: Plus },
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
            <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
              <img src="/icons/android-chrome-192x192.png" alt="Robits" className="w-12 h-12" />
              <span className="text-lg md:text-xl font-bold text-gray-100">Robits</span>
            </Link>

            {/* Desktop Navigation */}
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

            {/* User menu - Mobile optimized */}
            <div className="flex items-center space-x-4 md:space-x-6">
              
              {/* Notifications */}
              <NotificationCenter />
              
              {/* Connection status - simplified on mobile */}
              <div className="hidden sm:flex items-center space-x-2">
                {connected ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
                <span className="text-xs text-gray-300">
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {/* Mobile connection status - icon only */}
              <div className="sm:hidden">
                {connected ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
              </div>

              {/* Profile menu - Mobile optimized */}
              <div className="flex items-center space-x-2 md:space-x-3">
                <Link
                  to="/profile"
                  className="flex items-center space-x-1 md:space-x-2 text-gray-200 hover:text-gray-100"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:inline text-sm font-medium">{user?.displayName}</span>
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
      <nav className="md:hidden border-b border-gray-600" style={{backgroundColor: '#1a1a1a'}}>
        <div className="px-2 py-2">
          <div className="flex justify-center space-x-1 overflow-x-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex flex-col items-center px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors min-w-0 flex-1 ${
                    isActive(item.href)
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:text-gray-100 hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-1" />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Install button */}
        <div className="mb-6 flex items-center justify-center">
          <InstallButton />
        </div>
        {children}
      </main>
    </div>
  );
}
