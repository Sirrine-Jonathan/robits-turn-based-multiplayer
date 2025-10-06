import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Users, Trophy } from 'lucide-react';

export function HomePage() {
  const { user } = useAuth();

  const quickActions = [
    {
      title: 'Create Game',
      description: 'Start a new robot programming game',
      href: '/create',
      icon: Plus,
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      title: 'Browse Games',
      description: 'Find and join public games',
      href: '/browse',
      icon: Search,
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      title: 'Friends',
      description: 'Manage friends and invitations',
      href: '/friends',
      icon: Users,
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      title: 'Profile',
      description: 'View your stats and achievements',
      href: '/profile',
      icon: Trophy,
      color: 'bg-yellow-500 hover:bg-yellow-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-100 mb-4">
          Welcome back, {user?.displayName}!
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Program your robots, collect coins, and outsmart your opponents in this 
          turn-based strategy game. Create games, invite friends, and climb the leaderboards!
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.href}
              className="group block"
            >
              <div className="card hover:shadow-lg transition-shadow duration-200">
                <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4 transition-colors duration-200`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">
                  {action.title}
                </h3>
                <p className="text-gray-300 text-sm">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Game Rules Section */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-100 mb-6">How to Play</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Program Your Robot</h3>
            <p className="text-gray-300 text-sm">
              Use simple commands like move forward, turn left, and turn right to program your robot's actions.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🪙</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Collect Coins</h3>
            <p className="text-gray-300 text-sm">
              Navigate the board to collect coins while avoiding walls and other robots.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏆</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-100 mb-2">Win the Game</h3>
            <p className="text-gray-300 text-sm">
              Collect 3 coins and reach the victory zone (board edges) to win the game!
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-100 mb-6">Recent Activity</h2>
        <div className="text-center py-8">
          <p className="text-gray-300">No recent games yet. Create or join a game to get started!</p>
          <Link
            to="/create"
            className="btn-primary mt-4 inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Game</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
