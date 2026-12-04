import { DEFAULT_WEIGHTS, Player, RankedPlayer, RawStats, TrophyRecord, Weights } from './types';

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

function per90(value: number, minutes: number) {
  if (minutes <= 0) return 0;
  return (value / minutes) * 90;
}

function norm(value: number, max: number) {
  if (max <= 0) return 0;
  return clamp((value / max) * 100);
}

function statProfile(position: Player['position']) {
  switch (position) {
    case 'FW':
      return {
        volume: { goals: 420, assists: 180, dribbles: 900, keyPasses: 550, tackles: 180, interceptions: 120, cleanSheets: 0, saves: 0 },
        per90: { goals: 0.85, assists: 0.45, dribbles: 2.8, keyPasses: 2.0, tackles: 0.8, interceptions: 0.5, cleanSheets: 0, saves: 0 },
        weights: { goals: 30, assists: 18, dribbles: 14, keyPasses: 14, tackles: 5, interceptions: 4, cleanSheets: 0, saves: 0, defense: 15 },
      };
    case 'MF':
      return {
        volume: { goals: 180, assists: 220, dribbles: 800, keyPasses: 900, tackles: 550, interceptions: 450, cleanSheets: 0, saves: 0 },
        per90: { goals: 0.35, assists: 0.45, dribbles: 2.2, keyPasses: 2.5, tackles: 2.2, interceptions: 1.8, cleanSheets: 0, saves: 0 },
        weights: { goals: 14, assists: 20, dribbles: 12, keyPasses: 20, tackles: 12, interceptions: 10, cleanSheets: 0, saves: 0, defense: 12 },
      };
    case 'DF':
      return {
        volume: { goals: 60, assists: 70, dribbles: 250, keyPasses: 220, tackles: 850, interceptions: 900, cleanSheets: 220, saves: 0 },
        per90: { goals: 0.12, assists: 0.12, dribbles: 0.8, keyPasses: 0.8, tackles: 2.8, interceptions: 2.8, cleanSheets: 0.45, saves: 0 },
        weights: { goals: 5, assists: 6, dribbles: 4, keyPasses: 6, tackles: 24, interceptions: 24, cleanSheets: 18, saves: 0, defense: 13 },
      };
    case 'GK':
      return {
        volume: { goals: 2, assists: 5, dribbles: 10, keyPasses: 20, tackles: 40, interceptions: 40, cleanSheets: 260, saves: 1800 },
        per90: { goals: 0.01, assists: 0.02, dribbles: 0.05, keyPasses: 0.08, tackles: 0.1, interceptions: 0.1, cleanSheets: 0.45, saves: 3.8 },
        weights: { goals: 0, assists: 1, dribbles: 0, keyPasses: 1, tackles: 2, interceptions: 2, cleanSheets: 40, saves: 40, defense: 14 },
      };
  }
}

function minutesReliability(minutes: number) {
  // Minimum minutes threshold: 4500 minutes (~50 full matches). Below that, dampen.
  const threshold = 4500;
  return clamp(minutes / threshold, 0, 1);
}

