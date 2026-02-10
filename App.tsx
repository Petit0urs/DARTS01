import React, { useState } from 'react';
import { GameState, GameType, Player, Throw, Multiplier, GameSettings, TurnNotification } from './types';
import GameSelection from './components/GameSelection';
import PlayerSetup from './components/PlayerSetup';
import GameScreen from './components/GameScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    step: 'SELECTION',
    settings: {
      type: GameType.X01,
      startScore: 301,
      doubleOut: true,
    },
    players: [],
    teams: [],
    currentPlayerIndex: 0,
    currentTurnThrows: [],
    round: 1,
    winnerId: null,
  });

  const [turnNotification, setTurnNotification] = useState<TurnNotification | null>(null);

  const handleGameSelect = (settings: GameSettings) => {
    setGameState(prev => ({
      ...prev,
      step: 'SETUP',
      settings: settings,
    }));
  };

  const handleBackToSelection = () => {
    setGameState(prev => ({
        ...prev,
        step: 'SELECTION'
    }));
  };

  const handlePlayerStart = (players: Player[]) => {
    const initializedPlayers = players.map(p => ({
      ...p,
      score: gameState.settings.startScore,
    }));

    setGameState(prev => ({
      ...prev,
      step: 'GAME',
      players: initializedPlayers,
      currentPlayerIndex: 0,
    }));
  };

  const handleThrow = (t: Throw) => {
    if (turnNotification) return; // Prevent throws during animation

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    // Calculate current status based on PREVIOUS throws in this turn + THIS throw
    const currentTurnPoints = gameState.currentTurnThrows.reduce((sum, th) => sum + (th.score * th.multiplier), 0);
    const startOfTurnScore = currentPlayer.score; 
    
    const throwPoints = t.score * t.multiplier;
    const remainingScore = startOfTurnScore - currentTurnPoints - throwPoints;

    // Check Bust logic (X01)
    let isBust = false;
    if (remainingScore < 0) isBust = true;
    else if (remainingScore === 1 && gameState.settings.doubleOut) isBust = true;
    else if (remainingScore === 0 && gameState.settings.doubleOut && t.multiplier !== Multiplier.DOUBLE && t.segment !== 25) isBust = true;
    
    // Important: Do NOT update player.score immediately in the state. 
    // Just update currentTurnThrows. Scoreboard calculates display score dynamically.
    
    if (isBust) {
      setTurnNotification({
        player: currentPlayer.name,
        score: 0,
        isBust: true
      });

      // Show the notification, then switch turn without saving the bust throws to score
      setTimeout(() => {
        setTurnNotification(null);
        endTurn([], false); // Empty throws = Bust (no score change)
      }, 1500);

    } else if (remainingScore === 0) {
      // Victory
      const newThrows = [...gameState.currentTurnThrows, t];
      const updatedPlayers = [...gameState.players];
      updatedPlayers[gameState.currentPlayerIndex].score = 0;
      updatedPlayers[gameState.currentPlayerIndex].history.push(...newThrows);
      
      setGameState(prev => ({
        ...prev,
        players: updatedPlayers,
        currentTurnThrows: newThrows,
        winnerId: currentPlayer.id,
      }));
    } else {
      // Valid Throw - Continue Turn
      const newThrows = [...gameState.currentTurnThrows, t];
      
      if (newThrows.length === 3) {
        // End of Turn - Show Animation
        // Update state to show the 3rd dart
        setGameState(prev => ({
            ...prev,
            currentTurnThrows: newThrows,
        }));

        const turnTotal = newThrows.reduce((acc, th) => acc + (th.score * th.multiplier), 0);
        
        setTurnNotification({
            player: currentPlayer.name,
            score: turnTotal,
            isBust: false
        });

        setTimeout(() => {
            setTurnNotification(null);
            endTurn(newThrows, true); // Valid turn
        }, 1500);

      } else {
        // Just add dart to current turn, do NOT update player main score yet
        setGameState(prev => ({
          ...prev,
          currentTurnThrows: newThrows,
        }));
      }
    }
  };

  const endTurn = (finalThrows: Throw[], isValidTurn: boolean) => {
    // Need to use functional update to ensure we have latest state if accessed inside setTimeout
    setGameState(prevState => {
        const currentPlayerIdx = prevState.currentPlayerIndex;
        const updatedPlayers = [...prevState.players];
        const player = { ...updatedPlayers[currentPlayerIdx] }; // Shallow copy player to update
        
        if (isValidTurn && finalThrows.length > 0) {
            const turnTotal = finalThrows.reduce((acc, th) => acc + (th.score * th.multiplier), 0);
            player.score -= turnTotal;
            player.history = [...player.history, ...finalThrows];
        } else {
            // Bust: Score remains the same (Start of Turn Score), no history added (or added as 0? standard is usually ignore)
        }
        
        updatedPlayers[currentPlayerIdx] = player;

        const nextPlayerIndex = (currentPlayerIdx + 1) % prevState.players.length;
        const nextRound = nextPlayerIndex === 0 ? prevState.round + 1 : prevState.round;

        return {
            ...prevState,
            players: updatedPlayers,
            currentPlayerIndex: nextPlayerIndex,
            currentTurnThrows: [],
            round: nextRound,
        };
    });
  };

  const handleUndo = () => {
    // 1. Undo within current turn
    if (gameState.currentTurnThrows.length > 0) {
      const newThrows = [...gameState.currentTurnThrows];
      newThrows.pop();
      // No score restoration needed because we haven't modified player.score yet!
      
      setGameState(prev => ({
        ...prev,
        currentTurnThrows: newThrows,
      }));
    } else {
      // 2. Undo Previous Player's Turn (Global Undo)
      if (gameState.round === 1 && gameState.currentPlayerIndex === 0) return;

      // Calculate previous index
      let prevIdx = gameState.currentPlayerIndex - 1;
      let prevRound = gameState.round;

      if (prevIdx < 0) {
          prevIdx = gameState.players.length - 1;
          prevRound = Math.max(1, gameState.round - 1);
      }

      const updatedPlayers = [...gameState.players];
      const prevPlayer = { ...updatedPlayers[prevIdx] };
      const history = [...prevPlayer.history];

      // Re-open previous turn
      const throwsToRestore = history.splice(-3); // Take last 3 (or fewer)
      const pointsToRestore = throwsToRestore.reduce((acc, t) => acc + (t.score * t.multiplier), 0);
      
      prevPlayer.score += pointsToRestore; // Add points back
      prevPlayer.history = history;
      updatedPlayers[prevIdx] = prevPlayer;

      // Remove the LAST action from the restored turn to effectively "undo" the last dart thrown by that player?
      // Usually "Undo" button undoes ONE dart.
      // If I'm crossing player boundaries, I should probably restore the whole state of that player's turn 
      // AND remove the last dart immediately?
      // Or just restore them to "end of turn" state (3 darts thrown) and let user press undo again?
      // Let's restore to "Ready to throw 3rd dart" (remove 1 from restored).
      
      if (throwsToRestore.length > 0) {
          throwsToRestore.pop(); // Remove the very last dart
      }

      setGameState(prev => ({
          ...prev,
          currentPlayerIndex: prevIdx,
          round: prevRound,
          players: updatedPlayers,
          currentTurnThrows: throwsToRestore
      }));
    }
  };

  const handleReset = () => {
    setGameState(prev => ({
        ...prev,
        step: 'SELECTION',
        winnerId: null,
        players: [],
        currentTurnThrows: [],
        round: 1
    }));
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-emerald-500/30">
      <div className="h-screen max-w-2xl mx-auto bg-slate-900 shadow-2xl overflow-hidden flex flex-col">
        {gameState.step === 'SELECTION' && (
          <GameSelection onSelect={handleGameSelect} />
        )}
        {gameState.step === 'SETUP' && (
          <PlayerSetup onStart={handlePlayerStart} onBack={handleBackToSelection} />
        )}
        {(gameState.step === 'GAME' || gameState.step === 'VICTORY') && (
          <GameScreen 
            gameState={gameState} 
            turnNotification={turnNotification}
            onThrow={handleThrow} 
            onUndo={handleUndo}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
};

export default App;