import React, { useRef, useEffect, memo, useState, useCallback } from 'react';
import { GameState, Position, Direction, COLORS } from '../types';

interface GameBoardProps {
  gameState: GameState;
  className?: string;
}

interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
}

interface TouchState {
  lastTouchDistance: number;
  lastTouchCenter: { x: number; y: number };
}

export const GameBoard = memo(function GameBoard({ gameState, className = '' }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [viewState, setViewState] = useState<ViewState>({ zoom: 1, panX: 0, panY: -50 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [touchState, setTouchState] = useState<TouchState>({ lastTouchDistance: 0, lastTouchCenter: { x: 0, y: 0 } });

  const getTouchDistance = (touches: TouchList) => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getTouchCenter = (touches: TouchList) => {
    if (touches.length === 1) {
      return { x: touches[0].clientX, y: touches[0].clientY };
    }
    const x = (touches[0].clientX + touches[1].clientX) / 2;
    const y = (touches[0].clientY + touches[1].clientY) / 2;
    return { x, y };
  };

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.98 : 1.02; // Further reduced to 2% per scroll
    setViewState(prev => ({
      ...prev,
      zoom: Math.max(0.5, Math.min(3, prev.zoom * zoomFactor))
    }));
  }, []);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - lastMousePos.x;
    const deltaY = e.clientY - lastMousePos.y;
    
    setViewState(prev => ({
      ...prev,
      panX: prev.panX + deltaX,
      panY: prev.panY + deltaY
    }));
    
    setLastMousePos({ x: e.clientX, y: e.clientY });
  }, [isDragging, lastMousePos]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch handlers for mobile
  const handleTouchStart = useCallback((e: TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 1) {
      // Single touch - start panning
      setIsDragging(true);
      setLastMousePos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else if (e.touches.length === 2) {
      // Two touches - start pinch zoom
      setIsDragging(false);
      const distance = getTouchDistance(e.touches);
      const center = getTouchCenter(e.touches);
      setTouchState({ lastTouchDistance: distance, lastTouchCenter: center });
    }
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 1 && isDragging) {
      // Single touch - pan
      const deltaX = e.touches[0].clientX - lastMousePos.x;
      const deltaY = e.touches[0].clientY - lastMousePos.y;
      
      setViewState(prev => ({
        ...prev,
        panX: prev.panX + deltaX,
        panY: prev.panY + deltaY
      }));
      
      setLastMousePos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else if (e.touches.length === 2) {
      // Two touches - pinch zoom
      const distance = getTouchDistance(e.touches);
      const center = getTouchCenter(e.touches);
      
      if (touchState.lastTouchDistance > 0) {
        const zoomFactor = distance / touchState.lastTouchDistance;
        setViewState(prev => ({
          ...prev,
          zoom: Math.max(0.5, Math.min(3, prev.zoom * zoomFactor))
        }));
      }
      
      setTouchState({ lastTouchDistance: distance, lastTouchCenter: center });
    }
  }, [isDragging, lastMousePos, touchState]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    setTouchState({ lastTouchDistance: 0, lastTouchCenter: { x: 0, y: 0 } });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('wheel', handleWheel);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleWheel, handleMouseDown, handleMouseMove, handleMouseUp, handleTouchStart, handleTouchMove, handleTouchEnd]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size based on game state (only when game state changes)
    if (gameState?.board) {
      const cellSize = 32;
      const boardWidth = gameState.board.width * cellSize;
      const boardHeight = gameState.board.height * cellSize;
      
      if (canvas.width !== boardWidth || canvas.height !== boardHeight) {
        canvas.width = boardWidth;
        canvas.height = boardHeight;
      }
    }

    drawBoard(ctx, gameState, viewState);
  }, [gameState, viewState]);

  const drawBoard = (ctx: CanvasRenderingContext2D, state: GameState, view: ViewState) => {
    if (!state || !state.board || !state.robots) {
      console.warn('⚠️ GameBoard: Invalid state provided:', state);
      return;
    }
    
    const { board, robots } = state;
    
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Apply zoom and pan transformations
    ctx.save();
    ctx.translate(view.panX, view.panY);
    ctx.scale(view.zoom, view.zoom);
    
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
    
    const cellSize = 32; // Increased from 20 for better visibility
    const boardWidth = board.width * cellSize;
    const boardHeight = board.height * cellSize;

    // Clear canvas and fill background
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

    // Draw conveyor belts
    board.conveyorBelts?.forEach(belt => {
      const x = belt.position.x * cellSize;
      const y = belt.position.y * cellSize;
      
      ctx.fillStyle = '#4A90E2';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      // Draw arrow
      ctx.fillStyle = '#FFFFFF';
      const centerX = x + cellSize / 2;
      const centerY = y + cellSize / 2;
      const arrowSize = cellSize * 0.3;
      
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((belt.direction - 1) * Math.PI / 2);
      
      ctx.beginPath();
      ctx.moveTo(-arrowSize/2, 0);
      ctx.lineTo(arrowSize/2, 0);
      ctx.lineTo(arrowSize/3, -arrowSize/3);
      ctx.moveTo(arrowSize/2, 0);
      ctx.lineTo(arrowSize/3, arrowSize/3);
      ctx.stroke();
      ctx.restore();
    });

    // Draw push walls
    board.pushWalls?.forEach(wall => {
      const x = wall.position.x * cellSize;
      const y = wall.position.y * cellSize;
      
      ctx.fillStyle = '#E74C3C';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      // Draw push indicator
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `${cellSize * 0.4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', x + cellSize/2, y + cellSize/2);
    });

    // Draw pit traps
    board.pitTraps?.forEach(trap => {
      const x = trap.position.x * cellSize;
      const y = trap.position.y * cellSize;
      const isOpen = trap.openTurns.includes(state.turn);
      
      ctx.fillStyle = isOpen ? '#2C3E50' : '#95A5A6';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      if (isOpen) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${cellSize * 0.3}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('X', x + cellSize/2, y + cellSize/2);
      }
    });

    // Draw laser barriers
    board.laserBarriers?.forEach((barrier, index) => {
      const x = barrier.position.x * cellSize;
      const y = barrier.position.y * cellSize;
      const isActive = barrier.activeTurns.includes(state.turn);
      
      ctx.fillStyle = isActive ? '#FF0000' : '#FFB6C1';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      if (isActive) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${cellSize * 0.3}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', x + cellSize/2, y + cellSize/2);
        
        // Draw laser line to paired barrier
        const pairedIndex = index % 2 === 0 ? index + 1 : index - 1;
        const pairedBarrier = board.laserBarriers?.[pairedIndex];
        
        if (pairedBarrier && pairedBarrier.activeTurns.includes(state.turn)) {
          ctx.strokeStyle = '#FF0000';
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 5]);
          
          ctx.beginPath();
          ctx.moveTo(x + cellSize/2, y + cellSize/2);
          ctx.lineTo(
            pairedBarrier.position.x * cellSize + cellSize/2,
            pairedBarrier.position.y * cellSize + cellSize/2
          );
          ctx.stroke();
          ctx.setLineDash([]); // Reset line dash
        }
      }
    });

    // Draw coin spawners
    board.coinSpawners?.forEach(spawner => {
      const x = spawner.position.x * cellSize;
      const y = spawner.position.y * cellSize;
      
      ctx.fillStyle = '#F39C12';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `${cellSize * 0.4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', x + cellSize/2, y + cellSize/2);
    });

    // Draw rotation tiles
    board.rotationTiles?.forEach(tile => {
      const x = tile.position.x * cellSize;
      const y = tile.position.y * cellSize;
      
      ctx.fillStyle = '#9B59B6';
      ctx.fillRect(x, y, cellSize, cellSize);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `${cellSize * 0.4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.clockwise ? '↻' : '↺', x + cellSize/2, y + cellSize/2);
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
    
    // Restore transformation matrix
    ctx.restore();
  };

  return (
    <div className={`game-board relative w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-auto cursor-grab active:cursor-grabbing"
        style={{ imageRendering: 'pixelated' }}
      />
      
      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2">
        <button
          onClick={() => setViewState(prev => ({ ...prev, zoom: Math.min(3, prev.zoom * 1.2) }))}
          className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded shadow-lg"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => setViewState(prev => ({ ...prev, zoom: Math.max(0.5, prev.zoom / 1.2) }))}
          className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded shadow-lg"
          title="Zoom Out"
        >
          −
        </button>
        <button
          onClick={() => setViewState({ zoom: 1, panX: 0, panY: 0 })}
          className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded shadow-lg text-xs"
          title="Reset View"
        >
          ⌂
        </button>
      </div>
      
      {/* View info */}
      <div className="absolute bottom-4 right-4 bg-gray-800 text-white px-2 py-1 rounded text-xs">
        Zoom: {Math.round(viewState.zoom * 100)}%
      </div>
    </div>
  );
});
