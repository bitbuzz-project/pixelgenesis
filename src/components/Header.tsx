import React from 'react';
import { useGame } from '../contexts/GameContext';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';

const Header: React.FC = () => {
  const { gameState, togglePause, changeTimeScale } = useGame();

  return (
    <header className="fixed top-0 left-0 right-0 bg-game-ui border-b border-gray-600 px-6 py-3 z-40">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center space-x-4">
          <div className="text-2xl font-bold text-game-accent text-glow">
            🧬 PIXEL GENESIS
          </div>
          <div className="text-sm text-gray-300">
            Evolution Simulator
          </div>
        </div>

        {/* Game Stats */}
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Generation:</span>
            <span className="text-game-success font-bold text-lg">
              {gameState.generation}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Population:</span>
            <span className="text-blue-400 font-bold text-lg">
              {gameState.creatures.length}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Species:</span>
            <span className="text-purple-400 font-bold text-lg">
              {gameState.speciesCount}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Time:</span>
            <span className="text-yellow-400 font-bold text-lg">
              {Math.floor(gameState.totalTime)}s
            </span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center space-x-3">
          {/* Pause/Play Button */}
          <button
            onClick={togglePause}
            className={`game-button flex items-center space-x-2 px-4 py-2 ${
              gameState.isRunning ? 'bg-orange-600 hover:bg-orange-700' : 'bg-green-600 hover:bg-green-700'
            }`}
            title={gameState.isRunning ? 'Pause Simulation' : 'Start Simulation'}
          >
            {gameState.isRunning ? (
              <>
                <Pause size={16} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={16} />
                <span>Play</span>
              </>
            )}
          </button>

          {/* Speed Control */}
          <button
            onClick={changeTimeScale}
            className="game-button flex items-center space-x-2 px-4 py-2"
            title="Change simulation speed"
          >
            <RotateCcw size={16} />
            <span>{gameState.timeScale}x</span>
          </button>

          {/* Settings Button */}
          <button
            className="game-button flex items-center space-x-2 px-4 py-2"
            title="Settings"
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-2">
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-game-accent to-game-success h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${Math.min(100, (gameState.creatures.length / 100) * 100)}%` 
            }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Population Growth</span>
          <span>{gameState.creatures.length}/200 creatures</span>
        </div>
      </div>
    </header>
  );
};

export default Header;