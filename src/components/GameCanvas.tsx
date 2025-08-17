import React, { useRef, useEffect, useCallback } from 'react';
import { useGame, WORLD_CONFIG } from '../contexts/GameContext';
import { ToolType, EnvironmentType, Creature } from '../types';
import { getEnvironmentColor } from '../utils/world';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { 
    gameState, 
    spawnCreature, 
    placeEnvironment, 
    selectCreature, 
    getCreatureAt 
  } = useGame();

  // Canvas dimensions
  const canvasWidth = WORLD_CONFIG.width * WORLD_CONFIG.cellSize;
  const canvasHeight = WORLD_CONFIG.height * WORLD_CONFIG.cellSize;

  // Handle canvas clicks
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) / WORLD_CONFIG.cellSize);
    const y = Math.floor((event.clientY - rect.top) / WORLD_CONFIG.cellSize);

    // Check if clicking on a creature first
    const clickedCreature = getCreatureAt(x, y);
    if (clickedCreature) {
      selectCreature(clickedCreature);
      return;
    }

    // Handle tool placement
    switch (gameState.selectedTool) {
      case ToolType.CREATURE:
        spawnCreature(x, y);
        break;
      case ToolType.FOOD:
        placeEnvironment(x, y, Math.random() > 0.5 ? EnvironmentType.FOOD_PLANT : EnvironmentType.FOOD_FRUIT);
        break;
      case ToolType.WATER:
        placeEnvironment(x, y, Math.random() > 0.3 ? EnvironmentType.WATER_SHALLOW : EnvironmentType.WATER_DEEP);
        break;
      case ToolType.HAZARD:
        placeEnvironment(x, y, Math.random() > 0.5 ? EnvironmentType.HAZARD_LAVA : EnvironmentType.HAZARD_POISON);
        break;
      case ToolType.TERRAIN:
        placeEnvironment(x, y, Math.random() > 0.5 ? EnvironmentType.GRASS : EnvironmentType.ROCK);
        break;
    }
  }, [gameState.selectedTool, spawnCreature, placeEnvironment, selectCreature, getCreatureAt]);

  // Render environment
  const renderEnvironment = useCallback((ctx: CanvasRenderingContext2D) => {
    const { worldGrid } = gameState;
    const { cellSize } = WORLD_CONFIG;

    for (let y = 0; y < worldGrid.length; y++) {
      for (let x = 0; x < worldGrid[y].length; x++) {
        const envType = worldGrid[y][x];
        if (envType !== EnvironmentType.EMPTY) {
          ctx.fillStyle = getEnvironmentColor(envType);
          
          // Add some visual variety to environment tiles
          if (envType === EnvironmentType.GRASS) {
            // Grass with slight variations
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = '#2e7d32';
            ctx.fillRect(x * cellSize + 2, y * cellSize + 2, cellSize - 4, cellSize - 4);
          } else if (envType === EnvironmentType.FOOD_PLANT) {
            // Plant with stem
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = '#1b5e20';
            ctx.fillRect(x * cellSize + 4, y * cellSize + 8, 8, 8);
          } else if (envType === EnvironmentType.FOOD_FRUIT) {
            // Fruit clusters
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = '#ff8f00';
            ctx.beginPath();
            ctx.arc(x * cellSize + 8, y * cellSize + 8, 4, 0, 2 * Math.PI);
            ctx.fill();
          } else if (envType === EnvironmentType.WATER_SHALLOW || envType === EnvironmentType.WATER_DEEP) {
            // Water with ripple effect
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = envType === EnvironmentType.WATER_DEEP ? '#0d47a1' : '#1976d2';
            ctx.fillRect(x * cellSize + 1, y * cellSize + 1, cellSize - 2, cellSize - 2);
          } else if (envType === EnvironmentType.HAZARD_LAVA) {
            // Lava with glow effect
            ctx.fillStyle = '#ff3d00';
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = '#ff6d00';
            ctx.fillRect(x * cellSize + 2, y * cellSize + 2, cellSize - 4, cellSize - 4);
          } else if (envType === EnvironmentType.HAZARD_POISON) {
            // Poison with bubbles
            ctx.fillStyle = '#7b1fa2';
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            ctx.fillStyle = '#9c27b0';
            ctx.beginPath();
            ctx.arc(x * cellSize + 4, y * cellSize + 4, 2, 0, 2 * Math.PI);
            ctx.arc(x * cellSize + 12, y * cellSize + 8, 1, 0, 2 * Math.PI);
            ctx.fill();
          } else {
            // Default rendering
            ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
          }
        }
      }
    }
  }, [gameState.worldGrid]);

  // Render creatures
  const renderCreatures = useCallback((ctx: CanvasRenderingContext2D) => {
    const { creatures, selectedCreature } = gameState;
    const { cellSize } = WORLD_CONFIG;

    creatures.forEach((creature: Creature) => {
      const pixelX = creature.x * cellSize;
      const pixelY = creature.y * cellSize;
      
      // Main body
      const [r, g, b] = creature.baseColor;
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      
      // Draw creature body (circle)
      ctx.beginPath();
      ctx.arc(
        pixelX + cellSize / 2,
        pixelY + cellSize / 2,
        Math.max(3, creature.size * 0.3),
        0,
        2 * Math.PI
      );
      ctx.fill();
      
      // Draw pattern overlay
      if (creature.pattern === 'spots') {
        const [sr, sg, sb] = creature.secondaryColor;
        ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
        ctx.beginPath();
        ctx.arc(pixelX + cellSize / 2 - 2, pixelY + cellSize / 2 - 2, 1, 0, 2 * Math.PI);
        ctx.arc(pixelX + cellSize / 2 + 2, pixelY + cellSize / 2 + 1, 1, 0, 2 * Math.PI);
        ctx.fill();
      } else if (creature.pattern === 'stripes') {
        const [sr, sg, sb] = creature.secondaryColor;
        ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
        ctx.fillRect(pixelX + 2, pixelY + cellSize / 2 - 1, cellSize - 4, 2);
      }
      
      // Draw eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pixelX + cellSize / 2 - 2, pixelY + cellSize / 2 - 2, 1, 0, 2 * Math.PI);
      ctx.arc(pixelX + cellSize / 2 + 2, pixelY + cellSize / 2 - 2, 1, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw pupils
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(pixelX + cellSize / 2 - 2, pixelY + cellSize / 2 - 2, 0.5, 0, 2 * Math.PI);
      ctx.arc(pixelX + cellSize / 2 + 2, pixelY + cellSize / 2 - 2, 0.5, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw energy bar if energy is low
      if (creature.energy < 50) {
        const barWidth = cellSize - 2;
        const barHeight = 2;
        const energyPercentage = creature.energy / 100;
        
        ctx.fillStyle = '#333333';
        ctx.fillRect(pixelX + 1, pixelY - 4, barWidth, barHeight);
        
        ctx.fillStyle = energyPercentage > 0.3 ? '#4caf50' : '#f44336';
        ctx.fillRect(pixelX + 1, pixelY - 4, barWidth * energyPercentage, barHeight);
      }
      
      // Highlight selected creature
      if (selectedCreature && selectedCreature.id === creature.id) {
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(pixelX - 1, pixelY - 1, cellSize + 2, cellSize + 2);
        
        // Draw glow effect
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 10;
        ctx.strokeRect(pixelX - 1, pixelY - 1, cellSize + 2, cellSize + 2);
        ctx.shadowBlur = 0;
      }
      
      // Draw movement animation
      if (creature.isMoving) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.3)`;
        ctx.beginPath();
        ctx.arc(
          pixelX + cellSize / 2,
          pixelY + cellSize / 2,
          creature.size * 0.4,
          0,
          2 * Math.PI
        );
        ctx.fill();
      }
    });
  }, [gameState.creatures, gameState.selectedCreature]);

  // Render grid lines (optional)
  const renderGrid = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;
    
    // Vertical lines
    for (let x = 0; x <= WORLD_CONFIG.width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * WORLD_CONFIG.cellSize, 0);
      ctx.lineTo(x * WORLD_CONFIG.cellSize, canvasHeight);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= WORLD_CONFIG.height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * WORLD_CONFIG.cellSize);
      ctx.lineTo(canvasWidth, y * WORLD_CONFIG.cellSize);
      ctx.stroke();
    }
  }, [canvasWidth, canvasHeight]);

  // Main render function
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Set background
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Render layers
    renderEnvironment(ctx);
    renderCreatures(ctx);
    
    // Optional grid (uncomment to show)
    // renderGrid(ctx);
    
    // Tool preview
    renderToolPreview(ctx);
  }, [canvasWidth, canvasHeight, renderEnvironment, renderCreatures, renderGrid]);

  // Render tool preview
  const renderToolPreview = useCallback((ctx: CanvasRenderingContext2D) => {
    // This would show a preview of what will be placed
    // We'll implement this later for better UX
  }, []);

  // Animation loop
  useEffect(() => {
    let animationFrame: number;
    
    const animate = () => {
      render();
      animationFrame = requestAnimationFrame(animate);
    };
    
    animationFrame = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [render]);

  // Hide loading screen when canvas is ready
  useEffect(() => {
    const hideLoading = () => {
      const loadingElement = document.getElementById('loading');
      if (loadingElement) {
        loadingElement.style.display = 'none';
      }
    };

    // Hide loading after a short delay
    const timer = setTimeout(hideLoading, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-game-bg">
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        onClick={handleCanvasClick}
        className="game-canvas block"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain'
        }}
      />
      
      {/* Canvas overlay info */}
      <div className="absolute top-4 left-4 stats-panel">
        <div className="text-xs text-gray-300">
          <div>Tool: <span className="text-game-accent">{gameState.selectedTool}</span></div>
          <div>Grid: {WORLD_CONFIG.width}×{WORLD_CONFIG.height}</div>
          <div>Click to interact</div>
        </div>
      </div>
      
      {/* Selected creature info overlay */}
      {gameState.selectedCreature && (
        <div className="absolute top-4 right-4 stats-panel max-w-xs">
          <div className="text-sm">
            <div className="text-game-accent font-bold mb-2">
              {gameState.selectedCreature.speciesName}
            </div>
            <div className="text-xs space-y-1">
              <div>Generation: {gameState.selectedCreature.generation}</div>
              <div>Age: {gameState.selectedCreature.age}</div>
              <div>Energy: {Math.round(gameState.selectedCreature.energy)}/100</div>
              <div>Health: {Math.round(gameState.selectedCreature.health)}/100</div>
              <div>Position: ({gameState.selectedCreature.x}, {gameState.selectedCreature.y})</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;