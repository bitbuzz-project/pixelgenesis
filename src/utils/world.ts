import { EnvironmentType, Position } from '../types';

// Check if position is valid within world bounds
export const isValidPosition = (x: number, y: number, width: number, height: number): boolean => {
  return x >= 0 && x < width && y >= 0 && y < height;
};

// Get random position within world bounds
export const getRandomPosition = (width: number, height: number): Position => {
  return [
    Math.floor(Math.random() * width),
    Math.floor(Math.random() * height)
  ];
};

// Get safe spawn position (away from hazards)
export const getSafeSpawnPosition = (
  width: number, 
  height: number, 
  worldGrid: EnvironmentType[][]
): Position => {
  let attempts = 0;
  const maxAttempts = 50;
  
  while (attempts < maxAttempts) {
    const [x, y] = getRandomPosition(width, height);
    const envType = worldGrid[y][x];
    
    // Check if position is safe (not a hazard or rock)
    if (envType !== EnvironmentType.HAZARD_LAVA && 
        envType !== EnvironmentType.HAZARD_POISON && 
        envType !== EnvironmentType.ROCK) {
      
      // Check nearby area for safety
      let safeArea = true;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const checkX = x + dx;
          const checkY = y + dy;
          
          if (isValidPosition(checkX, checkY, width, height)) {
            const nearbyEnv = worldGrid[checkY][checkX];
            if (nearbyEnv === EnvironmentType.HAZARD_LAVA || 
                nearbyEnv === EnvironmentType.HAZARD_POISON) {
              safeArea = false;
              break;
            }
          }
        }
        if (!safeArea) break;
      }
      
      if (safeArea) {
        return [x, y];
      }
    }
    
    attempts++;
  }
  
  // Fallback to any empty position if no safe position found
  return getRandomPosition(width, height);
};

// Calculate distance between two positions
export const calculateDistance = (pos1: Position, pos2: Position): number => {
  const [x1, y1] = pos1;
  const [x2, y2] = pos2;
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
};

// Calculate Manhattan distance (grid-based movement)
export const calculateManhattanDistance = (pos1: Position, pos2: Position): number => {
  const [x1, y1] = pos1;
  const [x2, y2] = pos2;
  return Math.abs(x2 - x1) + Math.abs(y2 - y1);
};

// Get all positions within a radius
export const getPositionsInRadius = (
  center: Position, 
  radius: number, 
  width: number, 
  height: number
): Position[] => {
  const positions: Position[] = [];
  const [centerX, centerY] = center;
  
  for (let x = centerX - radius; x <= centerX + radius; x++) {
    for (let y = centerY - radius; y <= centerY + radius; y++) {
      if (isValidPosition(x, y, width, height)) {
        const distance = calculateManhattanDistance(center, [x, y]);
        if (distance <= radius) {
          positions.push([x, y]);
        }
      }
    }
  }
  
  return positions;
};

