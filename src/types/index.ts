// Core game types for Pixel Genesis

export enum ToolType {
  CREATURE = 'creature',
  FOOD = 'food',
  WATER = 'water',
  HAZARD = 'hazard',
  TERRAIN = 'terrain'
}

export enum EnvironmentType {
  EMPTY = 0,
  GRASS = 1,
  FOOD_PLANT = 2,
  FOOD_FRUIT = 3,
  WATER_SHALLOW = 4,
  WATER_DEEP = 5,
  HAZARD_LAVA = 6,
  HAZARD_POISON = 7,
  ROCK = 8,
  SAND = 9
}

export enum CreatureType {
  HERBIVORE = 'herbivore',
  CARNIVORE = 'carnivore',
  OMNIVORE = 'omnivore',
  AQUATIC = 'aquatic',
  AERIAL = 'aerial',
  BURROWER = 'burrower'
}

export interface GeneticTraits {
  // Movement traits
  speed: number;
  size: number;
  
  // Dietary traits
  foodPreference: number;
  waterNeed: number;
  carnivoreTendency: number;
  
  // Environmental adaptation
  hazardResistance: number;
  temperatureTolerance: number;
  depthAdaptation: number;
  
  // Behavioral traits
  intelligence: number;
  aggressiveness: number;
  socialBehavior: number;
  territorySize: number;
  
  // Physical traits
  visionRange: number;
  energyEfficiency: number;
  reproductionRate: number;
  longevity: number;
}

export interface Creature {
  id: string;
  x: number;
  y: number;
  generation: number;
  age: number;
  energy: number;
  maxEnergy: number;
  health: number;
  
  // Status
  reproduced: boolean;
  reproductionCooldown: number;
  hunger: number;
  thirst: number;
  stress: number;
  
  // Genetics
  traits: GeneticTraits;
  
  // Visual
  baseColor: [number, number, number];
  secondaryColor: [number, number, number];
  pattern: string;
  size: number;
  
  // Behavior
  creatureType: CreatureType;
  speciesName: string;
  adaptations: string[];
  facingDirection: 'N' | 'S' | 'E' | 'W';
  isMoving: boolean;
  
  // AI
  memory: Array<{x: number, y: number, type: EnvironmentType, value: number}>;
  territoryCenter: [number, number];
}

export interface GameState {
  // World
  worldGrid: EnvironmentType[][];
  creatures: Creature[];
  
  // Game info
  generation: number;
  totalTime: number;
  isRunning: boolean;
  timeScale: number;
  
  // UI state
  selectedTool: ToolType;
  selectedCreature: Creature | null;
  
  // Statistics
  populationHistory: number[];
  generationHistory: number[];
  speciesCount: number;
}

export interface WorldConfig {
  width: number;
  height: number;
  cellSize: number;
}

export interface GameEvents {
  onCreatureSpawn: (creature: Creature) => void;
  onCreatureDeath: (creature: Creature) => void;
  onEvolution: (parent1: Creature, parent2: Creature, offspring: Creature) => void;
  onGenerationChange: (newGeneration: number) => void;
  onSpeciesDiscovered: (speciesName: string, creature: Creature) => void;
}

// Utility types
export type Position = [number, number];
export type Color = [number, number, number];
export type RGB = `rgb(${number}, ${number}, ${number})`;

// Environment configuration
export interface BiomeConfig {
  name: string;
  primaryColor: Color;
  secondaryColor: Color;
  environmentTypes: EnvironmentType[];
  spawnWeights: Record<EnvironmentType, number>;
}

// Evolution tracking
export interface EvolutionEvent {
  id: string;
  timestamp: number;
  type: 'birth' | 'death' | 'evolution' | 'migration' | 'adaptation';
  creatureId: string;
  generation: number;
  description: string;
  traits?: Partial<GeneticTraits>;
}

// Performance monitoring
export interface PerformanceMetrics {
  fps: number;
  updateTime: number;
  renderTime: number;
  creatureCount: number;
  memoryUsage: number;
}