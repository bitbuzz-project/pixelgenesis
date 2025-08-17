import React from 'react';
import { GameProvider } from './contexts/GameContext';
import GameCanvas from './components/GameCanvas';
import GameUI from './components/GameUI';
import Header from './components/Header';
import './App.css';

const App: React.FC = () => {
  return (
    <GameProvider>
      <div className="min-h-screen bg-game-bg text-white font-mono overflow-hidden">
        {/* Header */}
        <Header />
        
        {/* Main Game Area */}
        <div className="flex h-screen pt-16">
          {/* Game World Canvas */}
          <div className="flex-1 relative">
            <GameCanvas />
          </div>
          
          {/* UI Panel */}
          <div className="w-80 bg-game-ui border-l border-gray-600 overflow-y-auto">
            <GameUI />
          </div>
        </div>
        
        {/* Loading Screen */}
        <div id="loading" className="fixed inset-0 bg-game-bg z-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold text-game-accent mb-4 text-glow">
              🧬 PIXEL GENESIS
            </div>
            <div className="text-lg text-gray-300 mb-8">
              Loading Evolution Engine...
            </div>
            <div className="w-64 h-2 bg-gray-700 rounded-full mx-auto">
              <div className="h-full bg-gradient-to-r from-game-accent to-game-success rounded-full w-0 animate-pulse" 
                   id="loading-bar"></div>
            </div>
          </div>
        </div>
      </div>
    </GameProvider>
  );
};

export default App;