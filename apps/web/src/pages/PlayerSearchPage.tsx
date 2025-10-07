import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Users } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { usersApi, friendsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface SearchResult {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: string;
}

export function PlayerSearchPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        performSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const response = await usersApi.search(searchQuery.trim());
      if (response.success) {
        setSearchResults(response.data || []);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async (userId: string) => {
    try {
      const response = await friendsApi.sendFriendRequest(userId);
      if (response.success) {
        setSentRequests(prev => new Set([...prev, userId]));
      }
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Users className="w-8 h-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-gray-100">Find Players</h1>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by username or display name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Search Results */}
        <div className="space-y-4">
          {loading && (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {!loading && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-400">No players found matching "{searchQuery}"</p>
            </div>
          )}

          {!loading && searchQuery.trim().length < 2 && (
            <div className="text-center py-8">
              <p className="text-gray-400">Enter at least 2 characters to search for players</p>
            </div>
          )}

          {searchResults.map((player) => (
            <div
              key={player.id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-650 transition-colors space-y-4 sm:space-y-0"
            >
              <div className="flex items-center space-x-4">
                <Avatar displayName={player.displayName} avatarUrl={player.avatarUrl} />
                <div>
                  <Link
                    to={`/profile/${player.username}`}
                    className="text-lg font-semibold text-gray-100 hover:text-blue-400 transition-colors"
                  >
                    {player.displayName}
                  </Link>
                  <p className="text-gray-400">@{player.username}</p>
                  <p className="text-sm text-gray-500">
                    Joined {new Date(player.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <Link
                  to={`/profile/${player.username}`}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
                >
                  View Profile
                </Link>
                
                {player.id !== user?.id && (
                  <button
                    onClick={() => sendFriendRequest(player.id)}
                    disabled={sentRequests.has(player.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      sentRequests.has(player.id)
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{sentRequests.has(player.id) ? 'Request Sent' : 'Add Friend'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
