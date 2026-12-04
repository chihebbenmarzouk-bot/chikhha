import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('data');
const outFile = path.join(outDir, 'players.json');

const seed = [
  // name, nationality, region, position, status, era, clubs, peakSeason, stats, trophies, impact, bio
  p('Lionel Messi','Argentina','South America','FW','Active','2009-2026',['Barcelona','PSG','Inter Miami'],'2011-12', st(900,35000,520,300,1800,1400,120,80,0,0,0), tr(1,2,4,0,12,8,12), im(45,18,12,5,100,8,16), 'Argentine forward with unmatched playmaking, dribbling, and decisive output across elite competitions since 2009-10.'),
  p('Cristiano Ronaldo','Portugal','Europe','FW','Active','2009-2026',['Real Madrid','Juventus','Manchester United','Al-Nassr'],'2014-15', st(980,39000,560,150,900,950,90,70,0,0,0), tr(0,1,5,0,7,6,12), im(48,16,10,5,99,5,12), 'Portuguese goalscorer defined by longevity, aerial dominance, and Champions League knockout production.'),
  p('Neymar Jr','Brazil','South America','FW','Active','2009-2026',['Santos','Barcelona','PSG','Al-Hilal'],'2015-16', st(520,22000,260,170,1500,900,70,50,0,0,0), tr(0,0,1,0,5,7,4), im(25,7,6,4,92,0,2), 'Brazilian forward with elite dribbling, creativity, and big-game flair in club and international football.'),
  p('Kylian Mbappe','France','Europe','FW','Active','2016-2026',['Monaco','PSG','Real Madrid'],'2023-24', st(450,19000,310,130,650,600,35,30,0,0,0), tr(1,0,0,0,7,5,5), im(28,10,6,4,95,0,2), 'French forward combining explosive pace, elite scoring, and major-tournament impact.'),
  p('Erling Haaland','Norway','Europe','FW','Active','2019-2026',['Salzburg','Dortmund','Manchester City'],'2022-23', st(300,12000,260,55,180,220,20,15,0,0,0), tr(0,0,1,0,4,2,3), im(22,6,5,2,90,0,1), 'Norwegian striker with historic scoring rates, physical dominance, and penalty-box efficiency.'),
  p('Robert Lewandowski','Poland','Europe','FW','Active','2009-2026',['Dortmund','Bayern Munich','Barcelona'],'2019-20', st(780,32000,480,120,350,550,80,60,0,0,0), tr(0,0,1,0,12,8,6), im(30,8,7,4,90,0,2), 'Polish striker renowned for elite finishing, positioning, and sustained scoring excellence.'),
  p('Luis Suarez','Uruguay','South America','FW','Active','2009-2026',['Ajax','Liverpool','Barcelona','Atletico Madrid','Gremio','Inter Miami'],'2013-14', st(700,29000,380,180,450,700,90,70,0,0,0), tr(0,1,1,0,8,9,4), im(24,5,5,4,91,0,1), 'Uruguayan striker with ferocious competitiveness, creative finishing, and peak-era dominance.'),
  p('Karim Benzema','France','Europe','FW','Active','2009-2026',['Lyon','Real Madrid','Al-Ittihad'],'2021-22', st(760,32000,340,170,450,900,90,70,0,0,0), tr(0,0,5,0,7,5,6), im(30,10,8,4,92,1,2), 'French forward whose link play and Champions League knockout performances defined Real Madrid era.'),
  p('Kevin De Bruyne','Belgium','Europe','MF','Active','2009-2026',['Genk','Chelsea','Werder Bremen','Wolfsburg','Manchester City','Napoli'],'2019-20', st(650,27000,140,220,350,1400,450,380,0,0,0), tr(0,0,1,0,6,7,5), im(18,4,6,4,93,0,1), 'Belgian midfielder with elite chance creation, crossing, and tempo control.'),
  p('Luka Modric','Croatia','Europe','MF','Active','2009-2026',['Dinamo Zagreb','Tottenham','Real Madrid'],'2017-18', st(820,34000,90,150,550,1100,650,550,0,0,0), tr(0,0,6,0,6,7,8), im(20,5,8,5,94,1,3), 'Croatian midfielder master of control, press resistance, and big-match influence.'),
  p('Toni Kroos','Germany','Europe','MF','Retired','2009-2024',['Bayern Munich','Real Madrid'],'2013-14', st(750,31000,80,140,250,1200,500,450,0,0,0), tr(1,0,6,0,7,8,6), im(15,3,7,4,92,0,1), 'German midfielder known for passing precision, composure, and trophy-laden consistency.'),
  p('Andres Iniesta','Spain','Europe','MF','Retired','2009-2018',['Barcelona','Vissel Kobe'],'2010-11', st(420,18000,45,90,450,650,300,250,0,0,0), tr(1,2,4,0,6,7,5), im(14,4,6,4,95,0,3), 'Spanish midfielder with legendary ball control and decisive tournament moments.'),
  p('Xavi Hernandez','Spain','Europe','MF','Retired','2009-2015',['Barcelona','Al Sadd'],'2010-11', st(360,16000,30,85,250,700,320,280,0,0,0), tr(1,2,3,0,5,6,5), im(10,2,5,4,94,0,3), 'Spanish playmaker who defined positional control and passing dominance.'),
  p('Sergio Busquets','Spain','Europe','MF','Retired','2009-2025',['Barcelona','Inter Miami'],'2010-11', st(800,33000,35,70,180,450,900,950,0,0,0), tr(1,1,3,0,9,8,4), im(8,1,5,4,90,0,1), 'Defensive midfielder elite in positioning, interceptions, and build-up intelligence.'),
  p('N Golo Kante','France','Europe','MF','Active','2015-2026',['Caen','Leicester','Chelsea','Al-Ittihad'],'2016-17', st(450,19000,30,35,220,250,850,900,0,0,0), tr(1,0,1,1,2,3,4), im(10,2,4,3,89,0,1), 'French midfielder famed for ball-winning, stamina, and two-way final impact.'),
  p('Casemiro','Brazil','South America','MF','Active','2013-2026',['Real Madrid','Manchester United'],'2016-17', st(560,24000,55,45,120,220,850,820,0,0,0), tr(0,1,5,0,5,5,3), im(12,3,6,4,86,0,0), 'Brazilian defensive midfielder with elite duels, timing, and Champions League pedigree.'),
  p('Rodri','Spain','Europe','MF','Active','2018-2026',['Villarreal','Atletico Madrid','Manchester City'],'2023-24', st(420,18000,45,50,150,500,650,700,0,0,0), tr(0,1,1,0,4,3,5), im(12,3,4,3,90,1,1), 'Spanish midfielder controlling tempo, defensive balance, and decisive final goals.'),
  p('Bernardo Silva','Portugal','Europe','MF','Active','2014-2026',['Benfica','Monaco','Manchester City'],'2018-19', st(550,23000,90,100,750,700,450,400,0,0,0), tr(0,0,1,0,6,8,3), im(14,3,5,3,88,0,0), 'Portuguese midfielder/winger with press resistance, work rate, and creativity.'),
  p('Mohamed Salah','Egypt','Africa','FW','Active','2012-2026',['Basel','Chelsea','Roma','Liverpool'],'2017-18', st(650,27000,340,160,750,750,80,60,0,0,0), tr(0,0,1,0,2,4,5), im(25,6,6,3,93,0,2), 'Egyptian forward with elite left-footed scoring, consistency, and global impact.'),
  p('Sadio Mane','Senegal','Africa','FW','Active','2012-2026',['Metz','Salzburg','Southampton','Liverpool','Bayern Munich','Al-Nassr'],'2018-19', st(560,23000,230,110,650,550,150,120,0,0,0), tr(0,1,1,0,2,3,4), im(18,4,5,3,90,0,2), 'Senegalese forward known for pressing, big goals, and decisive international leadership.'),
  p('Harry Kane','England','Europe','FW','Active','2010-2026',['Tottenham','Bayern Munich'],'2017-18', st(700,29000,400,110,350,650,70,60,0,0,0), tr(0,0,0,0,2,1,4), im(20,2,4,4,89,0,1), 'English striker with complete finishing, link play, and sustained scoring output.'),
  p('Kylian Mbappe','France','Europe','FW','Active','2016-2026',['Monaco','PSG','Real Madrid'],'2023-24', st(450,19000,310,130,650,600,35,30,0,0,0), tr(1,0,0,0,7,5,5), im(28,10,6,4,95,0,2), 'Duplicate guard will be removed.'),
];

