import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { GameState, Creature, ToolType, EnvironmentType, GeneticTraits, CreatureType } from '../types';
import { generateRandomTraits, crossoverTraits, generateCreatureId } from '../utils/Genetics';
import { getRandomPosition, isValidPosition } from '../utils/world';
// Game configuration
export const WORLD_CONFIG = {
  width: 80,
  height: 50,
  cellSize: 16,
  maxCreatures: 200,
  initialCreatures: 8,
  evolutionRate: 0.02,
  mutationRate: 15
};

// Game Context Types
interface GameContextType {
  gameState: GameState;
  dispatch: React.Dispatch<GameAction>;
  spawnCreature: (x: number, y: number) => void;
  placeEnvironment: (x: number, y: number, type: EnvironmentType) => void;
  selectTool: (tool: ToolType) => void;
  togglePause: () => void;
  changeTimeScale: () => void;
  selectCreature: (creature: Creature | null) => void;
  getCreatureAt: (x: number, y: number) => Creature | null;
  getNearbyCreatures: (x: number, y: number, radius: number) => Creature[];
}

// Game Actions
type GameAction =
  | { type: 'SPAWN_CREATURE'; payload: { creature: Creature } }
  | { type: 'UPDATE_CREATURE'; payload: { id: string; updates: Partial<Creature> } }
  | { type: 'REMOVE_CREATURE'; payload: { id: string } }
  | { type: 'PLACE_ENVIRONMENT'; payload: { x: number; y: number; type: EnvironmentType } }
  | { type: 'UPDATE_WORLD_GRID'; payload: { grid: EnvironmentType[][] } }
  | { type: 'SET_TOOL'; payload: { tool: ToolType } }
  | { type: 'SET_RUNNING'; payload: { isRunning: boolean } }
  | { type: 'SET_TIME_SCALE'; payload: { timeScale: number } }
  | { type: 'SELECT_CREATURE'; payload: { creature: Creature | null } }
  | { type: 'INCREMENT_GENERATION' }
  | { type: 'UPDATE_STATS'; payload: { populationHistory: number[]; speciesCount: number } }
  | { type: 'TICK'; payload: { deltaTime: number } };

// Initial state
const createInitialState = (): GameState => {
  const worldGrid: EnvironmentType[][] = Array(WORLD_CONFIG.height)
    .fill(null)
    .map(() => Array(WORLD_CONFIG.width).fill(EnvironmentType.EMPTY));
  
  // Add some initial environment
  setupInitialEnvironment(worldGrid);
  
  return {
    worldGrid,
    creatures: [],
    generation: 1,
    totalTime: 0,
    isRunning: false,
    timeScale: 1,
    selectedTool: ToolType.CREATURE,
    selectedCreature: null,
    populationHistory: [],
    generationHistory: [1],
    speciesCount: 0
  };
};

// Setup initial environment
const setupInitialEnvironment = (grid: EnvironmentType[][]): void => {
  const { width, height } = WORLD_CONFIG;
  
  // Add grass patches
  for (let i = 0; i < 50; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.GRASS;
  }
  
  // Add food sources
  for (let i = 0; i < 25; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = Math.random() > 0.5 ? EnvironmentType.FOOD_PLANT : EnvironmentType.FOOD_FRUIT;
  }
  
  // Add water sources
  for (let i = 0; i < 15; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = Math.random() > 0.3 ? EnvironmentType.WATER_SHALLOW : EnvironmentType.WATER_DEEP;
  }
  
  // Add hazards
  for (let i = 0; i < 8; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = Math.random() > 0.5 ? EnvironmentType.HAZARD_LAVA : EnvironmentType.HAZARD_POISON;
  }
  
  // Add rocks
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    grid[y][x] = EnvironmentType.ROCK;
  }
};

