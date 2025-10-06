import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GameState, AuthUser } from '../types';
import { gamesApi } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';

interface JoinGameButtonProps {
  game: GameState;
  user: AuthUser;
  className?: string;
  onJoinSuccess?: () => void;
}

export function JoinGameButton({ game, user, className = '', onJoinSuccess }: JoinGameButtonProps) {
  const queryClient = useQueryClient();

  // Fetch user invitations to check if user can join private games
  const { data: invitationsData } = useQuery({
    queryKey: ['invitations'],
    queryFn: () => gamesApi.getInvitations(),
    enabled: !!user,
  });

  // Join game mutation
  const joinGameMutation = useMutation({
    mutationFn: () => gamesApi.join(game.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['game', game.id] });
      onJoinSuccess?.();
    },
  });

  // Check if user is already in the game
  const isInGame = game.players.some(p => p.userId === user.id);
  
  // Check if user is the host
  const isHost = game.hostId === user.id;
  
  // Check if user has a pending invitation for this game
  const invitations = invitationsData?.data || [];
  const hasInvitation = invitations.some((inv: any) => 
    inv.gameId === game.id && inv.status === 'pending'
  );
  
  // Determine if the join button should be shown
  const shouldShowJoinButton = !isInGame && 
                              game.status === 'lobby' && 
                              game.players.length < (game.config?.maxPlayers || 0) &&
                              (
                                isHost || // Host can always join their own game
                                game.config?.visibility === 'public' ||
                                game.config?.visibility === 'open_invite' ||
                                (game.config?.visibility === 'private' && hasInvitation)
                              );

  if (!shouldShowJoinButton) {
    return null;
  }

  return (
    <button
      onClick={() => joinGameMutation.mutate()}
      disabled={joinGameMutation.isPending}
      className={`btn-primary flex items-center space-x-2 ${className}`}
    >
      {joinGameMutation.isPending && <LoadingSpinner size="sm" />}
      <span>Join Game</span>
    </button>
  );
}