export type Position = 'GK' | 'DF' | 'MF' | 'FW';
export type Status = 'Active' | 'Retired';

export interface RawStats {
  appearances: number;
  minutes: number;
  goals: number;
  assists: number;
  successfulDribbles: number;
  keyPasses: number;
  tackles: number;
  interceptions: number;
  cleanSheets: number;
  saves: number;
  goalsConceded: number;
}

export interface TrophyRecord {
  worldCup: number;
  continentalCup: number; // Euros/Copa America/AFCON etc.
  championsLeague: number; // UCL/major continental club equivalent
  europaLeague: number;
  leagueTitles: number;
  domesticCups: number;
  individualAwards: number; // Ballon d'Or podiums, FIFA Best, major awards
}

export interface CrucialImpact {
  knockoutGoals: number;
  finalsGoals: number;
  semifinalGoals: number;
  captaincyMajor: number; // 0-5 scale
  culturalImpact: number; // 0-100 documented/editorial index
  ballonDor: number;
  ballonDorPodiums: number;
}

export interface Player {
  id: string;
  rank?: number;
  name: string;
  nationality: string;
  region: string;
  position: Position;
  status: Status;
  era: string; // e.g. 2009-2026
  clubs: string[];
  peakSeason: string;
  stats: RawStats;
  trophies: TrophyRecord;
  impact: CrucialImpact;
  bio: string;
}

export interface ScoreBreakdown {
  statsScore: number;
  trophyScore: number;
  otherScore: number;
  total: number;
  tier: number;
  statsTier: number;
}

export interface RankedPlayer extends Player {
  score: ScoreBreakdown;
  rawTrophyCount: number;
}

export interface Weights {
  stats: number;
  trophies: number;
  other: number;
  statsVolume: number;
  statsPer90: number;
  tierSize: number;
}

export const DEFAULT_WEIGHTS: Weights = {
  stats: 55,
  trophies: 30,
  other: 15,
  statsVolume: 60,
  statsPer90: 40,
  tierSize: 2,
};