// Get neighbors of a position (8-directional)
export const getNeighbors = (
  position: Position, 
  width: number, 
  height: number, 
  includeDiagonals: boolean = true
): Position[] => {
  const [x, y] = position;
  const neighbors: Position[] = [];
  
  const directions = includeDiagonals 
    ? [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
    : [[-1, 0], [0, -1], [0, 1], [1, 0]];
  
  directions.forEach(([dx, dy]) => {
    const newX = x + dx;
    const newY = y + dy;
    
    if (isValidPosition(newX, newY, width, height)) {
      neighbors.push([newX, newY]);
    }
  });
  
  return neighbors;
};

// Find path between two positions (simple A* implementation)
export const findPath = (
  start: Position, 
  end: Position, 
  worldGrid: EnvironmentType[][],
  width: number,
  height: number
): Position[] => {
  const [startX, startY] = start;
  const [endX, endY] = end;
  
  // Simple case: direct line if no obstacles
  if (isDirectPathClear(start, end, worldGrid, width, height)) {
    return getDirectPath(start, end);
  }
  
  // A* pathfinding implementation
  interface Node {
    x: number;
    y: number;
    g: number; // Cost from start
    h: number; // Heuristic to end
    f: number; // Total cost
    parent: Node | null;
  }
  
  const openSet: Node[] = [];
  const closedSet: Set<string> = new Set();
  
  const startNode: Node = {
    x: startX,
    y: startY,
    g: 0,
    h: calculateManhattanDistance(start, end),
    f: 0,
    parent: null
  };
  startNode.f = startNode.g + startNode.h;
  
  openSet.push(startNode);
  
  while (openSet.length > 0) {
    // Find node with lowest f score
    let currentNode = openSet[0];
    let currentIndex = 0;
    
    for (let i = 1; i < openSet.length; i++) {
      if (openSet[i].f < currentNode.f) {
        currentNode = openSet[i];
        currentIndex = i;
      }
    }
    
    // Remove current node from open set
    openSet.splice(currentIndex, 1);
    closedSet.add(`${currentNode.x},${currentNode.y}`);
    
    // Check if we reached the end
    if (currentNode.x === endX && currentNode.y === endY) {
      const path: Position[] = [];
      let current: Node | null = currentNode;
      
      while (current !== null) {
        path.unshift([current.x, current.y]);
        current = current.parent;
      }
      
      return path;
    }
    
    // Check neighbors
    const neighbors = getNeighbors([currentNode.x, currentNode.y], width, height, false);
    
    for (const [neighborX, neighborY] of neighbors) {
      const neighborKey = `${neighborX},${neighborY}`;
      
      if (closedSet.has(neighborKey)) continue;
      
      // Check if neighbor is passable
      const envType = worldGrid[neighborY][neighborX];
      if (envType === EnvironmentType.ROCK) continue;
      
      const gScore = currentNode.g + 1;
      
      // Check if neighbor is already in open set
      let neighborNode = openSet.find(node => node.x === neighborX && node.y === neighborY);
      
      if (!neighborNode) {
        neighborNode = {
          x: neighborX,
          y: neighborY,
          g: gScore,
          h: calculateManhattanDistance([neighborX, neighborY], end),
          f: 0,
          parent: currentNode
        };
        neighborNode.f = neighborNode.g + neighborNode.h;
        openSet.push(neighborNode);
      } else if (gScore < neighborNode.g) {
        neighborNode.g = gScore;
        neighborNode.f = neighborNode.g + neighborNode.h;
        neighborNode.parent = currentNode;
      }
    }
    
    // Prevent infinite loops
    if (closedSet.size > width * height * 0.5) {
      break;
    }
  }
  
  // No path found, return direct path
  return getDirectPath(start, end);
};

// Check if direct path is clear of obstacles
export const isDirectPathClear = (
  start: Position, 
  end: Position, 
  worldGrid: EnvironmentType[][],
  width: number,
  height: number
): boolean => {
  const path = getDirectPath(start, end);
  
  return path.every(([x, y]) => {
    if (!isValidPosition(x, y, width, height)) return false;
    const envType = worldGrid[y][x];
    return envType !== EnvironmentType.ROCK;
  });
};

// Get direct path between two positions
export const getDirectPath = (start: Position, end: Position): Position[] => {
  const [x1, y1] = start;
  const [x2, y2] = end;
  const path: Position[] = [];
  
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1;
  const sy = y1 < y2 ? 1 : -1;
  let err = dx - dy;
  
  let currentX = x1;
  let currentY = y1;
  
  while (true) {
    path.push([currentX, currentY]);
    
    if (currentX === x2 && currentY === y2) break;
    
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      currentX += sx;
    }
    if (e2 < dx) {
      err += dx;
      currentY += sy;
    }
  }
  
  return path;
};

// Get environment color for rendering
export const getEnvironmentColor = (envType: EnvironmentType): string => {
  switch (envType) {
    case EnvironmentType.EMPTY:
      return '#1a1a2e';
    case EnvironmentType.GRASS:
      return '#228b22';
    case EnvironmentType.FOOD_PLANT:
      return '#32cd32';
    case EnvironmentType.FOOD_FRUIT:
      return '#ffa500';
    case EnvironmentType.WATER_SHALLOW:
      return '#87ceeb';
    case EnvironmentType.WATER_DEEP:
      return '#191970';
    case EnvironmentType.HAZARD_LAVA:
      return '#ff4500';
    case EnvironmentType.HAZARD_POISON:
      return '#800080';
    case EnvironmentType.ROCK:
      return '#696969';
    case EnvironmentType.SAND:
      return '#c2b280';
    default:
      return '#1a1a2e';
  }
};

// Get environment name for UI
export const getEnvironmentName = (envType: EnvironmentType): string => {
  switch (envType) {
    case EnvironmentType.EMPTY:
      return 'Empty';
    case EnvironmentType.GRASS:
      return 'Grass';
    case EnvironmentType.FOOD_PLANT:
      return 'Food Plant';
    case EnvironmentType.FOOD_FRUIT:
      return 'Food Fruit';
    case EnvironmentType.WATER_SHALLOW:
      return 'Shallow Water';
    case EnvironmentType.WATER_DEEP:
      return 'Deep Water';
    case EnvironmentType.HAZARD_LAVA:
      return 'Lava';
    case EnvironmentType.HAZARD_POISON:
      return 'Poison';
    case EnvironmentType.ROCK:
      return 'Rock';
    case EnvironmentType.SAND:
      return 'Sand';
    default:
      return 'Unknown';
  }
};

