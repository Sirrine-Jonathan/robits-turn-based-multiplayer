import React, { useState, useEffect } from 'react';
import { GameBoard } from './GameBoard';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface TurnReplayProps {
  executionHistory: any;
  currentGameState: any;
  onReplayComplete: () => void;
}

export function TurnReplay({ executionHistory, currentGameState, onReplayComplete }: TurnReplayProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  // Apply turn-start effects (push walls, coin spawners)
  const applyTurnStartEffects = (gameState: any, currentTurn: number) => {
    const board = gameState.board;
    
    // Push wall effects
    board.pushWalls?.forEach((pushWall: any) => {
      if (pushWall.activeTurns.includes(currentTurn)) {
        const directions = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
        const delta = directions[pushWall.pushDirection];
        
        // Find robots adjacent to push wall
        gameState.robots.forEach((robot: any) => {
          const distance = Math.abs(robot.position.x - pushWall.position.x) + 
                          Math.abs(robot.position.y - pushWall.position.y);
          if (distance === 1) {
            const pushedX = robot.position.x + delta.x;
            const pushedY = robot.position.y + delta.y;
            
            // Only push if valid position
            if (pushedX >= 0 && pushedX < board.width && pushedY >= 0 && pushedY < board.height &&
                !board.walls.some((wall: any) => wall.x === pushedX && wall.y === pushedY) &&
                !gameState.robots.some((r: any) => r.id !== robot.id && r.position.x === pushedX && r.position.y === pushedY)) {
              robot.position.x = pushedX;
              robot.position.y = pushedY;
              console.log('💥 Push wall moved robot to:', {x: pushedX, y: pushedY});
            }
          }
        });
      }
    });

    // Coin spawner effects
    board.coinSpawners?.forEach((spawner: any) => {
      if (spawner.spawnTurns.includes(currentTurn)) {
        // Only spawn if position is empty
        const isEmpty = !board.coins.some((coin: any) => coin.x === spawner.position.x && coin.y === spawner.position.y) &&
                       !gameState.robots.some((robot: any) => robot.position.x === spawner.position.x && robot.position.y === spawner.position.y);
        
        if (isEmpty) {
          board.coins.push({ x: spawner.position.x, y: spawner.position.y });
          console.log('🪙 Coin spawner created coin at:', spawner.position);
        }
      }
    });
  };

  const [hasCompleted, setHasCompleted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Initialize replay state with starting positions
  const [replayGameState, setReplayGameState] = useState(() => {
    if (executionHistory.startingRobotPositions) {
      // Create initial state with starting robot positions
      const initialState = JSON.parse(JSON.stringify(currentGameState));
      
      // Restore robot positions to start of turn
      executionHistory.startingRobotPositions.forEach((startPos: any) => {
        const robot = initialState.robots.find((r: any) => r.playerId === startPos.playerId);
        if (robot) {
          robot.position = startPos.position;
          robot.facing = startPos.facing;
          robot.coinsCollected = startPos.coinsCollected || 0; // Reset coin count to start of turn
        }
      });
      
      // If there's pre-execution state with board data, use that for coins
      if (executionHistory.preExecutionState && executionHistory.preExecutionState.board) {
        initialState.board = JSON.parse(JSON.stringify(executionHistory.preExecutionState.board));
        console.log('🪙 Restored pre-execution board state with coins:', initialState.board.coins?.length || 0);
      }
      
      // Apply turn-start effects (push walls, coin spawners)
      applyTurnStartEffects(initialState, executionHistory.turn || 1);
      
      return initialState;
    }
    return currentGameState;
  });

  console.log('🎬 TurnReplay initialized:', {
    hasExecutionHistory: !!executionHistory,
    hasPreState: !!executionHistory?.preExecutionState,
    hasPostState: !!executionHistory?.postExecutionState,
    hasPlayerMoves: !!executionHistory?.playerMoves,
    playerMovesCount: executionHistory?.playerMoves?.length || 0
  });

  if (!executionHistory || !executionHistory.playerMoves) {
    return <div className="text-gray-400">No replay data available</div>;
  }

  // Show replay with available player moves data
  if (!executionHistory.playerMoves || executionHistory.playerMoves.length === 0) {
    return (
      <div className="text-center text-gray-400">
        <p>Turn {executionHistory.turn} completed</p>
        <p className="text-sm">No player moves to replay</p>
      </div>
    );
  }

  const playerMoves = executionHistory.playerMoves.sort((a: any, b: any) => 
    new Date(a.lockedAt).getTime() - new Date(b.lockedAt).getTime()
  );

  useEffect(() => {
    if (!isPlaying || hasCompleted || isAnimating) return;

    const executeNextMove = async () => {
      const currentPlayer = playerMoves[currentPlayerIndex];
      
      if (!currentPlayer || currentMoveIndex >= currentPlayer.moves.length) {
        // Move to next player
        if (currentPlayerIndex >= playerMoves.length - 1) {
          // All players done - show final state
          setReplayGameState(currentGameState);
          setIsPlaying(false);
          setHasCompleted(true);
          console.log('🎬 Replay completed');
          setTimeout(() => onReplayComplete(), 1000);
          return;
        }
        setCurrentPlayerIndex(prev => prev + 1);
        setCurrentMoveIndex(0);
        return;
      }

      // Animate the current move
      const currentMove = currentPlayer.moves[currentMoveIndex];
      console.log('🎬 Executing move:', currentMove, 'for player:', currentPlayer.playerName);
      
      setIsAnimating(true);
      await animateMove(currentPlayer.playerId, currentMove);
      setCurrentMoveIndex(prev => prev + 1);
      setIsAnimating(false);
    };

    const timeout = setTimeout(executeNextMove, 500); // Pause between moves
    return () => clearTimeout(timeout);
  }, [isPlaying, currentPlayerIndex, currentMoveIndex, playerMoves, onReplayComplete, hasCompleted, isAnimating, replayGameState, currentGameState]);

  // Animate a single move with smooth transitions
  const animateMove = async (playerId: string, command: any) => {
    const robot = replayGameState.robots.find((r: any) => r.playerId === playerId);
    if (!robot) return;

    if (command.type === 'move_forward' || command.type === 'MoveForward') {
      // Animate movement with intermediate frames
      const startPos = { ...robot.position };
      const directions = [
        {x: 0, y: -1}, // 0: north
        {x: 1, y: 0},  // 1: east  
        {x: 0, y: 1},  // 2: south
        {x: -1, y: 0}  // 3: west
      ];
      const delta = directions[robot.facing];
      const endPos = {
        x: startPos.x + delta.x,
        y: startPos.y + delta.y
      };

      // Check boundaries and walls
      if (endPos.x < 0 || endPos.x >= replayGameState.board.width || 
          endPos.y < 0 || endPos.y >= replayGameState.board.height) {
        return; // Don't animate invalid moves
      }
      
      // Check for wall collision
      const hasWall = replayGameState.board.walls.some((wall: any) => 
        wall.x === endPos.x && wall.y === endPos.y
      );
      
      if (hasWall) {
        console.log('🧱 Move blocked by wall at:', endPos);
        return; // Don't animate moves into walls
      }

      // Check for laser barrier collision
      const currentTurn = executionHistory.turn || 1;
      const activeBarrier = replayGameState.board.laserBarriers?.find((barrier: any) => 
        barrier.position.x === endPos.x && barrier.position.y === endPos.y && 
        barrier.activeTurns.includes(currentTurn)
      );
      
      if (activeBarrier) {
        console.log('⚡ Move blocked by laser barrier at:', endPos);
        return; // Don't animate moves into active laser barriers
      }

      // Check for robot collision
      const hasRobotCollision = replayGameState.robots.some((r: any) => 
        r.playerId !== playerId && r.position.x === endPos.x && r.position.y === endPos.y
      );
      
      if (hasRobotCollision) {
        console.log('🤖 Move blocked by robot collision at:', endPos);
        return; // Don't animate moves into occupied tiles
      }

      // Animate in 5 steps over 400ms
      for (let step = 1; step <= 5; step++) {
        await new Promise(resolve => setTimeout(resolve, 80));
        const progress = step / 5;
        const newState = JSON.parse(JSON.stringify(replayGameState));
        const animRobot = newState.robots.find((r: any) => r.playerId === playerId);
        if (animRobot) {
          animRobot.position.x = startPos.x + (delta.x * progress);
          animRobot.position.y = startPos.y + (delta.y * progress);
          
          // On final step, check for coin collection
          if (step === 5) {
            const finalX = Math.round(animRobot.position.x);
            const finalY = Math.round(animRobot.position.y);
            
            // Check if there's a coin at the final position
            const coinIndex = newState.board.coins.findIndex((coin: any) => 
              coin.x === finalX && coin.y === finalY
            );
            
            if (coinIndex !== -1) {
              // Remove coin and increment robot's coin count
              newState.board.coins.splice(coinIndex, 1);
              animRobot.coinsCollected = (animRobot.coinsCollected || 0) + 1;
              console.log('🪙 Coin collected at:', { x: finalX, y: finalY });
            }
            
            // Apply post-move element effects
            applyElementEffects(newState, animRobot, finalX, finalY);
            
            // Ensure final position is exact integers
            animRobot.position.x = finalX;
            animRobot.position.y = finalY;
          }
          
          setReplayGameState(newState);
        }
      }
    } else {
      // Animate smooth 90-degree rotation with fractional steps
      const startFacing = robot.facing;
      let endFacing;
      
      if (command.type === 'turn_left' || command.type === 'TurnLeft') {
        endFacing = (startFacing + 3) % 4;
      } else if (command.type === 'turn_right' || command.type === 'TurnRight') {
        endFacing = (startFacing + 1) % 4;
      } else {
        return;
      }

      // Calculate rotation direction (handle wrapping around 0/3)
      let rotationDelta;
      if (command.type.includes('left')) {
        rotationDelta = startFacing === 0 ? -1 : -1; // Always -1 for left
      } else {
        rotationDelta = startFacing === 3 ? -3 : 1; // Handle 3->0 wrap for right
      }

      // Animate rotation in 8 steps over 320ms
      for (let step = 1; step <= 8; step++) {
        await new Promise(resolve => setTimeout(resolve, 40));
        const progress = step / 8;
        const newState = JSON.parse(JSON.stringify(replayGameState));
        const animRobot = newState.robots.find((r: any) => r.playerId === playerId);
        if (animRobot) {
          if (step === 8) {
            animRobot.facing = endFacing; // Final step uses exact end facing
          } else {
            animRobot.facing = startFacing + (rotationDelta * progress);
          }
          setReplayGameState(newState);
        }
      }
      
      await new Promise(resolve => setTimeout(resolve, 200)); // Pause after rotation
    }
  };

  // Simple move simulation function
  const simulateMove = (gameState: any, playerId: string, command: any) => {
    const newState = JSON.parse(JSON.stringify(gameState)); // Deep clone
    const robot = newState.robots.find((r: any) => r.playerId === playerId);
    
    if (!robot) {
      console.log('🎬 Robot not found for player:', playerId);
      return newState;
    }

    console.log('🎬 Simulating command:', command.type, 'for robot at:', robot.position, 'facing:', robot.facing);

    switch (command.type) {
      case 'MoveForward':
      case 'move_forward':
        // Handle numeric directions: 0=north, 1=east, 2=south, 3=west
        const directions = [
          {x: 0, y: -1}, // 0: north
          {x: 1, y: 0},  // 1: east  
          {x: 0, y: 1},  // 2: south
          {x: -1, y: 0}  // 3: west
        ];
        const delta = directions[robot.facing];
        if (delta) {
          const newX = robot.position.x + delta.x;
          const newY = robot.position.y + delta.y;
          // Basic boundary check
          if (newX >= 0 && newX < newState.board.width && newY >= 0 && newY < newState.board.height) {
            robot.position.x = newX;
            robot.position.y = newY;
            console.log('🎬 Moved robot to:', robot.position);
          } else {
            console.log('🎬 Move blocked by boundary');
          }
        }
        break;
      case 'TurnLeft':
      case 'turn_left':
        // Rotate left: 0->3, 1->0, 2->1, 3->2
        robot.facing = (robot.facing + 3) % 4;
        console.log('🎬 Turned left, now facing:', robot.facing);
        break;
      case 'TurnRight':
      case 'turn_right':
        // Rotate right: 0->1, 1->2, 2->3, 3->0
        robot.facing = (robot.facing + 1) % 4;
        console.log('🎬 Turned right, now facing:', robot.facing);
        break;
      default:
        console.log('🎬 Unknown command type:', command.type);
    }
    
    return newState;
  };

  // Apply game element effects after robot movement
  const applyElementEffects = (gameState: any, robot: any, x: number, y: number) => {
    const board = gameState.board;
    const currentTurn = executionHistory.turn || 1;
    
    // Conveyor belt effect
    const conveyorBelt = board.conveyorBelts?.find((belt: any) => 
      belt.position.x === x && belt.position.y === y
    );
    if (conveyorBelt) {
      const directions = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
      const delta = directions[conveyorBelt.direction];
      const pushedX = x + delta.x;
      const pushedY = y + delta.y;
      
      // Only push if valid position
      if (pushedX >= 0 && pushedX < board.width && pushedY >= 0 && pushedY < board.height &&
          !board.walls.some((wall: any) => wall.x === pushedX && wall.y === pushedY) &&
          !gameState.robots.some((r: any) => r.id !== robot.id && r.position.x === pushedX && r.position.y === pushedY)) {
        robot.position.x = pushedX;
        robot.position.y = pushedY;
        console.log('🔄 Conveyor belt pushed robot to:', {x: pushedX, y: pushedY});
      }
    }

    // Rotation tile effect
    const rotationTile = board.rotationTiles?.find((tile: any) => 
      tile.position.x === x && tile.position.y === y
    );
    if (rotationTile) {
      robot.facing = rotationTile.clockwise ? 
        (robot.facing + 1) % 4 : 
        (robot.facing + 3) % 4;
      console.log('🔄 Rotation tile rotated robot to facing:', robot.facing);
    }

    // Pit trap effect
    const pitTrap = board.pitTraps?.find((trap: any) => 
      trap.position.x === x && trap.position.y === y && trap.openTurns.includes(currentTurn)
    );
    if (pitTrap) {
      // Robot falls in pit - respawn at edge with coin penalty
      const edgePositions = [
        {x: 1, y: 1}, {x: board.width-2, y: 1}, 
        {x: board.width-2, y: board.height-2}, {x: 1, y: board.height-2}
      ];
      robot.position = edgePositions[Math.floor(Math.random() * edgePositions.length)];
      robot.coinsCollected = Math.max(0, robot.coinsCollected - 1);
      console.log('💀 Robot fell in pit, respawned at:', robot.position);
    }
  };

  const currentPlayer = playerMoves[currentPlayerIndex];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-100 mb-2">
          Turn {executionHistory.turn} Replay
        </h3>
        
        {currentPlayer && (
          <div className="mb-4 p-3 bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-300">
              Executing moves for: <span className="font-semibold text-gray-100">{currentPlayer.playerName}</span>
            </p>
            <p className="text-xs text-gray-400">
              Move {Math.min(currentMoveIndex + 1, currentPlayer.moves.length)} of {currentPlayer.moves.length}
            </p>
          </div>
        )}

        <div className="flex justify-center">
          {replayGameState ? (
            <GameBoard gameState={replayGameState} />
          ) : (
            <div className="text-gray-400">Loading replay...</div>
          )}
        </div>
      </div>
    </div>
  );
}
