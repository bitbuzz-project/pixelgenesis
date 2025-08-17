import React, { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import { ToolType, Creature } from '../types';
import { 
  Mouse, 
  Leaf, 
  Droplets, 
  Flame, 
  Mountain,
  BarChart3,
  Settings,
  Info,
  TrendingUp,
  Users,
  Clock,
  Target
} from 'lucide-react';

const GameUI: React.FC = () => {
  const { gameState, selectTool } = useGame();
  const [activeTab, setActiveTab] = useState<'tools' | 'stats' | 'evolution' | 'settings'>('tools');

  const tools = [
    { type: ToolType.CREATURE, icon: Mouse, label: 'Spawn Creature', color: 'text-green-400', hotkey: '1' },
    { type: ToolType.FOOD, icon: Leaf, label: 'Place Food', color: 'text-emerald-400', hotkey: '2' },
    { type: ToolType.WATER, icon: Droplets, label: 'Add Water', color: 'text-blue-400', hotkey: '3' },
    { type: ToolType.HAZARD, icon: Flame, label: 'Create Hazard', color: 'text-red-400', hotkey: '4' },
    { type: ToolType.TERRAIN, icon: Mountain, label: 'Shape Terrain', color: 'text-gray-400', hotkey: '5' },
  ];

  const tabs = [
    { id: 'tools' as const, icon: Target, label: 'Tools' },
    { id: 'stats' as const, icon: BarChart3, label: 'Statistics' },
    { id: 'evolution' as const, icon: TrendingUp, label: 'Evolution' },
    { id: 'settings' as const, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="h-full bg-game-ui flex flex-col">
      {/* Tab Navigation */}
      <div className="border-b border-gray-600">
        <div className="flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 p-3 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-game-accent text-black border-b-2 border-game-accent'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Icon size={16} className="mx-auto mb-1" />
                <div>{tab.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === 'tools' && <ToolsPanel tools={tools} />}
        {activeTab === 'stats' && <StatsPanel />}
        {activeTab === 'evolution' && <EvolutionPanel />}
        {activeTab === 'settings' && <SettingsPanel />}
      </div>
    </div>
  );
};

// Tools Panel Component
const ToolsPanel: React.FC<{ tools: any[] }> = ({ tools }) => {
  const { gameState, selectTool } = useGame();

  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="text-lg font-bold text-game-accent mb-3">World Tools</h3>
        <div className="space-y-2">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isSelected = gameState.selectedTool === tool.type;
            
            return (
              <button
                key={tool.type}
                onClick={() => selectTool(tool.type)}
                className={`w-full p-3 rounded-lg border-2 transition-all ${
                  isSelected
                    ? 'bg-game-accent text-black border-game-accent border-glow'
                    : 'bg-gray-800 text-gray-300 border-gray-600 hover:border-gray-500 hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon size={20} className={isSelected ? 'text-black' : tool.color} />
                  <div className="flex-1 text-left">
                    <div className="font-medium">{tool.label}</div>
                    <div className="text-xs opacity-75">Press {tool.hotkey}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-bold text-game-accent mb-3">Quick Actions</h3>
        <div className="space-y-2">
          <button className="w-full p-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors">
            🌱 Spawn Random Ecosystem
          </button>
          <button className="w-full p-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors">
            🌊 Create Water World
          </button>
          <button className="w-full p-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-colors">
            🏜️ Generate Desert
          </button>
          <button className="w-full p-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors">
            🌋 Volcanic Landscape
          </button>
        </div>
      </div>
    </div>
  );
};

// Stats Panel Component
const StatsPanel: React.FC = () => {
  const { gameState } = useGame();

  return (
    <div className="p-4 space-y-4">
      {/* Current Stats */}
      <div>
        <h3 className="text-lg font-bold text-game-accent mb-3">Current World</h3>
        <div className="grid grid-cols-2 gap-3">
          <StatCard 
            icon={<Users size={16} />}
            label="Population"
            value={gameState.creatures.length}
            color="text-blue-400"
          />
          <StatCard 
            icon={<TrendingUp size={16} />}
            label="Generation"
            value={gameState.generation}
            color="text-green-400"
          />
          <StatCard 
            icon={<Target size={16} />}
            label="Species"
            value={gameState.speciesCount}
            color="text-purple-400"
          />
          <StatCard 
            icon={<Clock size={16} />}
            label="Time"
            value={`${Math.floor(gameState.totalTime)}s`}
            color="text-yellow-400"
          />
        </div>
      </div>

      {/* Population History Chart */}
      <div>
        <h3 className="text-lg font-bold text-game-accent mb-3">Population History</h3>
        <div className="bg-gray-800 rounded-lg p-3">
          <PopulationChart history={gameState.populationHistory} />
        </div>
      </div>

      {/* Species Breakdown */}
      <div>
        <h3 className="text-lg font-bold text-game-accent mb-3">Species Breakdown</h3>
        <div className="space-y-2">
          {getSpeciesBreakdown(gameState.creatures).map((species, index) => (
            <div key={index} className="flex justify-between items-center p-2 bg-gray-800 rounded">
              <span className="text-sm">{species.name}</span>
              <span className="text-game-accent font-bold">{species.count}</span>
            </div>
          ))}
          {getSpeciesBreakdown(gameState.creatures).length === 0 && (
            <div className="text-center text-gray-400 py-4">
              <p>No creatures yet. Start spawning some!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Evolution Panel Component
const EvolutionPanel: React.FC = () => {
  const { gameState } = useGame();

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-lg font-bold text-game-accent mb-3">Evolution Tracker</h3>
      
      {/* Selected Creature Details */}
      {gameState.selectedCreature ? (
        <CreatureDetails creature={gameState.selectedCreature} />
      ) : (
        <div className="text-center text-gray-400 p-8">
          <Info size={48} className="mx-auto mb-3 opacity-50" />
          <p>Click on a creature to see its evolution details</p>
        </div>
      )}

      {/* Evolution Timeline */}
      <div>
        <h4 className="font-bold text-white mb-2">Recent Evolution Events</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {getRecentEvolutionEvents(gameState).map((event, index) => (
            <div key={index} className="p-2 bg-gray-800 rounded text-xs">
              <div className="text-game-accent font-medium">{event.title}</div>
              <div className="text-gray-300">{event.description}</div>
              <div className="text-gray-500 text-xs mt-1">Gen {event.generation}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Settings Panel Component
const SettingsPanel: React.FC = () => {
  const { gameState, changeTimeScale } = useGame();

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-lg font-bold text-game-accent mb-3">Game Settings</h3>
      
      {/* Simulation Settings */}
      <div>
        <h4 className="font-bold text-white mb-2">Simulation</h4>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm">Time Scale</span>
            <button 
              onClick={changeTimeScale}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
            >
              {gameState.timeScale}x
            </button>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm">Auto-pause on extinction</span>
            <input type="checkbox" className="rounded" defaultChecked />
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm">Show grid lines</span>
            <input type="checkbox" className="rounded" />
          </div>
        </div>
      </div>

      {/* World Controls */}
      <div>
        <h4 className="font-bold text-white mb-2">World Controls</h4>
        <div className="space-y-2">
          <button className="w-full p-2 bg-red-600 hover:bg-red-700 rounded text-sm">
            🗑️ Clear All Creatures
          </button>
          <button className="w-full p-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm">
            🌍 Reset World
          </button>
          <button className="w-full p-2 bg-blue-600 hover:bg-blue-700 rounded text-sm">
            💾 Save Simulation
          </button>
          <button className="w-full p-2 bg-green-600 hover:bg-green-700 rounded text-sm">
            📁 Load Simulation
          </button>
        </div>
      </div>

      {/* Performance Info */}
      <div>
        <h4 className="font-bold text-white mb-2">Performance</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>FPS</span>
            <span className="text-green-400">60</span>
          </div>
          <div className="flex justify-between">
            <span>Creatures</span>
            <span className="text-blue-400">{gameState.creatures.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Update Time</span>
            <span className="text-yellow-400">~2ms</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}> = ({ icon, label, value, color }) => (
  <div className="bg-gray-800 rounded-lg p-3">
    <div className="flex items-center space-x-2 mb-1">
      <div className={color}>{icon}</div>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
    <div className={`text-lg font-bold ${color}`}>{value}</div>
  </div>
);

// Population Chart Component
const PopulationChart: React.FC<{ history: number[] }> = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="h-20 flex items-center justify-center text-gray-400 text-sm">
        No population data yet
      </div>
    );
  }

  const maxPop = Math.max(...history, 1);
  const chartHeight = 80;
  
  return (
    <div className="relative" style={{ height: chartHeight }}>
      <svg width="100%" height={chartHeight} className="overflow-visible">
        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={i}
            x1="0"
            y1={chartHeight - (chartHeight * ratio)}
            x2="100%"
            y2={chartHeight - (chartHeight * ratio)}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
        ))}
        
        {/* Population line */}
        {history.length > 1 && (
          <polyline
            fill="none"
            stroke="#00d4ff"
            strokeWidth="2"
            points={history
              .map((pop, index) => {
                const x = (index / (history.length - 1)) * 100;
                const y = chartHeight - ((pop / maxPop) * chartHeight);
                return `${x}%,${y}`;
              })
              .join(' ')
            }
          />
        )}
        
        {/* Data points */}
        {history.map((pop, index) => {
          const x = (index / Math.max(history.length - 1, 1)) * 100;
          const y = chartHeight - ((pop / maxPop) * chartHeight);
          return (
            <circle
              key={index}
              cx={`${x}%`}
              cy={y}
              r="2"
              fill="#00ff88"
            />
          );
        })}
      </svg>
      
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-8">
        <span>{maxPop}</span>
        <span>{Math.floor(maxPop * 0.5)}</span>
        <span>0</span>
      </div>
    </div>
  );
};

// Creature Details Component
const CreatureDetails: React.FC<{ creature: Creature }> = ({ creature }) => (
  <div className="bg-gray-800 rounded-lg p-4">
    <div className="flex items-center space-x-3 mb-3">
      <div 
        className="w-8 h-8 rounded-full border-2 border-white"
        style={{ 
          backgroundColor: `rgb(${creature.baseColor.join(',')})` 
        }}
      ></div>
      <div>
        <div className="font-bold text-white">{creature.speciesName}</div>
        <div className="text-xs text-gray-400">Generation {creature.generation}</div>
      </div>
    </div>
    
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>Age:</span>
        <span className="text-yellow-400">{creature.age}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span>Energy:</span>
        <span className="text-green-400">{Math.round(creature.energy)}/100</span>
      </div>
      <div className="flex justify-between text-sm">
        <span>Health:</span>
        <span className="text-blue-400">{Math.round(creature.health)}/100</span>
      </div>
    </div>
    
    {creature.adaptations.length > 0 && (
      <div className="mt-3">
        <div className="text-sm font-medium text-game-accent mb-1">Adaptations:</div>
        <div className="flex flex-wrap gap-1">
          {creature.adaptations.map((adaptation: string, index: number) => (
            <span 
              key={index}
              className="px-2 py-1 bg-game-accent text-black text-xs rounded-full"
            >
              {adaptation}
            </span>
          ))}
        </div>
      </div>
    )}
    
    {/* Genetic Traits */}
    <div className="mt-3">
      <div className="text-sm font-medium text-game-accent mb-2">Key Traits:</div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex justify-between">
          <span>Speed:</span>
          <span>{Math.round(creature.traits.speed)}</span>
        </div>
        <div className="flex justify-between">
          <span>Intelligence:</span>
          <span>{Math.round(creature.traits.intelligence)}</span>
        </div>
        <div className="flex justify-between">
          <span>Size:</span>
          <span>{Math.round(creature.traits.size)}</span>
        </div>
        <div className="flex justify-between">
          <span>Social:</span>
          <span>{Math.round(creature.traits.socialBehavior)}</span>
        </div>
      </div>
    </div>
  </div>
);

// Helper Functions
const getSpeciesBreakdown = (creatures: Creature[]) => {
  const speciesCount: Record<string, number> = {};
  
  creatures.forEach(creature => {
    const species = creature.speciesName;
    speciesCount[species] = (speciesCount[species] || 0) + 1;
  });
  
  return Object.entries(speciesCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8); // Top 8 species
};

const getRecentEvolutionEvents = (gameState: any) => {
  // Mock evolution events - in a real implementation, these would be tracked
  const events = [
    {
      title: "New Species Emerged",
      description: "Swift Hunters evolved improved speed traits",
      generation: gameState.generation
    },
    {
      title: "Adaptation Discovered", 
      description: "Gentle Grazers developed better food processing",
      generation: Math.max(1, gameState.generation - 1)
    },
    {
      title: "Population Boom",
      description: "Favorable conditions led to rapid reproduction",
      generation: Math.max(1, gameState.generation - 2)
    },
    {
      title: "Environmental Challenge",
      description: "Creatures adapted to harsh conditions",
      generation: Math.max(1, gameState.generation - 3)
    },
    {
      title: "Genetic Mutation",
      description: "Rare beneficial mutation appeared",
      generation: Math.max(1, gameState.generation - 4)
    }
  ];
  
  return events.slice(0, 5); // Show last 5 events
};

export default GameUI;