// Game reducer
const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'SPAWN_CREATURE':
      return {
        ...state,
        creatures: [...state.creatures, action.payload.creature]
      };
    
    case 'UPDATE_CREATURE':
      return {
        ...state,
        creatures: state.creatures.map(creature =>
          creature.id === action.payload.id
            ? { ...creature, ...action.payload.updates }
            : creature
        )
      };
    
    case 'REMOVE_CREATURE':
      return {
        ...state,
        creatures: state.creatures.filter(creature => creature.id !== action.payload.id),
        selectedCreature: state.selectedCreature?.id === action.payload.id ? null : state.selectedCreature
      };
    
    case 'PLACE_ENVIRONMENT':
      const newGrid = state.worldGrid.map(row => [...row]);
      newGrid[action.payload.y][action.payload.x] = action.payload.type;
      return {
        ...state,
        worldGrid: newGrid
      };
    
    case 'UPDATE_WORLD_GRID':
      return {
        ...state,
        worldGrid: action.payload.grid
      };
    
    case 'SET_TOOL':
      return {
        ...state,
        selectedTool: action.payload.tool
      };
    
    case 'SET_RUNNING':
      return {
        ...state,
        isRunning: action.payload.isRunning
      };
    
    case 'SET_TIME_SCALE':
      return {
        ...state,
        timeScale: action.payload.timeScale
      };
    
    case 'SELECT_CREATURE':
      return {
        ...state,
        selectedCreature: action.payload.creature
      };
    
    case 'INCREMENT_GENERATION':
      return {
        ...state,
        generation: state.generation + 1,
        generationHistory: [...state.generationHistory, state.generation + 1]
      };
    
    case 'UPDATE_STATS':
      return {
        ...state,
        populationHistory: action.payload.populationHistory,
        speciesCount: action.payload.speciesCount
      };
    
    case 'TICK':
      return {
        ...state,
        totalTime: state.totalTime + action.payload.deltaTime
      };
    
    default:
      return state;
  }
};

// Create context
const GameContext = createContext<GameContextType | null>(null);

