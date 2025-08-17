import { GeneticTraits } from '../types';

// Generate unique creature ID
export const generateCreatureId = (): string => {
  return `creature_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Generate random genetic traits
export const generateRandomTraits = (): GeneticTraits => {
  return {
    // Movement traits
    speed: randomInRange(50, 200),
    size: randomInRange(60, 180),
    
    // Dietary traits
    foodPreference: randomInRange(50, 255),
    waterNeed: randomInRange(50, 200),
    carnivoreTendency: randomInRange(30, 180),
    
    // Environmental adaptation
    hazardResistance: randomInRange(30, 150),
    temperatureTolerance: randomInRange(50, 200),
    depthAdaptation: randomInRange(40, 180),
    
    // Behavioral traits
    intelligence: randomInRange(60, 200),
    aggressiveness: randomInRange(30, 180),
    socialBehavior: randomInRange(50, 180),
    territorySize: randomInRange(40, 160),
    
    // Physical traits
    visionRange: randomInRange(60, 200),
    energyEfficiency: randomInRange(80, 180),
    reproductionRate: randomInRange(50, 150),
    longevity: randomInRange(80, 200)
  };
};

// Crossover genetics between two parents
export const crossoverTraits = (parent1: GeneticTraits, parent2: GeneticTraits, mutationRate: number = 15): GeneticTraits => {
  const newTraits: Partial<GeneticTraits> = {};
  
  // Iterate through all trait keys
  const traitKeys = Object.keys(parent1) as (keyof GeneticTraits)[];
  
  traitKeys.forEach(trait => {
    const value1 = parent1[trait];
    const value2 = parent2[trait];
    
    // Weighted average (slightly favor the fitter parent)
    const weight = Math.random() * 0.4 + 0.3; // Between 0.3 and 0.7
    const average = value1 * weight + value2 * (1 - weight);
    
    // Add mutation
    const mutationIntensity = Math.random() * 2; // 0 to 2x mutation rate
    const mutation = (Math.random() - 0.5) * 2 * mutationRate * mutationIntensity;
    let newValue = average + mutation;
    
    // Rare chance for major mutation (beneficial or harmful)
    if (Math.random() < 0.05) { // 5% chance
      const majorMutation = (Math.random() - 0.5) * 100; // ±50 points
      newValue += majorMutation;
    }
    
    // Clamp to valid range
    newTraits[trait] = Math.max(0, Math.min(255, newValue));
  });
  
  return newTraits as GeneticTraits;
};

// Calculate genetic similarity between two creatures
export const calculateGeneticSimilarity = (traits1: GeneticTraits, traits2: GeneticTraits): number => {
  const traitKeys = Object.keys(traits1) as (keyof GeneticTraits)[];
  let totalDifference = 0;
  
  traitKeys.forEach(trait => {
    const diff = Math.abs(traits1[trait] - traits2[trait]);
    totalDifference += diff / 255; // Normalize to 0-1
  });
  
  const averageDifference = totalDifference / traitKeys.length;
  return 1 - averageDifference; // Convert to similarity (0-1)
};

// Calculate compatibility for breeding
export const calculateBreedingCompatibility = (traits1: GeneticTraits, traits2: GeneticTraits): number => {
  const similarity = calculateGeneticSimilarity(traits1, traits2);
  
  // Optimal compatibility is around 0.7 similarity (not too similar, not too different)
  const optimalSimilarity = 0.7;
  const compatibilityScore = 1 - Math.abs(similarity - optimalSimilarity) / 0.7;
  
  return Math.max(0, compatibilityScore);
};

// Determine if traits represent a new species
export const isNewSpecies = (traits: GeneticTraits, existingSpecies: GeneticTraits[]): boolean => {
  if (existingSpecies.length === 0) return true;
  
  return existingSpecies.every(existingTraits => {
    const similarity = calculateGeneticSimilarity(traits, existingTraits);
    return similarity < 0.8; // Less than 80% similar = new species
  });
};

// Generate trait description
export const getTraitDescription = (trait: keyof GeneticTraits, value: number): string => {
  const percentage = (value / 255) * 100;
  const level = getTraitLevel(percentage);
  
  const descriptions: Record<keyof GeneticTraits, Record<string, string>> = {
    speed: {
      veryLow: 'Extremely slow movement',
      low: 'Slow and cautious',
      medium: 'Average speed',
      high: 'Quick and agile',
      veryHigh: 'Lightning fast'
    },
    size: {
      veryLow: 'Tiny creature',
      low: 'Small build',
      medium: 'Average size',
      high: 'Large and imposing',
      veryHigh: 'Massive giant'
    },
    foodPreference: {
      veryLow: 'Rarely eats plants',
      low: 'Occasional plant eater',
      medium: 'Balanced diet',
      high: 'Prefers plants',
      veryHigh: 'Strict herbivore'
    },
    waterNeed: {
      veryLow: 'Desert adapted',
      low: 'Low water needs',
      medium: 'Normal hydration',
      high: 'Needs frequent water',
      veryHigh: 'Aquatic dependent'
    },
    carnivoreTendency: {
      veryLow: 'Peaceful herbivore',
      low: 'Rarely aggressive',
      medium: 'Opportunistic',
      high: 'Active hunter',
      veryHigh: 'Apex predator'
    },
    hazardResistance: {
      veryLow: 'Very vulnerable',
      low: 'Sensitive to toxins',
      medium: 'Average resistance',
      high: 'Hardy survivor',
      veryHigh: 'Immune to most hazards'
    },
    temperatureTolerance: {
      veryLow: 'Cold-blooded',
      low: 'Prefers cool climate',
      medium: 'Temperature flexible',
      high: 'Heat tolerant',
      veryHigh: 'Extreme temperature master'
    },
    depthAdaptation: {
      veryLow: 'Surface dweller',
      low: 'Shallow water only',
      medium: 'Moderate depths',
      high: 'Deep water capable',
      veryHigh: 'Abyssal explorer'
    },
    intelligence: {
      veryLow: 'Basic instincts',
      low: 'Simple learning',
      medium: 'Average problem solving',
      high: 'Highly intelligent',
      veryHigh: 'Genius-level cognition'
    },
    aggressiveness: {
      veryLow: 'Extremely peaceful',
      low: 'Gentle nature',
      medium: 'Balanced temperament',
      high: 'Quick to fight',
      veryHigh: 'Hyper-aggressive'
    },
    socialBehavior: {
      veryLow: 'Solitary',
      low: 'Prefers isolation',
      medium: 'Sometimes social',
      high: 'Pack oriented',
      veryHigh: 'Highly social'
    },
    territorySize: {
      veryLow: 'No territory',
      low: 'Small home range',
      medium: 'Moderate territory',
      high: 'Large territory',
      veryHigh: 'Vast domain'
    },
    visionRange: {
      veryLow: 'Nearly blind',
      low: 'Poor eyesight',
      medium: 'Average vision',
      high: 'Sharp eyes',
      veryHigh: 'Eagle-like vision'
    },
    energyEfficiency: {
      veryLow: 'Energy wasteful',
      low: 'Inefficient metabolism',
      medium: 'Normal efficiency',
      high: 'Energy conserving',
      veryHigh: 'Super efficient'
    },
    reproductionRate: {
      veryLow: 'Rarely breeds',
      low: 'Slow reproduction',
      medium: 'Normal breeding',
      high: 'Frequent breeding',
      veryHigh: 'Rapid reproduction'
    },
    longevity: {
      veryLow: 'Short lifespan',
      low: 'Brief life',
      medium: 'Normal lifespan',
      high: 'Long-lived',
      veryHigh: 'Ancient longevity'
    }
  };
  
  return descriptions[trait][level] || 'Unknown trait';
};

// Get trait level from percentage
export const getTraitLevel = (percentage: number): string => {
  if (percentage < 20) return 'veryLow';
  if (percentage < 40) return 'low';
  if (percentage < 60) return 'medium';
  if (percentage < 80) return 'high';
  return 'veryHigh';
};

// Calculate fitness score
export const calculateFitness = (traits: GeneticTraits, environment: 'forest' | 'desert' | 'ocean' | 'mixed'): number => {
  let fitness = 0;
  
  switch (environment) {
    case 'forest':
      fitness += traits.foodPreference * 0.3;
      fitness += traits.intelligence * 0.2;
      fitness += traits.socialBehavior * 0.2;
      fitness += (255 - traits.aggressiveness) * 0.15;
      fitness += traits.visionRange * 0.15;
      break;
      
    case 'desert':
      fitness += traits.temperatureTolerance * 0.3;
      fitness += traits.energyEfficiency * 0.25;
      fitness += (255 - traits.waterNeed) * 0.2;
      fitness += traits.hazardResistance * 0.15;
      fitness += traits.longevity * 0.1;
      break;
      
    case 'ocean':
      fitness += traits.depthAdaptation * 0.4;
      fitness += traits.waterNeed * 0.2;
      fitness += traits.speed * 0.15;
      fitness += traits.socialBehavior * 0.15;
      fitness += traits.visionRange * 0.1;
      break;
      
    case 'mixed':
      // Balanced environment favors generalists
      const balance = calculateTraitBalance(traits);
      fitness += balance * 200; // Convert to 0-255 scale
      fitness += traits.intelligence * 0.2;
      fitness += traits.energyEfficiency * 0.2;
      break;
  }
  
  return Math.min(255, fitness / 4); // Normalize to 0-255
};

// Calculate how balanced the traits are (good for mixed environments)
export const calculateTraitBalance = (traits: GeneticTraits): number => {
  const values = Object.values(traits);
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const standardDeviation = Math.sqrt(variance);
  
  // Lower standard deviation = more balanced = higher score
  return Math.max(0, 1 - (standardDeviation / 127.5)); // Normalize to 0-1
};

// Generate adaptive mutation based on environment pressure
export const adaptiveMutation = (traits: GeneticTraits, environmentPressure: Record<keyof GeneticTraits, number>): GeneticTraits => {
  const newTraits = { ...traits };
  
  Object.keys(environmentPressure).forEach(key => {
    const trait = key as keyof GeneticTraits;
    const pressure = environmentPressure[trait];
    const currentValue = newTraits[trait];
    
    if (pressure > 0) {
      // Positive pressure - trait should increase
      const increase = Math.random() * pressure * 10;
      newTraits[trait] = Math.min(255, currentValue + increase);
    } else if (pressure < 0) {
      // Negative pressure - trait should decrease
      const decrease = Math.random() * Math.abs(pressure) * 10;
      newTraits[trait] = Math.max(0, currentValue - decrease);
    }
  });
  
  return newTraits;
};

// Check for evolutionary milestones
export const checkEvolutionaryMilestone = (traits: GeneticTraits): string[] => {
  const milestones: string[] = [];
  
  // Check for extreme adaptations
  if (traits.speed > 240) milestones.push('Supersonic Speed Achieved');
  if (traits.intelligence > 240) milestones.push('Sapience Emerged');
  if (traits.hazardResistance > 240) milestones.push('Invulnerability Evolved');
  if (traits.longevity > 240) milestones.push('Near-Immortality Achieved');
  if (traits.energyEfficiency > 240) milestones.push('Perfect Metabolism Evolved');
  
  // Check for specialist evolution
  if (traits.depthAdaptation > 200 && traits.waterNeed > 200) {
    milestones.push('Deep Sea Specialist');
  }
  if (traits.temperatureTolerance > 200 && traits.hazardResistance > 200) {
    milestones.push('Extremophile Evolution');
  }
  if (traits.intelligence > 200 && traits.socialBehavior > 200) {
    milestones.push('Collective Intelligence');
  }
  
  return milestones;
};

// Utility function for random number in range
const randomInRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

// Calculate genetic diversity of a population
export const calculateGeneticDiversity = (population: GeneticTraits[]): number => {
  if (population.length < 2) return 0;
  
  let totalDiversity = 0;
  let comparisons = 0;
  
  for (let i = 0; i < population.length; i++) {
    for (let j = i + 1; j < population.length; j++) {
      const difference = 1 - calculateGeneticSimilarity(population[i], population[j]);
      totalDiversity += difference;
      comparisons++;
    }
  }
  
  return comparisons > 0 ? totalDiversity / comparisons : 0;
};

// Predict evolution direction based on current traits and environment
export const predictEvolution = (
  currentTraits: GeneticTraits, 
  environmentFactors: Record<string, number>
): Partial<GeneticTraits> => {
  const prediction: Partial<GeneticTraits> = {};
  
  // Simple prediction model based on environment
  if (environmentFactors.food_scarcity > 0.5) {
    prediction.energyEfficiency = Math.min(255, currentTraits.energyEfficiency + 20);
    prediction.aggressiveness = Math.min(255, currentTraits.aggressiveness + 15);
  }
  
  if (environmentFactors.predator_pressure > 0.5) {
    prediction.speed = Math.min(255, currentTraits.speed + 25);
    prediction.visionRange = Math.min(255, currentTraits.visionRange + 20);
  }
  
  if (environmentFactors.climate_harshness > 0.5) {
    prediction.temperatureTolerance = Math.min(255, currentTraits.temperatureTolerance + 30);
    prediction.hazardResistance = Math.min(255, currentTraits.hazardResistance + 25);
  }
  
  return prediction;
};