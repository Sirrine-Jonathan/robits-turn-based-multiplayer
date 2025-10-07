import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { gamesApi } from '../services/api';
import { GameState, DateUtils } from '../types';
import { Play, Clock, Trophy, Users, Check, X, UserPlus, LogOut } from 'lucide-react';

interface UserGamesListProps {
  className?: string;
}

type GameFilter = 'playing' | 'finished' | 'joined' | 'created' | 'invited';

interface GameWithStatus extends GameState {
  userStatus: 'playing' | 'finished' | 'joined' | 'created' | 'invited';
  lockedPlayersCount?: number;
  totalPlayersCount?: number;
}

export function UserGamesList({ className = '' }: UserGamesListProps) {
  const [activeFilter, setActiveFilter] = useState<GameFilter>('playing');
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Use existing endpoints for now
  const { data: activeGamesData } = useQuery({
    queryKey: ['my-all-games'],
    queryFn: () => gamesApi.getUserGames(),
    refetchInterval: 5000,
  });

  const { data: createdGamesData } = useQuery({
    queryKey: ['my-created-games'],
    queryFn: () => gamesApi.getMyCreatedGames(),
    refetchInterval: 5000,
  });

  const { data: invitationsData } = useQuery({
    queryKey: ['invitations'],
    queryFn: () => gamesApi.getInvitations(),
    refetchInterval: 5000,
  });

  const respondToInviteMutation = useMutation({
    mutationFn: ({ inviteId, action }: { inviteId: string; action: 'accept' | 'reject' }) =>
      gamesApi.respondToInvite(inviteId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      queryClient.invalidateQueries({ queryKey: ['my-all-games'] });
    },
  });

  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => gamesApi.join(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-active-games'] });
    },
  });

  // Combine and categorize games
  const allGames: GameWithStatus[] = [];
  
  // Add all games with proper categorization - games can appear in multiple categories
  if (activeGamesData?.data) {
    console.log('🎮 All games data:', activeGamesData.data.map((g: any) => ({ name: g.name, status: g.status, hostId: g.hostId, userId: user?.id })));
    
    activeGamesData.data.forEach((game: GameState) => {
      const userId = user?.id;
      const isHost = game.hostId === userId;
      const isPlayer = game.players.some(p => p.userId === userId);
      const isFinished = game.status === 'ended';
      
      // Add to Created category if user is host
      if (isHost) {
        allGames.push({
          ...game,
          userStatus: 'created',
          lockedPlayersCount: game.players.filter(p => p.movesLocked).length,
          totalPlayersCount: game.players.length,
        });
      }
      
      // Add to Playing category if user is player and game is active
      if (isPlayer && !isFinished) {
        allGames.push({
          ...game,
          userStatus: 'playing',
          lockedPlayersCount: game.players.filter(p => p.movesLocked).length,
          totalPlayersCount: game.players.length,
        });
      }
      
      // Add to Finished category if user participated and game is ended
      if ((isHost || isPlayer) && isFinished) {
        allGames.push({
          ...game,
          userStatus: 'finished',
          lockedPlayersCount: game.players.filter(p => p.movesLocked).length,
          totalPlayersCount: game.players.length,
        });
      }
      
      // Add to Joined category if user is player but game hasn't started
      if (isPlayer && game.status === 'lobby') {
        allGames.push({
          ...game,
          userStatus: 'joined',
          lockedPlayersCount: game.players.filter(p => p.movesLocked).length,
          totalPlayersCount: game.players.length,
        });
      }
    });
  }

  // Add invitations
  if (invitationsData?.data) {
    invitationsData.data.forEach((invitation: any) => {
      allGames.push({
        ...invitation.game,
        userStatus: 'invited',
        inviteId: invitation.id,
      });
    });
  }

  const filteredGames = allGames.filter(game => game.userStatus === activeFilter);

  const filters: { key: GameFilter; label: string; icon: React.ReactNode }[] = [
    { key: 'playing', label: 'Playing', icon: <Play className="w-4 h-4" /> },
    { key: 'finished', label: 'Finished', icon: <Trophy className="w-4 h-4" /> },
    { key: 'joined', label: 'Joined', icon: <Users className="w-4 h-4" /> },
    { key: 'created', label: 'Created', icon: <UserPlus className="w-4 h-4" /> },
    { key: 'invited', label: 'Invited', icon: <Clock className="w-4 h-4" /> },
  ];

  const getGameStatusInfo = (game: GameWithStatus) => {
    if (game.status === 'ended') {
      const winner = game.players.find(p => p.id === game.winner);
      return {
        text: winner ? `Won by ${winner.name}` : 'Game ended',
        color: 'text-gray-400',
      };
    }

    if (game.status === 'programming') {
      const locked = game.lockedPlayersCount || 0;
      const total = game.totalPlayersCount || game.players.length;
      return {
        text: `Turn ${game.turn} • ${locked}/${total} locked`,
        color: 'text-blue-400',
      };
    }

    if (game.status === 'lobby') {
      return {
        text: `Waiting for players (${game.players.length}/${game.config?.maxPlayers || 4})`,
        color: 'text-yellow-400',
      };
    }

    return {
      text: game.status.charAt(0).toUpperCase() + game.status.slice(1),
      color: 'text-gray-400',
    };
  };

  const renderGameActions = (game: GameWithStatus) => {
    if (game.userStatus === 'invited') {
      return (
        <div className="flex space-x-2">
          <button
            onClick={() => respondToInviteMutation.mutate({ inviteId: (game as any).inviteId, action: 'accept' })}
            className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            disabled={respondToInviteMutation.isPending}
          >
            <Check className="w-3 h-3" />
            <span>Accept</span>
          </button>
          <button
            onClick={() => respondToInviteMutation.mutate({ inviteId: (game as any).inviteId, action: 'reject' })}
            className="flex items-center space-x-1 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
            disabled={respondToInviteMutation.isPending}
          >
            <X className="w-3 h-3" />
            <span>Decline</span>
          </button>
        </div>
      );
    }

    return null;
  };

  const isLoading = !activeGamesData || !createdGamesData || !invitationsData;

  if (isLoading) {
    return (
      <div className={`card ${className}`}>
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${className}`}>
      <h2 className="text-xl font-bold text-gray-100 mb-4">My Games</h2>
      
      {/* Filter Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-700 rounded-lg p-1">
        {filters.map(filter => (
          <button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeFilter === filter.key
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:text-white hover:bg-gray-600'
            }`}
          >
            {filter.icon}
            <span>{filter.label}</span>
            <span className="bg-gray-600 text-xs px-2 py-0.5 rounded-full">
              {allGames.filter(g => g.userStatus === filter.key).length}
            </span>
          </button>
        ))}
      </div>

      {/* Games List */}
      <div className="space-y-3">
        {filteredGames.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No {activeFilter} games found.</p>
          </div>
        ) : (
          filteredGames.map(game => {
            const statusInfo = getGameStatusInfo(game);
            return (
              <div key={game.id} className="border border-gray-600 rounded-lg p-4 hover:border-gray-500 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Link
                        to={`/game/${game.id}`}
                        className="text-lg font-semibold text-blue-400 hover:text-blue-300"
                      >
                        {game.name}
                      </Link>
                      <span className={`text-sm ${statusInfo.color}`}>
                        {statusInfo.text}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{game.players.length} players</span>
                      </span>
                      
                      {game.turnDeadline && game.status === 'programming' && (
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{DateUtils.formatTimeRemaining(new Date(game.turnDeadline))} left</span>
                        </span>
                      )}
                      
                      <span>
                        {game.status === 'ended' 
                          ? `Ended ${DateUtils.formatRelativeTime(new Date(game.endedAt!))}`
                          : `Created ${DateUtils.formatRelativeTime(new Date(game.createdAt))}`
                        }
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    {renderGameActions(game)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}