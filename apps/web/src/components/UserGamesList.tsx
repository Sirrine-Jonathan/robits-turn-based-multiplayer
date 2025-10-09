import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { gamesApi } from "../services/api";
import { GameState, DateUtils } from "../types";
import {
  Play,
  Clock,
  Trophy,
  Users,
  Check,
  X,
  UserPlus,
  LogOut,
  Search,
} from "lucide-react";

interface UserGamesListProps {
  className?: string;
}

type GameFilter = "playing" | "finished" | "joined" | "created" | "invited";

interface GameWithStatus extends GameState {
  userStatuses: GameFilter[]; // Changed to array to support multiple statuses
  lockedPlayersCount?: number;
  totalPlayersCount?: number;
}

export function UserGamesList({ className = "" }: UserGamesListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<Set<GameFilter>>(
    new Set()
  ); // Start with no filters = show all
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Use existing endpoints for now
  const { data: activeGamesData } = useQuery({
    queryKey: ["my-all-games"],
    queryFn: () => gamesApi.getUserGames(),
    refetchInterval: 5000,
  });

  const { data: createdGamesData } = useQuery({
    queryKey: ["my-created-games"],
    queryFn: () => gamesApi.getMyCreatedGames(),
    refetchInterval: 5000,
  });

  const { data: invitationsData } = useQuery({
    queryKey: ["invitations"],
    queryFn: () => gamesApi.getInvitations(),
    refetchInterval: 5000,
  });

  const respondToInviteMutation = useMutation({
    mutationFn: ({
      inviteId,
      action,
    }: {
      inviteId: string;
      action: "accept" | "reject";
    }) => gamesApi.respondToInvite(inviteId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
      queryClient.invalidateQueries({ queryKey: ["my-all-games"] });
    },
  });

  const joinGameMutation = useMutation({
    mutationFn: (gameId: string) => gamesApi.join(gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-active-games"] });
    },
  });

  // Combine and categorize games
  const allGames: GameWithStatus[] = [];
  const gameMap = new Map<string, GameWithStatus>();

  // Process active games
  if (activeGamesData?.data) {
    console.log(
      "🎮 All games data:",
      activeGamesData.data.map((g: any) => ({
        name: g.name,
        status: g.status,
        hostId: g.hostId,
        userId: user?.id,
      }))
    );

    activeGamesData.data.forEach((game: GameState) => {
      const userId = user?.id;
      const isHost = game.hostId === userId;
      const isPlayer = game.players.some((p) => p.userId === userId);
      const isFinished = game.status === "ended";

      const statuses: GameFilter[] = [];

      // Determine all applicable statuses for this game
      if (isHost) statuses.push("created");
      if (isPlayer && !isFinished) statuses.push("playing");
      if ((isHost || isPlayer) && isFinished) statuses.push("finished");
      if (isPlayer && game.status === "lobby") statuses.push("joined");

      if (statuses.length > 0) {
        gameMap.set(game.id, {
          ...game,
          userStatuses: statuses,
          lockedPlayersCount: game.players.filter((p) => p.movesLocked).length,
          totalPlayersCount: game.players.length,
        });
      }
    });
  }

  // Add invitations
  if (invitationsData?.data) {
    invitationsData.data.forEach((invitation: any) => {
      const existingGame = gameMap.get(invitation.game.id);
      if (existingGame) {
        existingGame.userStatuses.push("invited");
      } else {
        console.log("[GAME]", invitation.game);
        gameMap.set(invitation.game.id, {
          ...invitation.game,
          userStatuses: ["invited"],
          lockedPlayersCount:
            invitation.game.players?.filter((p: any) => p.movesLocked).length ||
            0,
          totalPlayersCount: invitation.game.players?.length || 0,
          inviteId: invitation.id,
        });
      }
    });
  }

  // Convert map to array
  const uniqueGames = Array.from(gameMap.values());

  // Filter and search logic
  const filteredGames = useMemo(() => {
    let filtered = uniqueGames;

    // Apply status filters - if no filters active, show all games
    if (activeFilters.size > 0) {
      filtered = filtered.filter((game) =>
        game.userStatuses.some((status) => activeFilters.has(status))
      );
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (game) =>
          game.name.toLowerCase().includes(query) ||
          game.players.some((p) => p.name?.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [allGames, activeFilters, searchQuery]);

  const filters: {
    key: GameFilter;
    label: string;
    icon: React.ReactNode;
    count: number;
  }[] = [
    {
      key: "playing",
      label: "Playing",
      icon: <Play className="w-3 h-3" />,
      count: uniqueGames.filter((g) => g.userStatuses.includes("playing"))
        .length,
    },
    {
      key: "finished",
      label: "Finished",
      icon: <Trophy className="w-3 h-3" />,
      count: uniqueGames.filter((g) => g.userStatuses.includes("finished"))
        .length,
    },
    {
      key: "joined",
      label: "Joined",
      icon: <Users className="w-3 h-3" />,
      count: uniqueGames.filter((g) => g.userStatuses.includes("joined"))
        .length,
    },
    {
      key: "created",
      label: "Created",
      icon: <UserPlus className="w-3 h-3" />,
      count: uniqueGames.filter((g) => g.userStatuses.includes("created"))
        .length,
    },
    {
      key: "invited",
      label: "Invited",
      icon: <Clock className="w-3 h-3" />,
      count: uniqueGames.filter((g) => g.userStatuses.includes("invited"))
        .length,
    },
  ];

  const toggleFilter = (filterKey: GameFilter) => {
    const newFilters = new Set(activeFilters);
    if (newFilters.has(filterKey)) {
      newFilters.delete(filterKey);
    } else {
      newFilters.add(filterKey);
    }
    setActiveFilters(newFilters);
  };

  const clearAllFilters = () => {
    setActiveFilters(new Set());
    setSearchQuery("");
  };

  const getGameStatusInfo = (game: GameWithStatus) => {
    if (game.status === "ended") {
      const winner = game.players.find((p) => p.id === game.winner);
      return {
        text: winner ? `Won by ${winner.name}` : "Game ended",
        color: "text-gray-400",
      };
    }

    if (game.status === "programming") {
      const locked = game.lockedPlayersCount || 0;
      const total = game.totalPlayersCount || game.players.length;
      return {
        text: `Turn ${game.turn} • ${locked}/${total} locked`,
        color: "text-blue-400",
      };
    }

    if (game.status === "lobby") {
      return {
        text: `Waiting for players (${game.players?.length || 0}/${game.config?.maxPlayers || 4})`,
        color: "text-yellow-400",
      };
    }

    return {
      text: game.status.charAt(0).toUpperCase() + game.status.slice(1),
      color: "text-gray-400",
    };
  };

  const renderGameActions = (game: GameWithStatus) => {
    if (game.userStatuses.includes("invited")) {
      return (
        <div className="flex space-x-2">
          <button
            onClick={() =>
              respondToInviteMutation.mutate({
                inviteId: (game as any).inviteId,
                action: "accept",
              })
            }
            className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            disabled={respondToInviteMutation.isPending}
          >
            <Check className="w-3 h-3" />
            <span>Accept</span>
          </button>
          <button
            onClick={() =>
              respondToInviteMutation.mutate({
                inviteId: (game as any).inviteId,
                action: "reject",
              })
            }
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

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search games or players..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Tags */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 mb-2">
          {filters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => toggleFilter(filter.key)}
              className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilters.has(filter.key)
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white"
              }`}
            >
              {filter.icon}
              <span>{filter.label}</span>
              <span className="bg-black bg-opacity-20 text-xs px-1.5 py-0.5 rounded-full">
                {filter.count}
              </span>
            </button>
          ))}
        </div>
        {(activeFilters.size > 0 || searchQuery) && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-400 hover:text-gray-300 underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Games List */}
      <div className="space-y-3">
        {filteredGames.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>
              {searchQuery || activeFilters.size > 0
                ? "No games match your search or filters."
                : "No games found."}
            </p>
          </div>
        ) : (
          filteredGames.map((game) => {
            const statusInfo = getGameStatusInfo(game);
            return (
              <div
                key={game.id}
                className="border border-gray-600 rounded-lg p-4 hover:border-gray-500 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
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
                        <span>{game.players?.length || 0} players</span>
                      </span>

                      {game.turnDeadline && game.status === "programming" && (
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>
                            {DateUtils.formatTimeRemaining(
                              new Date(game.turnDeadline)
                            )}{" "}
                            left
                          </span>
                        </span>
                      )}

                      <span>
                        {game.status === "ended"
                          ? `Ended ${DateUtils.formatRelativeTime(new Date(game.endedAt!))}`
                          : `Created ${DateUtils.formatRelativeTime(new Date(game.createdAt))}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons row */}
                {renderGameActions(game) && (
                  <div className="flex justify-end pt-2 border-t border-gray-700">
                    {renderGameActions(game)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
