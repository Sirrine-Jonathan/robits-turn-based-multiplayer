import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { gamesApi } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Users, Clock, Search } from 'lucide-react';

export function BrowseGamesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  const { data, isLoading } = useQuery({
    queryKey: ['public-games', currentPage, pageSize],
    queryFn: () => gamesApi.getPublicGames(currentPage, pageSize),
  });

  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => gamesApi.join(gameId),
    onSuccess: (_, gameId) => {
      queryClient.invalidateQueries({ queryKey: ['public-games'] });
      navigate(`/game/${gameId}`);
    },
  });

  const allGames = data?.data || [];
  const pagination = data?.pagination || { totalPages: 1 };
  
  // Filter games by search term (client-side filtering on current page)
  const filteredGames = allGames.filter((game: any) =>
    game.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Use server pagination info
  const totalPages = pagination.totalPages;

  const handleJoinGame = (gameId: string) => {
    joinGameMutation.mutate(gameId);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Browse Public Games</h1>
        
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search games..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page when searching
              }}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredGames.length > 0 ? (
          <>
            <div className="space-y-4">
              {filteredGames.map((game: any) => (
                <div key={game.id} className="border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 
                        className="text-lg font-semibold text-gray-100 hover:text-primary-400 hover:underline cursor-pointer"
                        onClick={() => navigate(`/game/${game.id}`)}
                      >
                        {game.name}
                      </h3>
                      <p className="text-sm text-gray-300">
                        Hosted by {game.host.displayName || game.host.username}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{game.players.length}/{game.maxPlayers}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{game.turnTimeLimit}h turns</span>
                        </div>
                        <span className="capitalize">{game.mode}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleJoinGame(game.id)}
                      disabled={joinGameMutation.isPending}
                      className="btn-primary flex items-center space-x-2"
                    >
                      {joinGameMutation.isPending && <LoadingSpinner size="sm" />}
                      <span>Join Game</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-6">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
                >
                  Previous
                </button>
                
                <span className="text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-300">
              {searchTerm ? `No games found matching "${searchTerm}"` : 'No public games available at the moment.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
