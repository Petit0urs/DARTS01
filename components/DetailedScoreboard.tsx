import React from 'react';
import { GameState, Player } from '../types';
import { Trophy, Target, Hash, TrendingUp } from 'lucide-react';

interface DetailedScoreboardProps {
  gameState: GameState;
}

const DetailedScoreboard: React.FC<DetailedScoreboardProps> = ({ gameState }) => {
  const { players, settings } = gameState;

  // Helper to calculate statistics
  const getPlayerStats = (player: Player) => {
    const totalPointsScored = settings.startScore - player.score;
    const totalDartsThrown = player.history.length;
    
    // Average per 3 darts (Standard Avg)
    // Avoid division by zero
    const avg = totalDartsThrown > 0 
      ? (totalPointsScored / totalDartsThrown) * 3 
      : 0;

    return {
      avg: avg.toFixed(1),
      darts: totalDartsThrown,
      score: player.score
    };
  };

  // Helper to reconstruct rounds from flat history
  // Assuming sets of 3 darts per round for simplicity based on current App logic
  const getRoundScore = (player: Player, roundIndex: number) => {
    const startIdx = roundIndex * 3;
    const endIdx = startIdx + 3;
    const roundThrows = player.history.slice(startIdx, endIdx);
    
    if (roundThrows.length === 0) return null;

    const score = roundThrows.reduce((sum, t) => sum + (t.score * t.multiplier), 0);
    return score;
  };

  // Determine max rounds played to build the table rows
  const maxRounds = Math.max(...players.map(p => Math.ceil(p.history.length / 3)));
  const rows = Array.from({ length: maxRounds }, (_, i) => i);

  return (
    <div className="w-full h-full bg-slate-900 p-6 overflow-hidden flex flex-col animate-fade-in">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 shrink-0">
        {players.map((player, idx) => {
          const stats = getPlayerStats(player);
          const isCurrent = idx === gameState.currentPlayerIndex;
          
          return (
            <div 
              key={player.id} 
              className={`p-4 rounded-xl border ${isCurrent ? 'bg-slate-800 border-emerald-500' : 'bg-slate-800/50 border-slate-700'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`font-bold truncate ${isCurrent ? 'text-emerald-400' : 'text-white'}`}>
                  {player.name}
                </span>
                {isCurrent && <Target size={16} className="text-emerald-500" />}
              </div>
              
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs text-slate-400 flex items-center gap-1">
                    <TrendingUp size={12} /> Moyenne
                  </div>
                  <div className="text-xl font-mono font-bold text-white">{stats.avg}</div>
                </div>
                <div className="text-right">
                   <div className="text-4xl font-black text-white">{stats.score}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable History Table */}
      <div className="flex-1 overflow-auto rounded-xl border border-slate-700 bg-slate-800 shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-900 sticky top-0 z-10">
            <tr>
              <th className="p-4 text-slate-400 font-bold uppercase text-xs w-16 text-center border-b border-slate-700">#</th>
              {players.map(p => (
                <th key={p.id} className="p-4 text-white font-bold text-sm border-b border-slate-700 border-l border-slate-700/50">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {rows.map((roundIdx) => (
              <tr key={roundIdx} className="hover:bg-slate-700/30 transition-colors">
                <td className="p-3 text-slate-500 font-mono text-center text-sm border-r border-slate-700/50">
                  {roundIdx + 1}
                </td>
                {players.map(player => {
                  const score = getRoundScore(player, roundIdx);
                  const isHigh = (score || 0) >= 100;
                  const isLow = (score || 0) < 20 && score !== null;
                  
                  return (
                    <td key={player.id} className="p-3 border-l border-slate-700/50 font-mono">
                      {score !== null ? (
                        <span className={`
                          ${isHigh ? 'text-emerald-400 font-bold' : ''}
                          ${isLow ? 'text-slate-500' : 'text-slate-200'}
                        `}>
                          {score}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 && (
                <tr>
                    <td colSpan={players.length + 1} className="p-8 text-center text-slate-500">
                        Aucun lancer enregistré
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
        <Hash size={12} />
        <span>Tournez votre appareil en portrait pour retourner au jeu</span>
      </div>
    </div>
  );
};

export default DetailedScoreboard;