// Calculate environmental pressure for evolution
export const calculateEnvironmentalPressure = (
  worldGrid: EnvironmentType[][],
  width: number,
  height: number
): Record<string, number> => {
  let foodCount = 0;
  let waterCount = 0;
  let hazardCount = 0;
  let totalCells = width * height;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const envType = worldGrid[y][x];
      
      if (envType === EnvironmentType.FOOD_PLANT || envType === EnvironmentType.FOOD_FRUIT) {
        foodCount++;
      } else if (envType === EnvironmentType.WATER_SHALLOW || envType === EnvironmentType.WATER_DEEP) {
        waterCount++;
      } else if (envType === EnvironmentType.HAZARD_LAVA || envType === EnvironmentType.HAZARD_POISON) {
        hazardCount++;
      }
    }
  }
  
  return {
    food_scarcity: 1 - (foodCount / totalCells) * 10, // High when food is scarce
    water_scarcity: 1 - (waterCount / totalCells) * 15, // High when water is scarce
    hazard_pressure: (hazardCount / totalCells) * 20, // High when many hazards
    competition: Math.min(1, hazardCount / 50), // Increases with population density
    climate_harshness: (hazardCount + (1 - foodCount / totalCells)) / 2
  };
};

// Generate biome-specific environment
export const generateBiome = (
  biomeType: 'forest' | 'desert' | 'ocean' | 'volcanic',
  width: number,
  height: number
): EnvironmentType[][] => {
  const grid: EnvironmentType[][] = Array(height)
    .fill(null)
    .map(() => Array(width).fill(EnvironmentType.EMPTY));
  
  switch (biomeType) {
    case 'forest':
      generateForestBiome(grid, width, height);
      break;
    case 'desert':
      generateDesertBiome(grid, width, height);
      break;
    case 'ocean':
      generateOceanBiome(grid, width, height);
      break;
    case 'volcanic':
      generateVolcanicBiome(grid, width, height);
      break;
  }
  
  return grid;
};

// Generate forest biome
const generateForestBiome = (grid: EnvironmentType[][], width: number, height: number): void => {
  // Fill with grass
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (Math.random() < 0.6) {
        grid[y][x] = EnvironmentType.GRASS;
      }
    }
  }
  
  // Add food plants (abundant in forest)
  for (let i = 0; i < width * height * 0.15; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = Math.random() > 0.3 ? EnvironmentType.FOOD_PLANT : EnvironmentType.FOOD_FRUIT;
  }
  
  // Add water sources
  for (let i = 0; i < width * height * 0.05; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.WATER_SHALLOW;
  }
  
  // Add few rocks
  for (let i = 0; i < width * height * 0.02; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.ROCK;
  }
};

// Generate desert biome
const generateDesertBiome = (grid: EnvironmentType[][], width: number, height: number): void => {
  // Fill with sand
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (Math.random() < 0.7) {
        grid[y][x] = EnvironmentType.SAND;
      }
    }
  }
  
  // Sparse food
  for (let i = 0; i < width * height * 0.03; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.FOOD_PLANT;
  }
  
  // Very little water
  for (let i = 0; i < width * height * 0.01; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.WATER_SHALLOW;
  }
  
  // More rocks
  for (let i = 0; i < width * height * 0.08; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.ROCK;
  }
};

// Generate ocean biome
const generateOceanBiome = (grid: EnvironmentType[][], width: number, height: number): void => {
  // Fill with water
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const distanceFromEdge = Math.min(x, y, width - x - 1, height - y - 1);
      const depthFactor = distanceFromEdge / Math.min(width, height) * 4;
      
      if (depthFactor > 0.3) {
        grid[y][x] = EnvironmentType.WATER_DEEP;
      } else {
        grid[y][x] = EnvironmentType.WATER_SHALLOW;
      }
    }
  }
  
  // Add some aquatic food
  for (let i = 0; i < width * height * 0.08; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    if (grid[y][x] === EnvironmentType.WATER_SHALLOW) {
      grid[y][x] = EnvironmentType.FOOD_PLANT; // Seaweed
    }
  }
  
  // Add underwater rocks
  for (let i = 0; i < width * height * 0.05; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.ROCK;
  }
};

// Generate volcanic biome
const generateVolcanicBiome = (grid: EnvironmentType[][], width: number, height: number): void => {
  // Fill with rock and lava
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (Math.random() < 0.4) {
        grid[y][x] = EnvironmentType.ROCK;
      }
    }
  }
  
  // Add lava hazards
  for (let i = 0; i < width * height * 0.1; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.HAZARD_LAVA;
  }
  
  // Add poison gas
  for (let i = 0; i < width * height * 0.05; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.HAZARD_POISON;
  }
  
  // Very little food
  for (let i = 0; i < width * height * 0.01; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.FOOD_PLANT;
  }
};