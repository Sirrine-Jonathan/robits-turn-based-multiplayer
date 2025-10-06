import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { GameMode, GameVisibility, GAME_CONSTANTS } from '../types';
import { gamesApi } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface CreateGameForm {
  name: string;
  mode: GameMode;
  visibility: GameVisibility;
  boardSize: number;
  maxPlayers: number;
  turnTimeLimit: number;
  wallDensity: number;
  coinDensity: number;
}

export function CreateGamePage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const { register, handleSubmit, watch, formState: { errors } } = useForm<CreateGameForm>({
    defaultValues: {
      name: '',
      mode: GameMode.TurnBased,
      visibility: GameVisibility.Private,
      boardSize: GAME_CONSTANTS.DEFAULT_BOARD_SIZE,
      maxPlayers: 4,
      turnTimeLimit: GAME_CONSTANTS.DEFAULT_TURN_TIME_LIMIT,
      wallDensity: GAME_CONSTANTS.DEFAULT_WALL_DENSITY,
      coinDensity: GAME_CONSTANTS.DEFAULT_COIN_DENSITY,
    }
  });

  const createGameMutation = useMutation({
    mutationFn: (data: CreateGameForm) => gamesApi.create({
      name: data.name,
      mode: data.mode,
      visibility: data.visibility,
      config: {
        boardSize: data.boardSize,
        maxPlayers: data.maxPlayers,
        turnTimeLimit: data.turnTimeLimit,
        wallDensity: data.wallDensity,
        coinDensity: data.coinDensity,
        mode: data.mode,
        visibility: data.visibility,
      }
    }),
    onSuccess: (response) => {
      if (response.success && response.data) {
        navigate(`/game/${response.data.id}`);
      }
    },
    onError: (error: any) => {
      setError(error.response?.data?.error || 'Failed to create game');
    }
  });

  const onSubmit = (data: CreateGameForm) => {
    setError('');
    createGameMutation.mutate(data);
  };

  const watchedMode = watch('mode');

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-100 mb-6">Create New Game</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Game Name */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Game Name
            </label>
            <input
              {...register('name', { 
                required: 'Game name is required',
                minLength: { value: 3, message: 'Name must be at least 3 characters' },
                maxLength: { value: 50, message: 'Name must be less than 50 characters' }
              })}
              type="text"
              className="input"
              placeholder="Enter game name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Game Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Game Mode
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="relative">
                <input
                  {...register('mode')}
                  type="radio"
                  value={GameMode.TurnBased}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-600 rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-gray-700">
                  <h3 className="font-medium text-gray-100">Turn-based</h3>
                  <p className="text-sm text-gray-300 mt-1">
                    Players submit moves and wait for execution
                  </p>
                </div>
              </label>
              
              <label className="relative">
                <input
                  {...register('mode')}
                  type="radio"
                  value={GameMode.RealTime}
                  className="sr-only peer"
                />
                <div className="p-4 border-2 border-gray-600 rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-gray-700">
                  <h3 className="font-medium text-gray-100">Real-time</h3>
                  <p className="text-sm text-gray-300 mt-1">
                    Live programming with immediate execution
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Game Visibility
            </label>
            <select {...register('visibility')} className="input">
              <option value={GameVisibility.Private}>Private (Invite only)</option>
              <option value={GameVisibility.Public}>Public (Anyone can join)</option>
              <option value={GameVisibility.OpenInvite}>Open Invite (Invited players can invite others)</option>
            </select>
          </div>

          {/* Board Configuration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Board Size
              </label>
              <select {...register('boardSize', { valueAsNumber: true })} className="input">
                {GAME_CONSTANTS.BOARD_SIZE_OPTIONS.map(size => (
                  <option key={size} value={size}>{size}×{size}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Max Players
              </label>
              <select {...register('maxPlayers', { valueAsNumber: true })} className="input">
                {Array.from({ length: 9 }, (_, i) => i + 2).map(num => (
                  <option key={num} value={num}>{num} players</option>
                ))}
              </select>
            </div>
          </div>

          {/* Turn Time Limit (only for turn-based) */}
          {watchedMode === GameMode.TurnBased && (
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Turn Time Limit
              </label>
              <select {...register('turnTimeLimit', { valueAsNumber: true })} className="input">
                {GAME_CONSTANTS.TURN_TIME_PRESETS.map(hours => (
                  <option key={hours} value={hours}>
                    {hours === 1 ? '1 hour' : hours < 24 ? `${hours} hours` : `${hours / 24} day${hours / 24 > 1 ? 's' : ''}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Element Density */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Wall Density
              </label>
              <select {...register('wallDensity', { valueAsNumber: true })} className="input">
                {GAME_CONSTANTS.WALL_DENSITY_OPTIONS.map(density => (
                  <option key={density} value={density}>
                    {density} per player
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Coin Density
              </label>
              <select {...register('coinDensity', { valueAsNumber: true })} className="input">
                {GAME_CONSTANTS.COIN_DENSITY_OPTIONS.map(density => (
                  <option key={density} value={density}>
                    {density} per player
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={createGameMutation.isPending}
              className="btn-primary flex-1 flex items-center justify-center space-x-2"
            >
              {createGameMutation.isPending && <LoadingSpinner size="sm" />}
              <span>Create Game</span>
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