// Game Provider Component
export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameState, dispatch] = useReducer(gameReducer, createInitialState());

  // Game loop
  useEffect(() => {
    let animationFrame: number;
    let lastTime = 0;

    const gameLoop = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000; // Convert to seconds
      lastTime = currentTime;

      if (gameState.isRunning && deltaTime > 0) {
        updateGame(deltaTime * gameState.timeScale);
      }

      animationFrame = requestAnimationFrame(gameLoop);
    };

    animationFrame = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [gameState.isRunning, gameState.timeScale]);

  // Update game logic
  const updateGame = useCallback((deltaTime: number) => {
    // Update creatures
    const updatedCreatures: Creature[] = [];
    const creaturesData = [...gameState.creatures];

    creaturesData.forEach(creature => {
      const updatedCreature = updateCreature(creature, deltaTime, gameState.worldGrid, creaturesData);
      if (updatedCreature) {
        updatedCreatures.push(updatedCreature);
      }
    });

    // Check for deaths and births
    const deadCreatures = gameState.creatures.filter(c => !updatedCreatures.find(uc => uc.id === c.id));
    deadCreatures.forEach(creature => {
      dispatch({ type: 'REMOVE_CREATURE', payload: { id: creature.id } });
    });

    // Update living creatures
    updatedCreatures.forEach(creature => {
      const original = gameState.creatures.find(c => c.id === creature.id);
      if (original && hasCreatureChanged(original, creature)) {
        dispatch({ type: 'UPDATE_CREATURE', payload: { id: creature.id, updates: creature } });
      }
    });

    // Check for generation change
    checkGenerationChange(updatedCreatures);

    // Update statistics
    updateStatistics(updatedCreatures);

    // Dispatch tick
    dispatch({ type: 'TICK', payload: { deltaTime } });
  }, [gameState.creatures, gameState.worldGrid, gameState.generation]);

  // Initialize with some creatures
  useEffect(() => {
    if (gameState.creatures.length === 0) {
      spawnInitialCreatures();
    }
  }, []);

  // Spawn initial creatures
  const spawnInitialCreatures = () => {
    for (let i = 0; i < WORLD_CONFIG.initialCreatures; i++) {
      const position = getRandomPosition(WORLD_CONFIG.width, WORLD_CONFIG.height);
      spawnCreature(position[0], position[1]);
    }
  };

  // Spawn creature function
  const spawnCreature = useCallback((x: number, y: number) => {
    if (!isValidPosition(x, y, WORLD_CONFIG.width, WORLD_CONFIG.height)) {
      return;
    }

    const traits = generateRandomTraits();
    const creature: Creature = createCreatureFromTraits(x, y, traits, gameState.generation);
    
    dispatch({ type: 'SPAWN_CREATURE', payload: { creature } });
  }, [gameState.generation]);

  // Place environment function
  const placeEnvironment = useCallback((x: number, y: number, type: EnvironmentType) => {
    if (!isValidPosition(x, y, WORLD_CONFIG.width, WORLD_CONFIG.height)) {
      return;
    }

    dispatch({ type: 'PLACE_ENVIRONMENT', payload: { x, y, type } });
  }, []);

  // Tool selection
  const selectTool = useCallback((tool: ToolType) => {
    dispatch({ type: 'SET_TOOL', payload: { tool } });
  }, []);

  // Toggle pause
  const togglePause = useCallback(() => {
    dispatch({ type: 'SET_RUNNING', payload: { isRunning: !gameState.isRunning } });
  }, [gameState.isRunning]);

  // Change time scale
  const changeTimeScale = useCallback(() => {
    const scales = [0.5, 1, 2, 4];
    const currentIndex = scales.indexOf(gameState.timeScale);
    const nextIndex = (currentIndex + 1) % scales.length;
    dispatch({ type: 'SET_TIME_SCALE', payload: { timeScale: scales[nextIndex] } });
  }, [gameState.timeScale]);

  // Select creature
  const selectCreature = useCallback((creature: Creature | null) => {
    dispatch({ type: 'SELECT_CREATURE', payload: { creature } });
  }, []);

  // Get creature at position
  const getCreatureAt = useCallback((x: number, y: number): Creature | null => {
    return gameState.creatures.find(creature => creature.x === x && creature.y === y) || null;
  }, [gameState.creatures]);

  // Get nearby creatures
  const getNearbyCreatures = useCallback((x: number, y: number, radius: number): Creature[] => {
    return gameState.creatures.filter(creature => {
      const distance = Math.abs(creature.x - x) + Math.abs(creature.y - y);
      return distance <= radius;
    });
  }, [gameState.creatures]);

  // Helper functions
  const checkGenerationChange = (creatures: Creature[]) => {
    if (creatures.length === 0) return;
    
    const oldestAge = Math.max(...creatures.map(c => c.age));
    const averageAge = creatures.reduce((sum, c) => sum + c.age, 0) / creatures.length;
    
    if ((oldestAge > 200 && creatures.length < 20) || averageAge > 150) {
      dispatch({ type: 'INCREMENT_GENERATION' });
      // Reset reproduction flags
      creatures.forEach(creature => {
        dispatch({ type: 'UPDATE_CREATURE', payload: { 
          id: creature.id, 
          updates: { reproduced: false, reproductionCooldown: 0 } 
        }});
      });
    }
  };

  const updateStatistics = (creatures: Creature[]) => {
    const speciesNames = new Set(creatures.map(c => c.speciesName));
    const newPopHistory = [...gameState.populationHistory, creatures.length].slice(-50); // Keep last 50 entries
    
    dispatch({ 
      type: 'UPDATE_STATS', 
      payload: { 
        populationHistory: newPopHistory, 
        speciesCount: speciesNames.size 
      } 
    });
  };

  const value: GameContextType = {
    gameState,
    dispatch,
    spawnCreature,
    placeEnvironment,
    selectTool,
    togglePause,
    changeTimeScale,
    selectCreature,
    getCreatureAt,
    getNearbyCreatures
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};

// Custom hook to use game context
export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

// Helper functions for creature management
const createCreatureFromTraits = (x: number, y: number, traits: GeneticTraits, generation: number): Creature => {
  const id = generateCreatureId();
  const baseColor = calculateCreatureColor(traits);
  const secondaryColor = calculateSecondaryColor(baseColor);
  
  return {
    id,
    x,
    y,
    generation,
    age: 0,
    energy: 100,
    maxEnergy: 150 + (traits.energyEfficiency * 0.5),
    health: 100,
    reproduced: false,
    reproductionCooldown: 0,
    hunger: 0,
    thirst: 0,
    stress: 0,
    traits,
    baseColor,
    secondaryColor,
    pattern: determinePattern(traits),
    size: Math.max(8, Math.min(32, 12 + (traits.size / 255) * 20)),
    creatureType: classifyCreatureType(traits),
    speciesName: generateSpeciesName(traits),
    adaptations: generateAdaptations(traits),
    facingDirection: 'N',
    isMoving: false,
    memory: [],
    territoryCenter: [x, y]
  };
};

