import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserGamesList } from '../components/UserGamesList';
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
              <div className="card hover:shadow-lg transition-shadow duration-200 h-full flex flex-col">
                <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4 transition-colors duration-200`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">
                  {action.title}
                </h3>
                <p className="text-gray-300 text-sm flex-grow">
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
        
        {/* Basic Rules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

        {/* Game Elements */}
        <div className="border-t border-gray-600 pt-6">
          <h3 className="text-xl font-bold text-gray-100 mb-4">Game Elements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">→</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Conveyor Belts</h4>
                <p className="text-gray-300 text-sm">Blue tiles with arrows that push robots in the direction shown after each move.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">!</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Push Walls</h4>
                <p className="text-gray-300 text-sm">Red tiles that activate on specific turns, pushing adjacent robots away.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-gray-800 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">X</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Pit Traps</h4>
                <p className="text-gray-300 text-sm">Gray tiles that open into pits on certain turns. Robots fall in and respawn at start.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">⚡</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Laser Barriers</h4>
                <p className="text-gray-300 text-sm">Red energy barriers that block movement when active, shown with lightning symbol.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">$</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Coin Spawners</h4>
                <p className="text-gray-300 text-sm">Orange tiles that generate new coins periodically during the game.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">↻</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-100">Rotation Tiles</h4>
                <p className="text-gray-300 text-sm">Purple tiles that automatically rotate robots clockwise (↻) or counter-clockwise (↺).</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* My Games */}
      <UserGamesList />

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
