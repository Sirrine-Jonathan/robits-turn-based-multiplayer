import React from 'react';
import { Command, CommandType, GameUtils } from '../types';
import { ArrowUp, RotateCcw, RotateCw, Trash2 } from 'lucide-react';

interface CommandPaletteProps {
  program: Command[];
  onAddCommand: (type: CommandType) => void;
  onRemoveCommand: (index: number) => void;
  onClearProgram: () => void;
  disabled?: boolean;
}

export function CommandPalette({
  program,
  onAddCommand,
  onRemoveCommand,
  onClearProgram,
  disabled = false
}: CommandPaletteProps) {
  const commands = [
    {
      type: CommandType.MoveForward,
      label: 'Move Forward',
      icon: ArrowUp,
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      type: CommandType.TurnLeft,
      label: 'Turn Left',
      icon: RotateCcw,
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      type: CommandType.TurnRight,
      label: 'Turn Right',
      icon: RotateCw,
      color: 'bg-purple-500 hover:bg-purple-600',
    },
  ];

  const canAddCommand = program.length < 7;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-100">Program Commands</h3>
        <button
          onClick={onClearProgram}
          disabled={disabled || program.length === 0}
          className="btn-secondary text-sm flex items-center space-x-1"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear</span>
        </button>
      </div>

      {/* Command Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {commands.map((cmd) => {
          const Icon = cmd.icon;
          return (
            <button
              key={cmd.type}
              onClick={() => onAddCommand(cmd.type)}
              disabled={disabled || !canAddCommand}
              className={`${cmd.color} text-white p-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center space-y-2`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-sm font-medium">{cmd.label}</span>
            </button>
          );
        })}
      </div>

      {/* Program Display */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-200">
            Current Program ({program.length}/7)
          </span>
          <div className="flex space-x-1">
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index < program.length ? 'bg-gray-7000' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="min-h-[60px] bg-gray-50 rounded-lg p-3 border-2 border-dashed border-gray-600">
          {program.length === 0 ? (
            <p className="text-gray-300 text-sm text-center py-4">
              Add commands to program your robot
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {program.map((command, index) => {
                const cmd = commands.find(c => c.type === command.type);
                if (!cmd) return null;
                
                const Icon = cmd.icon;
                return (
                  <div
                    key={command.id}
                    className="flex items-center space-x-2 bg-white rounded-lg px-3 py-2 border border-gray-600 group"
                  >
                    <span className="text-xs text-gray-300">{index + 1}</span>
                    <Icon className="w-4 h-4 text-gray-300" />
                    <span className="text-sm text-gray-200">{cmd.label}</span>
                    <button
                      onClick={() => onRemoveCommand(index)}
                      disabled={disabled}
                      className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
