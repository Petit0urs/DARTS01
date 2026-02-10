import React, { useState } from 'react';
import { Player } from '../types';
import { Users, Plus, Trash2, Play, ArrowLeft } from 'lucide-react';
import { TEAM_COLORS } from '../constants';

interface PlayerSetupProps {
  onStart: (players: Player[]) => void;
  onBack: () => void;
}

const PlayerSetup: React.FC<PlayerSetupProps> = ({ onStart, onBack }) => {
  const [players, setPlayers] = useState<Partial<Player>[]>([
    { id: '1', name: 'Joueur 1' },
    { id: '2', name: 'Joueur 2' }
  ]);

  const addPlayer = () => {
    const newId = (players.length + 1).toString();
    setPlayers([...players, { id: newId, name: `Joueur ${newId}` }]);
  };

  const removePlayer = (index: number) => {
    if (players.length <= 1) return;
    const newPlayers = [...players];
    newPlayers.splice(index, 1);
    setPlayers(newPlayers);
  };

  const updateName = (index: number, name: string) => {
    const newPlayers = [...players];
    newPlayers[index].name = name;
    setPlayers(newPlayers);
  };

  const handleStart = () => {
    const finalPlayers: Player[] = players.map(p => ({
      id: p.id!,
      name: p.name || `Joueur ${p.id}`,
      score: 0,
      history: [],
      legsWon: 0,
      teamId: undefined
    }));
    onStart(finalPlayers);
  };

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto p-6 h-full">
      <div className="flex items-center gap-4 mb-6">
        <button 
            onClick={onBack}
            className="p-2 -ml-2 rounded-full text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
            <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
            <Users className="text-emerald-400" size={28} />
            <h2 className="text-xl font-bold text-white">Joueurs</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center gap-3 bg-slate-800 p-3 rounded-xl border border-slate-700 animate-fade-in-right" style={{animationDelay: `${index * 50}ms`}}>
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-lg"
              style={{ backgroundColor: TEAM_COLORS[index % TEAM_COLORS.length] }}
            >
              {player.name ? player.name.charAt(0).toUpperCase() : '?'}
            </div>
            <input
              type="text"
              value={player.name}
              onChange={(e) => updateName(index, e.target.value)}
              className="flex-1 bg-transparent text-lg font-semibold text-white outline-none border-b border-transparent focus:border-emerald-500 transition-colors placeholder-slate-500"
              placeholder="Nom du joueur"
            />
            {players.length > 1 && (
              <button 
                onClick={() => removePlayer(index)}
                className="p-2 text-slate-500 hover:text-rose-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>
        ))}
        
        <button 
          onClick={addPlayer}
          className="w-full py-4 border-2 border-dashed border-slate-700 text-slate-400 rounded-xl hover:border-emerald-500/50 hover:text-emerald-400 hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2 font-medium"
        >
          <Plus size={20} />
          Ajouter un joueur
        </button>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800">
        <button
          onClick={handleStart}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Lancer la partie
          <Play size={24} fill="currentColor" />
        </button>
      </div>
    </div>
  );
};

export default PlayerSetup;