export function computeStatsScore(player: Player, weights: Weights): number {
  const p = statProfile(player.position);
  const s = player.stats;
  const rel = minutesReliability(s.minutes);
  const vol = {
    goals: norm(s.goals, p.volume.goals),
    assists: norm(s.assists, p.volume.assists),
    dribbles: norm(s.successfulDribbles, p.volume.dribbles),
    keyPasses: norm(s.keyPasses, p.volume.keyPasses),
    tackles: norm(s.tackles, p.volume.tackles),
    interceptions: norm(s.interceptions, p.volume.interceptions),
    cleanSheets: norm(s.cleanSheets, p.volume.cleanSheets),
    saves: norm(s.saves, p.volume.saves),
  };
  const p90 = {
    goals: norm(per90(s.goals, s.minutes), p.per90.goals),
    assists: norm(per90(s.assists, s.minutes), p.per90.assists),
    dribbles: norm(per90(s.successfulDribbles, s.minutes), p.per90.dribbles),
    keyPasses: norm(per90(s.keyPasses, s.minutes), p.per90.keyPasses),
    tackles: norm(per90(s.tackles, s.minutes), p.per90.tackles),
    interceptions: norm(per90(s.interceptions, s.minutes), p.per90.interceptions),
    cleanSheets: norm(per90(s.cleanSheets, s.minutes), p.per90.cleanSheets),
    saves: norm(per90(s.saves, s.minutes), p.per90.saves),
  };
  const w = p.weights;
  const sumW = w.goals + w.assists + w.dribbles + w.keyPasses + w.tackles + w.interceptions + w.cleanSheets + w.saves;
  const volScore = (
    vol.goals * w.goals + vol.assists * w.assists + vol.dribbles * w.dribbles + vol.keyPasses * w.keyPasses +
    vol.tackles * w.tackles + vol.interceptions * w.interceptions + vol.cleanSheets * w.cleanSheets + vol.saves * w.saves
  ) / (sumW || 1);
  const per90Score = (
    p90.goals * w.goals + p90.assists * w.assists + p90.dribbles * w.dribbles + p90.keyPasses * w.keyPasses +
    p90.tackles * w.tackles + p90.interceptions * w.interceptions + p90.cleanSheets * w.cleanSheets + p90.saves * w.saves
  ) / (sumW || 1);

  const volWeight = weights.statsVolume / (weights.statsVolume + weights.statsPer90 || 1);
  const per90Weight = 1 - volWeight;
  const blended = volScore * volWeight + per90Score * per90Weight;
  // apply minutes reliability: low-minute players can't get full credit
  return clamp(blended * (0.65 + 0.35 * rel));
}

function trophyPrestige(t: TrophyRecord): number {
  // Prestige-weighted with participation assumed baked into data generation/import.
  const score =
    t.worldCup * 18 +
    t.continentalCup * 10 +
    t.championsLeague * 12 +
    t.europaLeague * 6 +
    t.leagueTitles * 5 +
    t.domesticCups * 2 +
    t.individualAwards * 4;
  return clamp((score / 120) * 100);
}

export function rawTrophyCount(t: TrophyRecord): number {
  return t.worldCup + t.continentalCup + t.championsLeague + t.europaLeague + t.leagueTitles + t.domesticCups + t.individualAwards;
}

function otherScore(player: Player): number {
  const i = player.impact;
  const crucial = clamp((i.knockoutGoals / 35) * 35 + (i.finalsGoals / 15) * 25 + (i.semifinalGoals / 12) * 15 + (i.captaincyMajor / 5) * 25);
  const worldImpact = clamp((i.ballonDor / 5) * 35 + (i.ballonDorPodiums / 12) * 25 + (i.culturalImpact / 100) * 40);
  return clamp(crucial * 0.55 + worldImpact * 0.45);
}

export function rankPlayers(players: Player[], weights: Weights = DEFAULT_WEIGHTS): RankedPlayer[] {
  const totalW = weights.stats + weights.trophies + weights.other || 1;
  const ranked: RankedPlayer[] = players.map((player) => {
    const statsScore = computeStatsScore(player, weights);
    const trophyScore = trophyPrestige(player.trophies);
    const oScore = otherScore(player);
    const total = (statsScore * weights.stats + trophyScore * weights.trophies + oScore * weights.other) / totalW;
    const tierSize = Math.max(0.5, weights.tierSize || 2);
    const statsTier = Math.floor(statsScore / tierSize);
    return {
      ...player,
      rawTrophyCount: rawTrophyCount(player.trophies),
      score: {
        statsScore: +statsScore.toFixed(2),
        trophyScore: +trophyScore.toFixed(2),
        otherScore: +oScore.toFixed(2),
        total: +total.toFixed(2),
        tier: 0,
        statsTier,
      },
    };
  });

  ranked.sort((a, b) => {
    // Lexicographic by tiers: Stats tier desc, then trophies desc, then other desc, then raw stats desc
    if (b.score.statsTier !== a.score.statsTier) return b.score.statsTier - a.score.statsTier;
    if (b.score.trophyScore !== a.score.trophyScore) return b.score.trophyScore - a.score.trophyScore;
    if (b.score.otherScore !== a.score.otherScore) return b.score.otherScore - a.score.otherScore;
    if (b.score.statsScore !== a.score.statsScore) return b.score.statsScore - a.score.statsScore;
    return a.name.localeCompare(b.name);
  });

  return ranked.map((p, idx) => ({ ...p, rank: idx + 1, score: { ...p.score, tier: p.score.statsTier } })).slice(0, 500);
}
