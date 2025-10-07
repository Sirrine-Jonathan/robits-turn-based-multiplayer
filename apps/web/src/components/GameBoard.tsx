import React, { useRef, useEffect, memo } from 'react';
import { GameState, Position, Direction, COLORS } from '../types';

interface GameBoardProps {
  gameState: GameState;
  className?: string;
}

export const GameBoard = memo(function GameBoard({ gameState, className = '' }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawBoard(ctx, gameState);
  }, [gameState]);

  const drawBoard = (ctx: CanvasRenderingContext2D, state: GameState) => {
    if (!state || !state.board || !state.robots) {
      console.warn('⚠️ GameBoard: Invalid state provided:', state);
      return;
    }
    
    const { board, robots } = state;
    
    console.log('🎨 GameBoard: Drawing board with robots:', {
      robotsCount: robots?.length || 0,
      robots: robots?.map(r => ({ 
        id: r.id, 
        playerId: r.playerId, 
        position: r.position,
        facing: r.facing 
      })) || []
    }, (prevProps: GameBoardProps, nextProps: GameBoardProps) => {
  // Only re-render if board or robot positions actually changed
  const prevState = prevProps.gameState;
  const nextState = nextProps.gameState;
  
  if (!prevState || !nextState) return false;
  
  // Compare board structure
  if (prevState.board !== nextState.board) return false;
  
  // Compare robot positions and facing
  if (prevState.robots?.length !== nextState.robots?.length) return false;
  
  for (let i = 0; i < (prevState.robots?.length || 0); i++) {
    const prevRobot = prevState.robots[i];
    const nextRobot = nextState.robots[i];
    
    if (prevRobot.position.x !== nextRobot.position.x ||
        prevRobot.position.y !== nextRobot.position.y ||
        prevRobot.facing !== nextRobot.facing ||
        prevRobot.coinsCollected !== nextRobot.coinsCollected) {
      return false;
    }
  }
  
  return true; // No relevant changes, skip re-render
});
    
    const cellSize = 20;
    const boardWidth = board.width * cellSize;
    const boardHeight = board.height * cellSize;

    // Set canvas size
    ctx.canvas.width = boardWidth;
    ctx.canvas.height = boardHeight;

    // Clear canvas
    ctx.fillStyle = COLORS.BOARD.BACKGROUND;
    ctx.fillRect(0, 0, boardWidth, boardHeight);

    // Draw grid
    ctx.strokeStyle = COLORS.BOARD.GRID;
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= board.width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, boardHeight);
      ctx.stroke();
    }
    
    for (let y = 0; y <= board.height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(boardWidth, y * cellSize);
      ctx.stroke();
    }

    // Draw victory zones (edges)
    ctx.fillStyle = COLORS.BOARD.VICTORY_ZONE;
    ctx.globalAlpha = 0.3;
    
    // Top and bottom edges
    ctx.fillRect(0, 0, boardWidth, cellSize);
    ctx.fillRect(0, boardHeight - cellSize, boardWidth, cellSize);
    
    // Left and right edges
    ctx.fillRect(0, 0, cellSize, boardHeight);
    ctx.fillRect(boardWidth - cellSize, 0, cellSize, boardHeight);
    
    ctx.globalAlpha = 1;

    // Draw walls
    ctx.fillStyle = COLORS.BOARD.WALL;
    board.walls.forEach(wall => {
      ctx.fillRect(
        wall.x * cellSize,
        wall.y * cellSize,
        cellSize,
        cellSize
      );
    });

    // Draw coins
    ctx.fillStyle = COLORS.BOARD.COIN;
    board.coins.forEach(coin => {
      const centerX = coin.x * cellSize + cellSize / 2;
      const centerY = coin.y * cellSize + cellSize / 2;
      const radius = cellSize * 0.3;
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fill();
      
      // Add coin symbol
      ctx.fillStyle = COLORS.BOARD.BACKGROUND;
      ctx.font = `${cellSize * 0.4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', centerX, centerY);
      ctx.fillStyle = COLORS.BOARD.COIN;
    });

    // Draw robots
    robots.forEach((robot, index) => {
      // Skip robots with invalid positions
      if (robot.position.x === null || robot.position.y === null) {
        console.log('⚠️ Skipping robot with null position:', robot.id, robot.position);
        return;
      }
      
      const centerX = robot.position.x * cellSize + cellSize / 2;
      const centerY = robot.position.y * cellSize + cellSize / 2;
      const radius = cellSize * 0.4;
      
      // Robot body
      ctx.fillStyle = COLORS.PLAYERS[index % COLORS.PLAYERS.length];
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fill();
      
      // Robot direction indicator - support fractional facing for smooth rotation
      ctx.fillStyle = '#FFFFFF';
      const directionOffset = cellSize * 0.2;
      
      // Convert facing to radians (0=north=-90°, 1=east=0°, 2=south=90°, 3=west=180°)
      const angleRadians = (robot.facing - 1) * Math.PI / 2;
      const indicatorX = centerX + Math.cos(angleRadians) * directionOffset;
      const indicatorY = centerY + Math.sin(angleRadians) * directionOffset;
      
      ctx.beginPath();
      ctx.arc(indicatorX, indicatorY, radius * 0.3, 0, 2 * Math.PI);
      ctx.fill();
      
      // Coin count
      if (robot.coinsCollected > 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${cellSize * 0.3}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          robot.coinsCollected.toString(),
          centerX,
          centerY + cellSize * 0.6
        );
      }
    });
  };

  return (
    <div className={`game-board ${className}`}>
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
});
