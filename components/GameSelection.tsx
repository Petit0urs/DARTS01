import React, { useState } from 'react';
import { GameType, GameSettings } from '../types';
import { GAME_OPTIONS } from '../constants';
import { Target, Hash, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface GameSelectionProps {
  onSelect: (settings: GameSettings) => void;
}

const GameSelection: React.FC<GameSelectionProps> = ({ onSelect }) => {
  const [selectedGame, setSelectedGame] = useState<GameType | null>(null);
  
  // X01 Settings
  const [x01Score, setX01Score] = useState(501);
  const [doubleOut, setDoubleOut] = useState(true);

  const handleGameClick = (id: GameType) => {
    if (id === GameType.CRICKET) {
      onSelect({
        type: GameType.CRICKET,
        startScore: 0,
        doubleOut: false
      });
    } else {
      // Toggle expansion for X01
      setSelectedGame(selectedGame === GameType.X01 ? null : GameType.X01);
    }
  };

  const startGameX01 = () => {
    onSelect({
      type: GameType.X01,
      startScore: x01Score,
      doubleOut: doubleOut
    });
  };

  return (
    <div className="flex flex-col items-center w-full max-w-lg mx-auto p-6 animate-fade-in-up overflow-y-auto h-full justify-center">
      <h1 className="text-4xl font-black text-white mb-2 tracking-tight">DartMaster</h1>
      <p className="text-slate-400 mb-8">Choisissez votre mode de jeu</p>
      
      <div className="grid gap-4 w-full">
        {GAME_OPTIONS.map((game) => {
          const isSelected = selectedGame === game.id;
          
          return (
            <div key={game.id} className="flex flex-col">
              <div 
                className={`relative bg-slate-800 rounded-2xl p-6 border transition-all cursor-pointer shadow-lg z-10
                  ${isSelected ? 'border-emerald-500 bg-slate-750' : 'border-slate-700 hover:border-emerald-500/50'}
                `}
                onClick={() => handleGameClick(game.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className={`p-3 rounded-xl transition-all ${isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-900 text-emerald-600'}`}>
                    {game.id === GameType.X01 ? <Hash size={24} /> : <Target size={24} />}
                  </div>
                  {game.id === GameType.X01 && (
                    <div className="text-slate-500">
                      {isSelected ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{game.name}</h3>
                <p className="text-slate-400 text-sm">{game.description}</p>
              </div>

              {/* X01 Configuration Panel */}
              {game.id === GameType.X01 && isSelected && (
                <div className="bg-slate-800/50 border-x border-b border-slate-700 rounded-b-2xl p-6 -mt-2 pt-6 animate-fade-in space-y-6">
                  
                  {/* Score Selection */}
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Score de départ</label>
                    <div className="flex gap-2">
                      {[301, 501, 701].map(score => (
                        <button
                          key={score}
                          onClick={(e) => { e.stopPropagation(); setX01Score(score); }}
                          className={`flex-1 py-2 rounded-lg font-bold border-2 transition-all ${
                            x01Score === score 
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                              : 'border-slate-600 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Out Rule Selection */}
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block">Règle de fin</label>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); setDoubleOut(false); }}
                        className={`flex-1 py-3 rounded-lg font-bold border-2 text-sm transition-all ${
                          !doubleOut 
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                            : 'border-slate-600 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        Straight Out
                        <span className="block text-[10px] font-normal opacity-70">N'importe quel segment</span>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDoubleOut(true); }}
                        className={`flex-1 py-3 rounded-lg font-bold border-2 text-sm transition-all ${
                          doubleOut 
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                            : 'border-slate-600 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        Double Out
                        <span className="block text-[10px] font-normal opacity-70">Double oblig. pour finir</span>
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={(e) => { e.stopPropagation(); startGameX01(); }}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-3 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
                  >
                    Commencer
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GameSelection;