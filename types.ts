
export enum GameType {
  X01 = 'X01',
  CRICKET = 'CRICKET',
}

export enum Multiplier {
  SINGLE = 1,
  DOUBLE = 2,
  TRIPLE = 3,
}

export interface Throw {
  score: number;
  multiplier: Multiplier;
  segment: number; // 25 for Bull
}

export interface Player {
  id: string;
  name: string;
  teamId?: string; // If null, individual play
  score: number; // Current remaining score for X01
  history: Throw[];
  legsWon: number;
}

export interface Team {
  id: string;
  name: string;
  color: string;
}

export interface GameSettings {
  type: GameType;
  startScore: number; // e.g., 301, 501
  doubleOut: boolean;
}

export interface TurnNotification {
  player: string;
  score: number;
  isBust: boolean;
}

export interface GameState {
  step: 'SELECTION' | 'SETUP' | 'GAME' | 'VICTORY';
  settings: GameSettings;
  players: Player[];
  teams: Team[];
  currentPlayerIndex: number;
  currentTurnThrows: Throw[];
  round: number;
  winnerId: string | null;
}