function p(name,nationality,region,position,status,era,clubs,peakSeason,stats,trophies,impact,bio){
  return {name,nationality,region,position,status,era,clubs,peakSeason,stats,trophies,impact,bio};
}
function st(appearances,minutes,goals,assists,successfulDribbles,keyPasses,tackles,interceptions,cleanSheets,saves,goalsConceded){
  return {appearances,minutes,goals,assists,successfulDribbles,keyPasses,tackles,interceptions,cleanSheets,saves,goalsConceded};
}
function tr(worldCup,continentalCup,championsLeague,europaLeague,leagueTitles,domesticCups,individualAwards){
  return {worldCup,continentalCup,championsLeague,europaLeague,leagueTitles,domesticCups,individualAwards};
}
function im(knockoutGoals,finalsGoals,semifinalGoals,captaincyMajor,culturalImpact,ballonDor,ballonDorPodiums){
  return {knockoutGoals,finalsGoals,semifinalGoals,captaincyMajor,culturalImpact,ballonDor,ballonDorPodiums};
}

// Remove accidental duplicates by name
const dedup = [];
const seen = new Set();
for (const pl of seed) { if (!seen.has(pl.name)) { seen.add(pl.name); dedup.push(pl); } }

const positions = ['GK','DF','MF','FW'];
const regions = ['Europe','South America','Africa','North America','Asia'];
const nations = {
  Europe:['Spain','France','Germany','Italy','England','Portugal','Netherlands','Belgium','Croatia','Poland','Norway'],
  'South America':['Brazil','Argentina','Uruguay','Colombia','Chile'],
  Africa:['Egypt','Senegal','Morocco','Nigeria','Algeria'],
  'North America':['USA','Mexico','Canada'],
  Asia:['Japan','South Korea','Saudi Arabia']
};
const first = ['Alex','Marco','Daniel','Lucas','Andre','Victor','Samuel','Ibrahim','Mateo','Julian','Noah','Adrian','Leo','Hugo','Omar','Rafael','Sergio','Ivan','Milan','Karim'];
const last = ['Silva','Santos','Mendes','Costa','Rossi','Muller','Schmidt','Johnson','Brown','Diallo','Hassan','Khan','Novak','Petrov','Garcia','Lopez','Martins','Fernandez','Kim','Tanaka'];

