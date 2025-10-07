import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export function GameElementsReference() {
  const [isExpanded, setIsExpanded] = useState(false);

  const gameElements = [
    {
      name: 'Conveyor Belts',
      color: 'bg-blue-500',
      symbol: '→',
      description: 'Blue tiles with directional arrows that automatically push robots in the indicated direction after their move completes.',
      effect: 'Robots are pushed even if they don\'t move that turn.',
      visual: 'Blue background with white arrow showing push direction'
    },
    {
      name: 'Push Walls',
      color: 'bg-red-500',
      symbol: '!',
      description: 'Red tiles that activate on specific turns and push any robot on adjacent tiles away from the wall.',
      effect: 'Check turn indicators to know when they activate.',
      visual: 'Red background with white exclamation mark'
    },
    {
      name: 'Pit Traps',
      color: 'bg-gray-800',
      symbol: 'X',
      description: 'Gray tiles that open into pits on predetermined turns. Robots that fall in are eliminated or respawn at their starting position.',
      effect: 'Closed pits appear gray, open pits are dark with an X symbol.',
      visual: 'Gray when closed, dark gray with white X when open'
    },
    {
      name: 'Laser Barriers',
      color: 'bg-red-600',
      symbol: '⚡',
      description: 'Energy barriers that turn on and off in patterns. Block robot movement when active, allow passage when inactive.',
      effect: 'Active barriers are bright red with lightning symbol, inactive are light pink.',
      visual: 'Bright red with ⚡ when active, light pink when inactive'
    },
    {
      name: 'Coin Spawners',
      color: 'bg-orange-500',
      symbol: '$',
      description: 'Orange tiles that generate new coins periodically during the game, adding dynamic resource management.',
      effect: 'New coins appear on these tiles every few turns.',
      visual: 'Orange background with white dollar sign'
    },
    {
      name: 'Rotation Tiles',
      color: 'bg-purple-500',
      symbol: '↻',
      description: 'Purple tiles that automatically rotate robots when stepped on, regardless of their programmed moves.',
      effect: 'Shows ↻ for clockwise rotation or ↺ for counter-clockwise.',
      visual: 'Purple background with rotation arrow symbol'
    }
  ];

  return (
    <div className="card">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <div className="flex items-center space-x-2">
          <HelpCircle className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-100">Game Elements Reference</h3>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      
      {isExpanded && (
        <div className="mt-4 space-y-4">
          <p className="text-gray-300 text-sm mb-4">
            Advanced game elements add strategic depth to the board. Here's what each element does:
          </p>
          
          {gameElements.map((element, index) => (
            <div key={index} className="border border-gray-600 rounded-lg p-4">
              <div className="flex items-start space-x-3 mb-2">
                <div className={`w-8 h-8 ${element.color} rounded flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white text-xs font-bold">{element.symbol}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-100 mb-1">{element.name}</h4>
                  <p className="text-gray-300 text-sm mb-2">{element.description}</p>
                  <div className="space-y-1">
                    <p className="text-gray-400 text-xs">
                      <span className="font-medium">Effect:</span> {element.effect}
                    </p>
                    <p className="text-gray-400 text-xs">
                      <span className="font-medium">Visual:</span> {element.visual}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          <div className="mt-4 p-3 bg-gray-700 rounded-lg">
            <h4 className="font-semibold text-gray-100 mb-2">Strategy Tips</h4>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• Plan your moves considering element activation timing</li>
              <li>• Use conveyor belts to your advantage for efficient movement</li>
              <li>• Avoid pit traps and laser barriers when they're active</li>
              <li>• Position near coin spawners for easy collection</li>
              <li>• Account for rotation tiles when planning your path</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}