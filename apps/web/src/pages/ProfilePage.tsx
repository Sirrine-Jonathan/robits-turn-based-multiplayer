import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { gamesApi } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmModal } from '../components/ConfirmModal';
import { Users, Clock, Trash2, Play } from 'lucide-react';

export function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteModal, setDeleteModal] = useState<{ gameId: string; gameName: string } | null>(null);

  const { data: createdGamesData, isLoading: isLoadingCreated } = useQuery({
    queryKey: ['my-created-games'],
    queryFn: () => gamesApi.getMyCreatedGames(),
  });

  const { data: activeGamesData, isLoading: isLoadingActive } = useQuery({
    queryKey: ['my-active-games'],
    queryFn: () => gamesApi.getMyActiveGames(),
  });

  const { data: publicGamesData, isLoading: isLoadingPublic } = useQuery({
    queryKey: ['public-games'],
    queryFn: () => gamesApi.getPublicGames(),
  });

  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => gamesApi.join(gameId),
    onSuccess: (_, gameId) => {
      queryClient.invalidateQueries({ queryKey: ['my-created-games'] });
      queryClient.invalidateQueries({ queryKey: ['my-active-games'] });
      navigate(`/game/${gameId}`);
    },
  });

  const deleteGameMutation = useMutation({
    mutationFn: (gameId: string) => gamesApi.deleteGame(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-created-games'] });
    },
  });

  const createdGames = createdGamesData?.data || [];
  const activeGames = activeGamesData?.data || [];
  const publicGames = publicGamesData?.data || [];

  const handleDeleteGame = (gameId: string, gameName: string) => {
    setDeleteModal({ gameId, gameName });
  };

  const handleJoinGame = (gameId: string) => {
    joinGameMutation.mutate(gameId);
  };

  const confirmDelete = () => {
    if (deleteModal) {
      deleteGameMutation.mutate(deleteModal.gameId);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Profile</h1>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-200">Username</label>
            <p className="text-gray-100">{user?.username}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-200">Display Name</label>
            <p className="text-gray-100">{user?.displayName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-200">Email</label>
            <p className="text-gray-100">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold text-gray-100 mb-4">Active Games</h2>
        
        {isLoadingActive ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : activeGames.length > 0 ? (
          <div className="space-y-4">
            {activeGames.map((game: any) => (
              <div key={game.id} className="border border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 
                      className="text-lg font-semibold text-gray-100 hover:text-primary-400 hover:underline cursor-pointer"
                      onClick={() => navigate(`/game/${game.id}`)}
                    >
                      {game.name}
                    </h3>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{game.currentPlayerCount}/{game.maxPlayers}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{game.turnTimeLimit}h turns</span>
                      </div>
                      <span className="capitalize">{game.mode}</span>
                      <span className="capitalize text-green-400">{game.status}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/game/${game.id}`)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Continue</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-300">No active games at the moment.</p>
          </div>
        )}
      </div>

      {/* Public Games */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-100 mb-4">Public Games</h2>
        
        {isLoadingPublic ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : publicGames.length > 0 ? (
          <div className="space-y-4">
            {publicGames.map((game: any) => {
              const isAlreadyJoined = game.players?.some((p: any) => p.userId === user?.id);
              return (
                <div key={game.id} className="border border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 
                        className="text-lg font-semibold text-gray-100 hover:text-primary-400 hover:underline cursor-pointer"
                        onClick={() => navigate(`/game/${game.id}`)}
                      >
                        {game.name}
                      </h3>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{game.players?.length || 0}/{game.maxPlayers}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{game.turnTimeLimit}h turns</span>
                        </div>
                        <span className="capitalize">{game.mode}</span>
                        <span className="capitalize text-green-400">{game.status}</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      {game.status === 'lobby' && !isAlreadyJoined && (
                        <button
                          onClick={() => handleJoinGame(game.id)}
                          disabled={joinGameMutation.isPending}
                          className="btn-primary flex items-center space-x-2"
                        >
                          {joinGameMutation.isPending && <LoadingSpinner size="sm" />}
                          <Play className="w-4 h-4" />
                          <span>Join</span>
                        </button>
                      )}
                      {isAlreadyJoined && (
                        <button
                          onClick={() => navigate(`/game/${game.id}`)}
                          className="btn-secondary flex items-center space-x-2"
                        >
                          <Play className="w-4 h-4" />
                          <span>Continue</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-300">No public games available.</p>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold text-gray-100 mb-4">My Created Games</h2>
        
        {isLoadingCreated ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : createdGames.length > 0 ? (
          <div className="space-y-4">
            {createdGames.map((game: any) => (
              <div key={game.id} className="border border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 
                      className="text-lg font-semibold text-gray-100 hover:text-primary-400 hover:underline cursor-pointer"
                      onClick={() => navigate(`/game/${game.id}`)}
                    >
                      {game.name}
                    </h3>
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
                      <span className="capitalize">{game.status}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {game.status === 'lobby' && (
                      <>
                        {/* Only show Join button if user is not already in the game */}
                        {!game.players.some((p: any) => p.userId === user?.id) && (
                          <button
                            onClick={() => handleJoinGame(game.id)}
                            disabled={joinGameMutation.isPending}
                            className="btn-primary flex items-center space-x-2"
                          >
                            {joinGameMutation.isPending && <LoadingSpinner size="sm" />}
                            <Play className="w-4 h-4" />
                            <span>Join</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteGame(game.id, game.name)}
                          disabled={deleteGameMutation.isPending}
                          className="btn-danger flex items-center space-x-2"
                        >
                          {deleteGameMutation.isPending && <LoadingSpinner size="sm" />}
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-300">You haven't created any games yet.</p>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        onConfirm={confirmDelete}
        title="Delete Game"
        message={`Are you sure you want to delete "${deleteModal?.gameName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