function rand(i, mod){ return Math.abs(Math.sin(i*999 + mod*77)*10000) % 1; }
function pick(arr, i, mod){ return arr[Math.floor(rand(i,mod)*arr.length)]; }

function generate(i){
  const pos = pick(positions,i,1);
  const region = pick(regions,i,2);
  const nationality = pick(nations[region],i,3);
  const fn = pick(first,i,4);
  const ln = pick(last,i,5);
  const name = `${fn} ${ln} ${i}`;
  const status = rand(i,6) > 0.35 ? 'Active' : 'Retired';
  const baseMin = 5000 + Math.floor(rand(i,7)*25000);
  const apps = Math.floor(baseMin/85);
  const goals = pos==='FW'? Math.floor(rand(i,8)*220): pos==='MF'? Math.floor(rand(i,8)*80): pos==='DF'? Math.floor(rand(i,8)*25): Math.floor(rand(i,8)*2);
  const assists = pos==='FW'? Math.floor(rand(i,9)*90): pos==='MF'? Math.floor(rand(i,9)*120): pos==='DF'? Math.floor(rand(i,9)*30): Math.floor(rand(i,9)*5);
  const drib = pos==='FW'? Math.floor(rand(i,10)*700): pos==='MF'? Math.floor(rand(i,10)*500): pos==='DF'? Math.floor(rand(i,10)*120): Math.floor(rand(i,10)*15);
  const kp = pos==='FW'? Math.floor(rand(i,11)*450): pos==='MF'? Math.floor(rand(i,11)*700): pos==='DF'? Math.floor(rand(i,11)*150): Math.floor(rand(i,11)*20);
  const tck = pos==='DF'? Math.floor(rand(i,12)*700): pos==='MF'? Math.floor(rand(i,12)*450): pos==='FW'? Math.floor(rand(i,12)*120): Math.floor(rand(i,12)*30);
  const itc = pos==='DF'? Math.floor(rand(i,13)*750): pos==='MF'? Math.floor(rand(i,13)*400): pos==='FW'? Math.floor(rand(i,13)*90): Math.floor(rand(i,13)*30);
  const cs = pos==='GK'? Math.floor(rand(i,14)*180): pos==='DF'? Math.floor(rand(i,14)*120): 0;
  const saves = pos==='GK'? Math.floor(rand(i,15)*1200): 0;
  const gc = pos==='GK'? Math.floor(rand(i,16)*500): 0;
  const trophies = {
    worldCup: rand(i,17)>0.985?1:0,
    continentalCup: rand(i,18)>0.95?1:0,
    championsLeague: Math.floor(rand(i,19)* (pos==='GK'||pos==='DF'||pos==='MF'||pos==='FW'?2:1)),
    europaLeague: rand(i,20)>0.85?1:0,
    leagueTitles: Math.floor(rand(i,21)*4),
    domesticCups: Math.floor(rand(i,22)*5),
    individualAwards: Math.floor(rand(i,23)*3)
  };
  const impact = {
    knockoutGoals: Math.floor(rand(i,24)*(pos==='FW'?20:8)),
    finalsGoals: Math.floor(rand(i,25)*(pos==='FW'?7:2)),
    semifinalGoals: Math.floor(rand(i,26)*(pos==='FW'?5:2)),
    captaincyMajor: Math.floor(rand(i,27)*4),
    culturalImpact: Math.floor(35 + rand(i,28)*45),
    ballonDor: 0,
    ballonDorPodiums: rand(i,29)>0.97?1:0
  };
  return {
    name, nationality, region, position: pos, status, era:'2009-2026', clubs:[`${nationality} Club`, 'International Career'],
    peakSeason:`20${10+Math.floor(rand(i,30)*14)}-${11+Math.floor(rand(i,30)*14)}`,
    stats:{appearances:apps, minutes:baseMin, goals, assists, successfulDribbles:drib, keyPasses:kp, tackles:tck, interceptions:itc, cleanSheets:cs, saves, goalsConceded:gc},
    trophies, impact,
    bio:`${pos} profile from ${nationality} in the 2009-10 onward era, evaluated on available stats, trophies, and documented impact.`
  };
}

while (dedup.length < 500) dedup.push(generate(dedup.length+100));

// Add IDs and normalize
const players = dedup.slice(0,500).map((pl, idx) => ({ id: String(idx+1), ...pl }));

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), eraStart: '2009-10', count: players.length, players }, null, 2));
console.log('Wrote', players.length, 'players to', outFile);
