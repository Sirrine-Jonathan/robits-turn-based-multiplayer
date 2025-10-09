import React, { useState } from "react";
import { Command, CommandType } from "../types";
import { ArrowUp, RotateCcw, RotateCw, Trash2, Lock } from "lucide-react";

interface CommandPaletteProps {
  program: Command[];
  onAddCommand: (type: CommandType) => void;
  onRemoveCommand: (index: number) => void;
  onClearProgram: () => void;
  onLockMoves?: () => void;
  canLockMoves?: boolean;
  lockMovesDisabled?: boolean;
  disabled?: boolean;
}

export function CommandPalette({
  program,
  onAddCommand,
  onRemoveCommand,
  onClearProgram,
  onLockMoves,
  canLockMoves = false,
  lockMovesDisabled = false,
  disabled = false,
}: CommandPaletteProps) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const commands = [
    {
      type: CommandType.MoveForward,
      label: "Forward",
      icon: ArrowUp,
      color: "bg-blue-500 hover:bg-blue-600",
    },
    {
      type: CommandType.TurnLeft,
      label: "Turn Left",
      icon: RotateCcw,
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      type: CommandType.TurnRight,
      label: "Turn Right",
      icon: RotateCw,
      color: "bg-purple-500 hover:bg-purple-600",
    },
  ];

  const canAddCommand = program.length < 7;

  function getColor(index: number) {
    if (program[index] && commands) {
      return (
        commands.find((c) => c && c.type === program[index].type)?.color ||
        "bg-gray-700"
      );
    }
  }

  return (
    <div className="card">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-100 mb-3">
          Program Commands
        </h3>
        <div className="flex items-center space-x-2 w-full">
          {canLockMoves && (
            <button
              onClick={onLockMoves}
              disabled={lockMovesDisabled || program.length === 0}
              className="btn-success text-sm flex items-center space-x-1 flex-1"
            >
              <Lock className="w-4 h-4" />
              <span>Lock Moves</span>
            </button>
          )}
          <button
            onClick={() => setShowClearConfirm(true)}
            disabled={disabled || program.length === 0}
            className="btn-secondary text-sm flex items-center space-x-1 flex-1"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">
              Clear Program?
            </h3>
            <p className="text-gray-300 mb-6">
              This will remove all commands from your program. This action
              cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClearProgram();
                  setShowClearConfirm(false);
                }}
                className="btn-danger flex-1"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Command Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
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
                  index < program.length ? getColor(index) : "bg-gray-200"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="min-h-[60px] bg-gray-50 rounded-lg p-3 border-2 border-dashed border-gray-600  mb-6">
          {program.length === 0 ? (
            <p className="text-gray-300 text-sm text-center py-4">
              Add commands to program your robot
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {program.map((command, index) => {
                const cmd = commands.find((c) => c.type === command.type);
                if (!cmd) return null;

                const Icon = cmd.icon;
                return (
                  <div
                    key={command.id}
                    className={`flex items-center justify-between space-x-2 ${getColor(index)} rounded-lg px-3 py-2 border group w-full`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-white">{index + 1}</span>
                      <Icon className="w-4 h-4 text-white" />
                      <span className="text-sm text-white">{cmd.label}</span>
                    </div>
                    <button
                      onClick={() => onRemoveCommand(index)}
                      disabled={disabled}
                      className="text-red-500 hover:text-red-700 opacity-80 group-hover:opacity-100 transition-opacity disabled:opacity-0 disabled:group-hover:opacity-0"
                    >
                      <Trash2 className="w-4 h-4" />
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
