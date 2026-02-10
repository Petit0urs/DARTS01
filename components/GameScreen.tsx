import React, { useState } from 'react';
import { GameState, Multiplier, Throw, TurnNotification, GameType } from '../types';
import { GAME_RULES, CHECKOUT_TABLE, CHECKOUT_TABLE_2 } from '../constants';
import SimplifiedDartboard from './SimplifiedDartboard';
import Scoreboard from './Scoreboard';
import DetailedScoreboard from './DetailedScoreboard';
import { Undo2, Sparkles, HelpCircle, ArrowLeft, Lightbulb, Ban } from 'lucide-react';

interface GameScreenProps {
  gameState: GameState;
  turnNotification: TurnNotification | null;
  onThrow: (t: Throw) => void;
  onUndo: () => void;
  onReset: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ gameState, turnNotification, onThrow, onUndo, onReset }) => {
  const [showRules, setShowRules] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);

  // New handler: Always receives a multiplier from the Dartboard component
  const handleThrowInteraction = (segment: number, multiplier: Multiplier) => {
    if (gameState.winnerId || turnNotification) return; // Block input during notification
    
    onThrow({
        segment,
        multiplier,
        score: segment 
    });
  };

  const handleOutThrow = () => {
     handleThrowInteraction(0, Multiplier.SINGLE);
  };

  const handleGetAdvice = () => {
    if (gameState.settings.type !== GameType.X01) return;
    
    const player = gameState.players[gameState.currentPlayerIndex];
    const currentTurnScore = gameState.currentTurnThrows.reduce((sum, t) => sum + (t.score * t.multiplier), 0);
    const currentScore = player.score - currentTurnScore;
    const dartsThrown = gameState.currentTurnThrows.length;
    const dartsRemaining = 3 - dartsThrown;

    let combo = null;
    let tableSource = "Standard";

    if (dartsRemaining === 3) {
        combo = CHECKOUT_TABLE[currentScore];
    } else if (dartsRemaining === 2) {
        combo = CHECKOUT_TABLE_2[currentScore];
        tableSource = "2 Fléchettes";
    } else if (dartsRemaining === 1) {
        // Simple logic for 1 dart
        if (currentScore === 50) combo = "BULL";
        else if (currentScore <= 40 && currentScore % 2 === 0) combo = `D${currentScore/2}`;
        tableSource = "1 Fléchette";
    }
    
    if (currentScore > 170) {
        setAdvice("Score trop élevé pour un finish.");
    } else {
        setAdvice(combo || `Pas de finish préférentiel (${tableSource}).`);
    }
  };
  
  const rules = GAME_RULES[gameState.settings.type] || [];

  if (gameState.winnerId) {
    const winner = gameState.players.find(p => p.id === gameState.winnerId);
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 animate-fade-in text-center">
        <Sparkles size={64} className="text-yellow-400 mb-6 animate-bounce" />
        <h2 className="text-5xl font-black text-white mb-2">VICTOIRE !</h2>
        <p className="text-2xl text-emerald-400 font-bold mb-8">{winner?.name} a gagné !</p>
        <button 
          onClick={onReset}
          className="px-8 py-3 bg-slate-700 text-white rounded-full font-bold hover:bg-slate-600 transition-colors"
        >
          Nouvelle Partie
        </button>
      </div>
    );
  }

  // Check if undo is possible (not possible only at absolute start of game)
  const canUndo = !(gameState.round === 1 && gameState.currentPlayerIndex === 0 && gameState.currentTurnThrows.length === 0);

  return (
    <>
      {/* PORTRAIT MODE: GAME INTERFACE */}
      <div className="flex flex-col h-full relative landscape:hidden">
        <div className="absolute top-0 left-0 p-2 z-10">
            <button 
              onClick={onReset}
              className="p-2 rounded-full text-slate-500 hover:text-white bg-slate-900/50 backdrop-blur"
            >
                <ArrowLeft size={20} />
            </button>
        </div>

        <Scoreboard 
          players={gameState.players} 
          currentPlayerIndex={gameState.currentPlayerIndex}
          currentTurnThrows={gameState.currentTurnThrows}
          gameType={gameState.settings.type}
        />

        {/* Main Dartboard Area */}
        <div className="flex-1 flex flex-col items-center justify-center py-4 relative overflow-hidden">
          <SimplifiedDartboard onSegmentClick={handleThrowInteraction} />

          {/* BOUTON OUT (Top Right Corner - Triangle) */}
          <button 
            onClick={handleOutThrow}
            className="absolute top-0 right-0 w-24 h-24 z-20 focus:outline-none group overflow-hidden"
          >
             {/* The shape container */}
             <div 
                className="absolute top-0 right-0 w-full h-full bg-slate-800/80 backdrop-blur-md border-l border-b border-slate-600/50 group-hover:bg-rose-900/80 group-hover:border-rose-500 transition-all shadow-xl"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
             >
             </div>
             {/* The content, positioned specifically in the top-right triangle area */}
             <div className="absolute top-3 right-3 flex flex-col items-end pointer-events-none">
                 <Ban size={22} className="text-slate-400 group-hover:text-rose-300 mb-0.5 transition-colors" />
                 <span className="text-[9px] font-bold text-slate-500 group-hover:text-rose-300 uppercase tracking-wider transition-colors">Dehors</span>
             </div>
          </button>

          {/* BOUTON CONSEIL (Bottom Left) - Only X01 */}
          {gameState.settings.type === GameType.X01 && (
              <button 
                onClick={handleGetAdvice}
                className="absolute bottom-4 left-4 p-3 bg-slate-800/80 backdrop-blur-md rounded-full border border-slate-600/50 text-emerald-400 shadow-xl z-20 hover:bg-slate-700 transition-colors active:scale-95"
              >
                 <Lightbulb size={24} />
              </button>
          )}

          {/* Turn Notification Overlay */}
          {turnNotification && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] animate-fade-in">
              <div className="bg-slate-800 border-2 border-emerald-500/50 p-8 rounded-3xl shadow-2xl transform scale-110 flex flex-col items-center justify-center min-w-[200px]">
                 <span className="text-slate-400 font-bold uppercase tracking-wider text-sm mb-2">{turnNotification.player}</span>
                 {turnNotification.isBust ? (
                     <span className="text-5xl font-black text-rose-500 animate-pulse">BUST</span>
                 ) : (
                     <>
                        <span className="text-6xl font-black text-white">{turnNotification.score}</span>
                        <span className="text-emerald-400 font-bold mt-1">POINTS</span>
                     </>
                 )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="p-4 bg-slate-900/50 backdrop-blur border-t border-slate-800 flex justify-between items-center pb-8 sm:pb-4">
          <button 
            onClick={onUndo}
            disabled={!canUndo || turnNotification !== null}
            className="flex flex-col items-center text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500 transition-colors"
          >
            <div className="p-3 bg-slate-800 rounded-full mb-1">
              <Undo2 size={24} />
            </div>
            <span className="text-xs font-medium">Annuler</span>
          </button>

           <button 
            onClick={() => setShowRules(true)}
            className="flex flex-col items-center text-slate-500 hover:text-white transition-colors"
          >
            <div className="p-3 bg-slate-800 rounded-full mb-1">
              <HelpCircle size={24} />
            </div>
            <span className="text-xs font-medium">Règles</span>
          </button>
        </div>

        {/* Rules Modal */}
        {showRules && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur p-4" onClick={() => setShowRules(false)}>
                <div className="bg-slate-800 p-6 rounded-2xl max-w-md w-full border border-slate-700 shadow-2xl" onClick={e => e.stopPropagation()}>
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <HelpCircle size={20} className="text-emerald-400"/> Règles : {gameState.settings.type}
                    </h3>
                    <div className="text-slate-300 space-y-2 text-sm leading-relaxed">
                        {rules.map((line, i) => <p key={i}>• {line}</p>)}
                    </div>
                    <button className="mt-6 w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-white font-bold" onClick={() => setShowRules(false)}>Compris</button>
                </div>
            </div>
        )}

        {/* Advice Modal */}
        {advice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur p-4 animate-fade-in" onClick={() => setAdvice(null)}>
                <div className="bg-slate-800 p-6 rounded-2xl max-w-sm w-full border border-emerald-500/50 shadow-2xl text-center" onClick={e => e.stopPropagation()}>
                    <div className="mb-4 flex justify-center">
                        <div className="p-4 bg-emerald-500/20 rounded-full animate-bounce">
                            <Lightbulb size={32} className="text-emerald-400" />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">Conseil de Fin</h3>
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 mb-6">
                        <p className="text-slate-200 text-lg font-medium leading-relaxed font-mono whitespace-pre-wrap">{advice}</p>
                    </div>
                    <button 
                        className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 rounded-xl text-slate-900 font-bold transition-colors" 
                        onClick={() => setAdvice(null)}
                    >
                        Compris
                    </button>
                </div>
            </div>
        )}
      </div>

      {/* LANDSCAPE MODE: DETAILED STATS */}
      <div className="hidden landscape:flex w-full h-full bg-slate-900">
        <DetailedScoreboard gameState={gameState} />
      </div>
    </>
  );
};

export default GameScreen;