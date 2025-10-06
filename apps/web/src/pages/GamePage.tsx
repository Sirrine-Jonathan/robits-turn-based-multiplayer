import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GameState, Command, CommandType, GameUtils, DateUtils } from '../types';
import { gamesApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { GameBoard } from '../components/GameBoard';
import { CommandPalette } from '../components/CommandPalette';
import { TurnReplay } from '../components/TurnReplay';
import { InviteModal } from '../components/InviteModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Users, Clock, Trophy, Lock, Unlock, UserPlus } from 'lucide-react';

export function GamePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const queryClient = useQueryClient();
  
  const [program, setProgram] = useState<Command[]>([]);
  const [movesLocked, setMovesLocked] = useState(false);
  const [isReplayingTurn, setIsReplayingTurn] = useState(false);
  const [replayStep, setReplayStep] = useState(0);
  const [lastReplayedTurn, setLastReplayedTurn] = useState<number | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Fetch game data
  const { data: gameData, isLoading, error } = useQuery({
    queryKey: ['game', id],
    queryFn: () => gamesApi.getById(id!),
    enabled: !!id,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Fetch user invitations to check if user can join private games
  const { data: invitationsData } = useQuery({
    queryKey: ['invitations'],
    queryFn: () => gamesApi.getInvitations(),
    enabled: !!user,
  });

  // Submit moves mutation
  const submitMovesMutation = useMutation({
    mutationFn: (moves: Command[]) => gamesApi.submitMoves(id!, moves),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['game', id] });
    },
  });

  // Lock moves mutation
  const lockMovesMutation = useMutation({
    mutationFn: () => gamesApi.lockMoves(id!),
    onSuccess: () => {
      setMovesLocked(true);
      queryClient.invalidateQueries({ queryKey: ['game', id] });
    },
  });

  // Join game mutation
  const joinGameMutation = useMutation({
    mutationFn: () => {
      console.log('🎯 CLIENT: Attempting to join game:', id);
      return gamesApi.join(id!);
    },
    onSuccess: (data) => {
      console.log('✅ CLIENT: Join game successful:', data);
      queryClient.invalidateQueries({ queryKey: ['game', id] });
    },
    onError: (error) => {
      console.error('❌ CLIENT: Join game failed:', error);
    },
  });

  const game = gameData?.data as GameState;

  // Debug logging
  useEffect(() => {
    console.log('🎮 GamePage data:', {
      gameData,
      game,
      hasConfig: !!game?.config,
      config: game?.config
    });
  }, [gameData, game]);

  // Socket event handlers
  useEffect(() => {
    if (!socket || !id) return;

    socket.emit('join-game', id);

    const handleGameStateUpdate = (updatedState: GameState) => {
      queryClient.setQueryData(['game', id], { success: true, data: updatedState });
    };

    const handleGameStarted = (gameState: GameState) => {
      queryClient.setQueryData(['game', id], { success: true, data: gameState });
    };

    const handleTurnExecuted = ({ results, gameState }: any) => {
      queryClient.setQueryData(['game', id], { success: true, data: gameState });
      setProgram([]);
      setMovesLocked(false);
      // Trigger replay for the executed turn
      if (gameState.executionHistory && gameState.executionHistory.length > 0) {
        console.log('🎬 Turn executed, starting replay');
        setIsReplayingTurn(true);
      }
    };

    const handleGameEnded = ({ winner, gameState }: any) => {
      queryClient.setQueryData(['game', id], { success: true, data: gameState });
    };

    const handlePlayerConnected = (playerId: string) => {
      console.log('👤 Player connected:', playerId);
      // Refresh game state to get updated connection status
      queryClient.invalidateQueries({ queryKey: ['game', id] });
    };

    const handlePlayerDisconnected = (playerId: string) => {
      console.log('👤 Player disconnected:', playerId);
      // Refresh game state to get updated connection status
      queryClient.invalidateQueries({ queryKey: ['game', id] });
    };

    socket.on('game-state-updated', handleGameStateUpdate);
    socket.on('game-started', handleGameStarted);
    socket.on('turn-executed', handleTurnExecuted);
    socket.on('game-ended', handleGameEnded);
    socket.on('player-connected', handlePlayerConnected);
    socket.on('player-disconnected', handlePlayerDisconnected);

    return () => {
      socket.off('game-state-updated', handleGameStateUpdate);
      socket.off('game-started', handleGameStarted);
      socket.off('turn-executed', handleTurnExecuted);
      socket.off('game-ended', handleGameEnded);
      socket.off('player-connected', handlePlayerConnected);
      socket.off('player-disconnected', handlePlayerDisconnected);
      socket.emit('leave-game', id);
    };
  }, [socket, id, queryClient]);

  // Update program from game state and handle turn replay
  useEffect(() => {
    if (game && user) {
      const player = game.players.find(p => p.userId === user.id);
      if (player) {
        setProgram(player.program);
        setMovesLocked(player.movesLocked);
      }

      // Auto-start replay if there's execution history and we're not already replaying
      const hasExecutionHistory = game.executionHistory && game.executionHistory.length > 0;
      if (hasExecutionHistory && !isReplayingTurn) {
        const lastExecution = game.executionHistory[game.executionHistory.length - 1];
        // Only replay if this is a new turn we haven't replayed yet
        if (lastExecution.turn !== lastReplayedTurn) {
          console.log('🎬 Auto-starting turn replay for turn:', lastExecution.turn);
          setIsReplayingTurn(true);
          setLastReplayedTurn(lastExecution.turn);
        }
      }
    }
  }, [game, user]);

  // Loading and error states - AFTER all hooks
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">Game Not Found</h2>
        <p className="text-gray-300 mb-6">
          {error ? 'Failed to load game data.' : 'The game you\'re looking for doesn\'t exist.'}
        </p>
        <button
          onClick={() => navigate('/')}
          className="btn-primary"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const addCommand = (type: CommandType) => {
    if (program.length >= 7 || movesLocked) return;
    
    const newCommand: Command = {
      type,
      id: GameUtils.generateCommandId(),
    };
    
    const newProgram = [...program, newCommand];
    setProgram(newProgram);
    
    // Auto-submit moves
    submitMovesMutation.mutate(newProgram);
  };

  const removeCommand = (index: number) => {
    if (movesLocked) return;
    
    const newProgram = program.filter((_, i) => i !== index);
    setProgram(newProgram);
    
    // Auto-submit moves
    submitMovesMutation.mutate(newProgram);
  };

  const clearProgram = () => {
    if (movesLocked) return;
    
    setProgram([]);
    submitMovesMutation.mutate([]);
  };

  const lockMoves = () => {
    if (program.length === 0) return;
    lockMovesMutation.mutate();
  };

  const startGame = () => {
    if (socket) {
      socket.emit('start-game', id);
    }
  };

  const executeTurn = () => {
    if (socket) {
      socket.emit('execute-turn', id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Failed to load game</p>
        <button
          onClick={() => navigate('/')}
          className="btn-primary"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const currentPlayer = game.players.find(p => p.userId === user?.id);
  const isHost = game.hostId === user?.id;
  const isInGame = !!currentPlayer; // Only check if user is actually a player, not just host
  
  // Check if user has a pending invitation for this game
  const invitations = invitationsData?.data || [];
  const hasInvitation = invitations.some((inv: any) => 
    inv.gameId === id && inv.status === 'pending'
  );
  
  // Join game logic based on visibility and invitations
  const canJoinGame = !isInGame && 
                     game.status === 'lobby' && 
                     game.players.length < (game.config?.maxPlayers || 0) &&
                     (
                       isHost || // Host can always join their own game
                       game.config?.visibility === 'public' ||
                       game.config?.visibility === 'open_invite' ||
                       (game.config?.visibility === 'private' && hasInvitation)
                     );
  
  const canStartGame = isHost && game.status === 'lobby' && game.players.length >= 2;
  const canInvite = game.status === 'lobby' && (
    (game.config?.visibility === 'private' && isHost) ||
    (game.config?.visibility === 'open_invite' && (isInGame || isHost)) ||
    (game.config?.visibility === 'public' && (isInGame || isHost))
  );
  const timeRemaining = game.turnDeadline ? DateUtils.formatTimeRemaining(new Date(game.turnDeadline)) : null;

  return (
    <div className="space-y-6">
      {/* Game Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">{game.name}</h1>
            <p className="text-gray-300">
              Turn {game.turn} • {game.status.charAt(0).toUpperCase() + game.status.slice(1)} Phase
              {isReplayingTurn && <span className="text-orange-400 ml-2">• Replaying Turn {game.turn - 1}</span>}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {game.status === 'programming' && timeRemaining && (
              <div className="flex items-center space-x-2 text-orange-600">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{timeRemaining} remaining</span>
              </div>
            )}
            
            {game.status === 'ended' && game.winner && (
              <div className="flex items-center space-x-2 text-green-600">
                <Trophy className="w-5 h-5" />
                <span className="font-medium">
                  {game.players.find(p => p.id === game.winner)?.name} wins!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Players */}
        <div className="flex items-center space-x-4 mb-4">
          <Users className="w-5 h-5 text-gray-400" />
          <div className="flex space-x-2">
            {game.players.map((player, index) => {
              const robot = game.robots?.find(r => r.playerId === player.id);
              const playerColor = `var(--player-${index + 1})`;
              
              return (
                <div
                  key={player.id}
                  className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 ${
                    player.movesLocked 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <div
                    className="w-3 h-3 rounded-full border border-gray-600"
                    style={{ backgroundColor: playerColor }}
                  />
                  <span>{player.name}</span>
                  <div className="flex items-center space-x-1">
                    {player.isConnected && (
                      <div className="w-2 h-2 bg-green-500 rounded-full" title="Online" />
                    )}
                    {player.movesLocked ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      <Unlock className="w-3 h-3" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Game Actions */}
        <div className="flex space-x-3">
          {canJoinGame && (
            <button
              onClick={() => {
                console.log('🎯 CLIENT: Join button clicked', { 
                  gameId: id, 
                  userId: user?.id, 
                  canJoinGame, 
                  isInGame, 
                  currentPlayers: game.players.length,
                  maxPlayers: game.config?.maxPlayers 
                });
                joinGameMutation.mutate();
              }}
              disabled={joinGameMutation.isPending}
              className="btn-primary flex items-center space-x-2"
            >
              {joinGameMutation.isPending && <LoadingSpinner size="sm" />}
              <span>Join Game</span>
            </button>
          )}
          
          {canInvite && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn-secondary flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Invite Players</span>
            </button>
          )}
          
          {canStartGame && (
            <button
              onClick={startGame}
              className="btn-success"
            >
              Start Game
            </button>
          )}
          
          {currentPlayer && game.status === 'programming' && !movesLocked && program.length > 0 && !isReplayingTurn && (
            <button
              onClick={lockMoves}
              disabled={lockMovesMutation.isPending}
              className="btn-success flex items-center space-x-2"
            >
              {lockMovesMutation.isPending && <LoadingSpinner size="sm" />}
              <Lock className="w-4 h-4" />
              <span>Lock Moves</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board or Turn Replay */}
        <div className="lg:col-span-2">
          <div className="card">
            {isReplayingTurn && game.executionHistory && game.executionHistory.length > 0 ? (
              <TurnReplay
                executionHistory={game.executionHistory[game.executionHistory.length - 1]}
                currentGameState={game}
                onReplayComplete={() => setIsReplayingTurn(false)}
              />
            ) : (
              <>
                <h2 className="text-lg font-semibold text-gray-100 mb-4">Game Board</h2>
                <div className="flex justify-center">
                  <GameBoard gameState={game} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Command Palette */}
        <div className="space-y-6">
          {currentPlayer && game.status === 'programming' && (
            <CommandPalette
              program={program}
              onAddCommand={addCommand}
              onRemoveCommand={removeCommand}
              onClearProgram={clearProgram}
              disabled={movesLocked || submitMovesMutation.isPending}
            />
          )}

          {/* Game Info */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">Game Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-300">Mode:</span>
                <span className="font-medium">{game.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Board Size:</span>
                <span className="font-medium">{game.config?.boardSize || 'Loading...'}×{game.config?.boardSize || 'Loading...'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Turn Limit:</span>
                <span className="font-medium">{game.config?.turnTimeLimit || 'Loading...'}h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Players:</span>
                <span className="font-medium">{game.players.length}/{game.config?.maxPlayers || 'Loading...'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        gameId={game.id}
        gameName={game.name}
      />
    </div>
  );
}