const updateCreature = (
  creature: Creature, 
  deltaTime: number, 
  worldGrid: EnvironmentType[][], 
  allCreatures: Creature[]
): Creature | null => {
  // Basic aging and energy decay
  const newAge = creature.age + 1;
  const energyDecay = 0.3 * (1 - (creature.traits.energyEfficiency / 255) * 0.5);
  let newEnergy = creature.energy - energyDecay;
  let newHealth = creature.health;
  
  // Death conditions
  if (newHealth <= 0 || newAge > (300 + creature.traits.longevity) || newEnergy <= 0) {
    return null;
  }
  
  // Movement (simplified for now)
  let newX = creature.x;
  let newY = creature.y;
  
  if (Math.random() < (creature.traits.speed / 255) * 0.1) {
    const moves = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    const [dx, dy] = moves[Math.floor(Math.random() * moves.length)];
    
    newX = Math.max(0, Math.min(WORLD_CONFIG.width - 1, creature.x + dx));
    newY = Math.max(0, Math.min(WORLD_CONFIG.height - 1, creature.y + dy));
  }
  
  // Environmental interaction
  const envType = worldGrid[newY][newX];
  const envEffect = getEnvironmentEffect(envType, creature.traits);
  newEnergy += envEffect.energy;
  newHealth += envEffect.health;
  
  // Clamp values
  newEnergy = Math.max(0, Math.min(creature.maxEnergy, newEnergy));
  newHealth = Math.max(0, Math.min(100, newHealth));
  
  return {
    ...creature,
    age: newAge,
    energy: newEnergy,
    health: newHealth,
    x: newX,
    y: newY,
    isMoving: newX !== creature.x || newY !== creature.y
  };
};

// Helper functions (simplified implementations)
const calculateCreatureColor = (traits: GeneticTraits): [number, number, number] => {
  const r = Math.floor((traits.foodPreference + traits.temperatureTolerance) / 510 * 255);
  const g = Math.floor((traits.waterNeed + traits.depthAdaptation) / 510 * 255);
  const b = Math.floor((traits.hazardResistance + traits.intelligence) / 510 * 255);
  return [r, g, b];
};

const calculateSecondaryColor = (baseColor: [number, number, number]): [number, number, number] => {
  return [
    Math.min(255, 255 - baseColor[0] + 100),
    Math.min(255, 255 - baseColor[1] + 100),
    Math.min(255, 255 - baseColor[2] + 100)
  ];
};

const determinePattern = (traits: GeneticTraits): string => {
  const patterns = ['solid', 'spots', 'stripes', 'gradient'];
  return patterns[Math.floor(Math.random() * patterns.length)];
};

const classifyCreatureType = (traits: GeneticTraits): CreatureType => {
  if (traits.depthAdaptation > 180) return CreatureType.AQUATIC;
  if (traits.carnivoreTendency > 180) return CreatureType.CARNIVORE;
  if (traits.foodPreference > 180) return CreatureType.HERBIVORE;
  return CreatureType.OMNIVORE;
};

const generateSpeciesName = (traits: GeneticTraits): string => {
  const prefixes = ['Swift', 'Smart', 'Hardy', 'Gentle', 'Fierce', 'Wise'];
  const suffixes = ['Runner', 'Hunter', 'Grazer', 'Swimmer', 'Climber', 'Wanderer'];
  
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  
  return `${prefix} ${suffix}`;
};

const generateAdaptations = (traits: GeneticTraits): string[] => {
  const adaptations: string[] = [];
  if (traits.speed > 220) adaptations.push('Lightning Speed');
  if (traits.intelligence > 220) adaptations.push('Problem Solver');
  if (traits.hazardResistance > 220) adaptations.push('Toxic Immunity');
  return adaptations;
};

const getEnvironmentEffect = (envType: EnvironmentType, traits: GeneticTraits) => {
  switch (envType) {
    case EnvironmentType.FOOD_PLANT:
      return { energy: (traits.foodPreference / 255) * 20, health: 0 };
    case EnvironmentType.WATER_SHALLOW:
      return { energy: (traits.waterNeed / 255) * 15, health: 0 };
    case EnvironmentType.HAZARD_LAVA:
      return { energy: 0, health: -(20 - (traits.hazardResistance / 255) * 18) };
    default:
      return { energy: 0, health: 0 };
  }
};

const hasCreatureChanged = (original: Creature, updated: Creature): boolean => {
  return original.age !== updated.age || 
         original.energy !== updated.energy || 
         original.health !== updated.health ||
         original.x !== updated.x ||
         original.y !== updated.y;
};