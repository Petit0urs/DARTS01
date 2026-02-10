import React from 'react';
import { Player, Throw } from '../types';
import { Trophy, ArrowLeft } from 'lucide-react';

interface ScoreboardProps {
  players: Player[];
  currentPlayerIndex: number;
  currentTurnThrows: Throw[];
  gameType: string;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ players, currentPlayerIndex, currentTurnThrows, gameType }) => {
  const activePlayer = players[currentPlayerIndex];

  // Calculate current turn total
  const turnTotal = currentTurnThrows.reduce((sum, t) => sum + (t.score * t.multiplier), 0);
  
  // Calculate potential new score
  const potentialScore = activePlayer.score - turnTotal;

  return (
    <div className="w-full bg-slate-800/50 p-4 rounded-b-3xl shadow-lg border-b border-slate-700/50 backdrop-blur-md">
      {/* Active Player Large Display */}
      <div className="flex justify-between items-center mb-4">
         <div className="flex flex-col">
            <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Joueur Actuel</span>
            <h2 className="text-3xl font-bold text-white truncate max-w-[200px]">{activePlayer.name}</h2>
         </div>
         <div className="text-right">
            <div className="text-5xl font-black text-emerald-400 font-mono tracking-tighter">
              {potentialScore < 0 ? "BUST" : potentialScore}
            </div>
            {currentTurnThrows.length > 0 && (
               <span className="text-slate-400 text-sm font-mono">-{turnTotal} ce tour</span>
            )}
         </div>
      </div>

      {/* Darts Indicators */}
      <div className="flex gap-2 justify-center mb-4">
        {[0, 1, 2].map((i) => {
          const thr = currentTurnThrows[i];
          return (
            <div 
              key={i} 
              className={`h-3 flex-1 rounded-full transition-all duration-300 ${
                thr 
                  ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' 
                  : 'bg-slate-700'
              }`}
            />
          );
        })}
      </div>

      {/* Other Players List (Horizontal Scroll) */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
        {players.map((p, idx) => {
          if (idx === currentPlayerIndex) return null;
          return (
            <div 
              key={p.id} 
              className="flex-shrink-0 min-w-[100px] bg-slate-700/50 p-2 rounded-lg border border-slate-600/50 snap-start flex flex-col items-center"
            >
              <span className="text-xs text-slate-400 truncate w-full text-center">{p.name}</span>
              <span className="text-xl font-bold text-white font-mono">{p.score}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Scoreboard;