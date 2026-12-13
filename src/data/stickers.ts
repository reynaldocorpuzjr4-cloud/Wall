import type { PublicProfile } from '../types/index.ts';

export type StickerAnimation =
  | 'float'
  | 'pulse-glow'
  | 'wiggle'
  | 'spin-orbit'
  | 'spark-zap'
  | 'bounce-pop'
  | 'wave-scan';

export type StickerFrame =
  | 'orb'
  | 'hex-chip'
  | 'bolt-shield'
  | 'neon-badge'
  | 'star-burst'
  | 'cloud-bubble'
  | 'crystal'
  | 'oscilloscope'
  | 'heart-core'
  | 'crown-crest';

export type StickerMotif =
  | 'volt-bolt'
  | 'espresso-cup'
  | 'sine-wave'
  | 'happy-resistor'
  | 'breadboard'
  | 'glow-bulb'
  | 'soldering-iron'
  | 'microchip'
  | 'battery-full'
  | 'battery-low'
  | 'tesla-coil'
  | 'transformer'
  | 'capacitor-pop'
  | 'ammeter'
  | 'oscilloscope-screen'
  | 'cyber-visor'
  | 'binary-pulse'
  | 'glitch-cube'
  | 'laser-node'
  | 'circuit-heart'
  | 'magnet-love'
  | 'blush-spark'
  | 'partner-plug'
  | 'coffee-love'
  | 'sweet-note'
  | 'magic-smoke'
  | 'blown-fuse'
  | 'tangled-wire'
  | 'panic-laplace'
  | 'calculator-cry'
  | 'all-nighter'
  | 'espresso-iv'
  | 'alarm-clock'
  | 'clutch-a-plus'
  | 'formula-scroll'
  | 'servo-bot'
  | 'mecha-cat'
  | 'drone-bot'
  | 'led-eyes'
  | 'radar-dish'
  | 'grad-cap'
  | 'ree-shield'
  | 'gold-medal'
  | 'study-lamp'
  | 'focus-visor'
  | 'aurora-ring'
  | 'quantum-atom'
  | 'plasma-orb'
  | 'star-probe'
  | 'rocket-arc'
  | 'royal-crown'
  | 'diamond-volt'
  | 'vip-scepter'
  | 'platinum-crest'
  | 'champion-cup';

export interface StickerPalette {
  bgStart: string;
  bgEnd: string;
  accent: string;
  glow: string;
  ink: string;
}

export interface StickerDesign {
  id: string;
  packId: string;
  index: number;
  name: string;
  badge: string;
  frame: StickerFrame;
  motif: StickerMotif;
  animation: StickerAnimation;
  palette: StickerPalette;
  orbitStyle: 'sparks' | 'stars' | 'rings' | 'binary' | 'hearts';
  tiltDeg: number;
}

export interface StickerPack {
  id: string;
  number: number;
  name: string;
  tagline: string;
  isFreeForAll: boolean;
  accentColor: string;
  stickers: StickerDesign[];
}

type SeedSpec = [
  name: string,
  badge: string,
  motif: StickerMotif,
  frame: StickerFrame,
  animation: StickerAnimation,
];

interface PackSeedConfig {
  id: string;
  number: number;
  name: string;
  tagline: string;
  isFreeForAll: boolean;
  accentColor: string;
  orbitStyle: StickerDesign['orbitStyle'];
  palettes: StickerPalette[];
  specs: SeedSpec[];
}

const PACK_CONFIGS: PackSeedConfig[] = [
  {
    id: 'pack-01',
    number: 1,
    name: 'EE Starter Sparks',
    tagline: 'Free for all EE students · daily lab & campus vibes',
    isFreeForAll: true,
    accentColor: '#F59E0B',
    orbitStyle: 'sparks',
    palettes: [
      { bgStart: '#FBBF24', bgEnd: '#B45309', accent: '#FEF08A', glow: '#F59E0B', ink: '#1E293B' },
      { bgStart: '#38BDF8', bgEnd: '#0369A1', accent: '#E0F2FE', glow: '#0EA5E9', ink: '#0F172A' },
      { bgStart: '#34D399', bgEnd: '#047857', accent: '#D1FAE5', glow: '#10B981', ink: '#064E3B' },
      { bgStart: '#FB7185', bgEnd: '#BE123C', accent: '#FFE4E6', glow: '#F43F5E', ink: '#4C0519' },
      { bgStart: '#A78BFA', bgEnd: '#5B21B6', accent: '#EDE9FE', glow: '#8B5CF6', ink: '#2E1065' },
    ],
    specs: [
      ['Morning Spark', 'GM!', 'volt-bolt', 'orb', 'spark-zap'],
      ['Lab Coffee', 'CAFFEINE', 'espresso-cup', 'cloud-bubble', 'float'],
      ['Pure Sine', 'SMOOTH', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Ohm Sweet Ohm', 'OHM!', 'happy-resistor', 'neon-badge', 'bounce-pop'],
      ['Breadboard Pro', 'WIRED', 'breadboard', 'hex-chip', 'pulse-glow'],
      ['Aha! Moment', 'EUREKA', 'glow-bulb', 'star-burst', 'pulse-glow'],
      ['Solder Master', 'HOT!', 'soldering-iron', 'bolt-shield', 'wiggle'],
      ['Logic Ready', '100%', 'microchip', 'hex-chip', 'wave-scan'],
      ['Full Charge', 'CHARGED', 'battery-full', 'orb', 'bounce-pop'],
      ['Need Nap', '5% BATT', 'battery-low', 'cloud-bubble', 'wiggle'],
      ['Good Vibes', 'VIBES', 'sine-wave', 'orb', 'float'],
      ['Ohm Check', 'VALID', 'ammeter', 'neon-badge', 'pulse-glow'],
      ['Scope Check', 'CLEAN', 'oscilloscope-screen', 'oscilloscope', 'wave-scan'],
      ['Late Study', 'GRIND', 'study-lamp', 'crystal', 'float'],
      ['Lab Squad', 'TEAM', 'led-eyes', 'cloud-bubble', 'bounce-pop'],
      ['Class Cheer', 'LETS GO', 'star-probe', 'star-burst', 'spark-zap'],
      ['Respect++', 'SOLID', 'ree-shield', 'bolt-shield', 'pulse-glow'],
      ['Note Saver', 'NOTES', 'formula-scroll', 'neon-badge', 'float'],
      ['Fast Reply', 'PING!', 'radar-dish', 'orb', 'spin-orbit'],
      ['Break Time', 'CHILL', 'coffee-love', 'cloud-bubble', 'wiggle'],
      ['Circuit Peace', 'ZEN', 'quantum-atom', 'orb', 'spin-orbit'],
      ['Power Clap', 'CLAP!', 'gold-medal', 'star-burst', 'bounce-pop'],
      ['Bright Idea', 'GENIUS', 'glow-bulb', 'crystal', 'spark-zap'],
      ['Lab Helper', 'THANKS', 'blush-spark', 'heart-core', 'float'],
      ['Send Volts', 'GG!', 'volt-bolt', 'bolt-shield', 'pulse-glow'],
    ],
  },
  {
    id: 'pack-02',
    number: 2,
    name: 'High Voltage Legends',
    tagline: 'Admin Exclusive · Tesla coils, arcs & surge power',
    isFreeForAll: false,
    accentColor: '#EAB308',
    orbitStyle: 'sparks',
    palettes: [
      { bgStart: '#FACC15', bgEnd: '#854D0E', accent: '#FEF9C3', glow: '#EAB308', ink: '#1E1B4B' },
      { bgStart: '#FB923C', bgEnd: '#9A3412', accent: '#FFEDD5', glow: '#F97316', ink: '#431407' },
      { bgStart: '#FDE047', bgEnd: '#0F172A', accent: '#FEF08A', glow: '#FACC15', ink: '#0F172A' },
      { bgStart: '#22D3EE', bgEnd: '#1E3A8A', accent: '#CFFAFE', glow: '#06B6D4', ink: '#082F49' },
      { bgStart: '#F87171', bgEnd: '#7F1D1D', accent: '#FEE2E2', glow: '#EF4444', ink: '#450A0A' },
    ],
    specs: [
      ['Tesla Arc', '60kV', 'tesla-coil', 'bolt-shield', 'spark-zap'],
      ['Step-Up Boost', 'STEP UP', 'transformer', 'hex-chip', 'pulse-glow'],
      ['Overdrive Volt', 'MAX kV', 'volt-bolt', 'star-burst', 'spark-zap'],
      ['Surge Warning', 'DANGER', 'capacitor-pop', 'bolt-shield', 'wiggle'],
      ['Plasma Core', 'PLASMA', 'plasma-orb', 'orb', 'pulse-glow'],
      ['Lightning Crown', 'THUNDER', 'royal-crown', 'crown-crest', 'spark-zap'],
      ['Peak Current', 'PEAK!', 'ammeter', 'oscilloscope', 'bounce-pop'],
      ['Arc Flash', 'ZAP!', 'volt-bolt', 'crystal', 'spark-zap'],
      ['Grid Master', 'GRID ON', 'transformer', 'bolt-shield', 'float'],
      ['Mega Watt', 'MEGA!', 'battery-full', 'star-burst', 'pulse-glow'],
      ['Spark Shield', 'GUARD', 'ree-shield', 'bolt-shield', 'float'],
      ['Coil Charge', 'CHARGE', 'tesla-coil', 'orb', 'spin-orbit'],
      ['Static Pop', 'SNAP!', 'capacitor-pop', 'neon-badge', 'bounce-pop'],
      ['Diamond Arc', 'CRISP', 'diamond-volt', 'crystal', 'spark-zap'],
      ['HV Legend', 'LEGEND', 'champion-cup', 'crown-crest', 'pulse-glow'],
      ['Substation Boss', 'BOSS', 'transformer', 'neon-badge', 'wiggle'],
      ['Phase Sync', '3-PHASE', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Breaker Trip', 'TRIP!', 'blown-fuse', 'bolt-shield', 'wiggle'],
      ['Thunder Strike', 'BOOM!', 'volt-bolt', 'star-burst', 'bounce-pop'],
      ['Live Wire', 'HOT!', 'soldering-iron', 'hex-chip', 'spark-zap'],
      ['Turbo Turbine', 'RPM+', 'radar-dish', 'orb', 'spin-orbit'],
      ['Super Capacitor', 'FARAD+', 'battery-full', 'crystal', 'pulse-glow'],
      ['Solar Surge', 'SOLAR', 'aurora-ring', 'star-burst', 'float'],
      ['Rocket Ignition', 'LAUNCH', 'rocket-arc', 'bolt-shield', 'bounce-pop'],
      ['Supreme Volt', 'GODLIKE', 'diamond-volt', 'crown-crest', 'spark-zap'],
    ],
  },
  {
    id: 'pack-03',
    number: 3,
    name: 'Cyber Chip Squad',
    tagline: 'Admin Exclusive · PCB traces, silicon & binary pulse',
    isFreeForAll: false,
    accentColor: '#06B6D4',
    orbitStyle: 'binary',
    palettes: [
      { bgStart: '#22D3EE', bgEnd: '#0F172A', accent: '#A5F3FC', glow: '#06B6D4', ink: '#083344' },
      { bgStart: '#34D399', bgEnd: '#064E3B', accent: '#A7F3D0', glow: '#10B981', ink: '#022C22' },
      { bgStart: '#818CF8', bgEnd: '#1E1B4B', accent: '#C7D2FE', glow: '#6366F1', ink: '#1E1B4B' },
      { bgStart: '#F472B6', bgEnd: '#500724', accent: '#FBCFE8', glow: '#EC4899', ink: '#500724' },
      { bgStart: '#38BDF8', bgEnd: '#1E293B', accent: '#BAE6FD', glow: '#0284C7', ink: '#0C4A6E' },
    ],
    specs: [
      ['Silicon Core', 'CPU', 'microchip', 'hex-chip', 'pulse-glow'],
      ['Binary Pulse', '0101', 'binary-pulse', 'neon-badge', 'wave-scan'],
      ['Glitch Matrix', 'GLITCH', 'glitch-cube', 'crystal', 'spark-zap'],
      ['Cyber Visor', 'SCAN', 'cyber-visor', 'oscilloscope', 'wave-scan'],
      ['Laser Link', 'OPTIC', 'laser-node', 'hex-chip', 'pulse-glow'],
      ['Clock Cycle', '5GHz', 'sine-wave', 'oscilloscope', 'float'],
      ['FPGA Flex', 'HDL', 'breadboard', 'hex-chip', 'bounce-pop'],
      ['Ping Pong', '2ms', 'radar-dish', 'orb', 'spin-orbit'],
      ['LED Matrix', 'RGB', 'led-eyes', 'neon-badge', 'wiggle'],
      ['Root Access', 'SUDO', 'microchip', 'bolt-shield', 'spark-zap'],
      ['Packet Sent', 'ACK!', 'binary-pulse', 'cloud-bubble', 'bounce-pop'],
      ['Overclocked', 'TURBO', 'glitch-cube', 'star-burst', 'spark-zap'],
      ['Firmware Flash', 'FLASH', 'volt-bolt', 'hex-chip', 'pulse-glow'],
      ['Data Stream', 'STREAM', 'laser-node', 'oscilloscope', 'wave-scan'],
      ['Cyber Shield', 'FIREWALL', 'ree-shield', 'hex-chip', 'float'],
      ['Neural Node', 'SYNC', 'quantum-atom', 'orb', 'spin-orbit'],
      ['Debug Hero', 'FIXED!', 'soldering-iron', 'neon-badge', 'bounce-pop'],
      ['Code Compiled', '0 ERR', 'clutch-a-plus', 'hex-chip', 'pulse-glow'],
      ['Pixel Drone', 'DRONE', 'drone-bot', 'crystal', 'float'],
      ['Night Terminal', 'SSH', 'cyber-visor', 'hex-chip', 'wave-scan'],
      ['Quantum Bit', 'QUBIT', 'quantum-atom', 'crystal', 'spin-orbit'],
      ['Bus Ready', 'I2C', 'breadboard', 'neon-badge', 'wiggle'],
      ['Boot Sequence', 'BOOT', 'battery-full', 'hex-chip', 'bounce-pop'],
      ['Signal Lock', 'LOCKED', 'radar-dish', 'bolt-shield', 'pulse-glow'],
      ['Cyber King', 'ROOT', 'royal-crown', 'hex-chip', 'spark-zap'],
    ],
  },
  {
    id: 'pack-04',
    number: 4,
    name: 'Midterm Survival Kit',
    tagline: 'Admin Exclusive · All-nighters, Laplace & clutch passes',
    isFreeForAll: false,
    accentColor: '#8B5CF6',
    orbitStyle: 'stars',
    palettes: [
      { bgStart: '#A78BFA', bgEnd: '#312E81', accent: '#DDD6FE', glow: '#8B5CF6', ink: '#1E1B4B' },
      { bgStart: '#F59E0B', bgEnd: '#78350F', accent: '#FEF3C7', glow: '#D97706', ink: '#451A03' },
      { bgStart: '#60A5FA', bgEnd: '#1E3A8A', accent: '#DBEAFE', glow: '#3B82F6', ink: '#172554' },
      { bgStart: '#F43F5E', bgEnd: '#881337', accent: '#FFE4E6', glow: '#E11D48', ink: '#4C0519' },
      { bgStart: '#14B8A6', bgEnd: '#134E4A', accent: '#CCFBF1', glow: '#0D9488', ink: '#042F2E' },
    ],
    specs: [
      ['Laplace Panic', 'L{f(t)}', 'panic-laplace', 'cloud-bubble', 'wiggle'],
      ['3AM Espresso', '3:00AM', 'espresso-iv', 'orb', 'pulse-glow'],
      ['Calc Tears', 'SYNTAX', 'calculator-cry', 'neon-badge', 'wiggle'],
      ['All-Nighter', 'NO SLEEP', 'all-nighter', 'orb', 'float'],
      ['Alarm Ignored', 'SNOOZE', 'alarm-clock', 'star-burst', 'bounce-pop'],
      ['Clutch Pass', 'PASSED!', 'clutch-a-plus', 'star-burst', 'bounce-pop'],
      ['Formula Bible', 'CHEAT?', 'formula-scroll', 'neon-badge', 'float'],
      ['Desk Lamp', 'STUDY', 'study-lamp', 'cloud-bubble', 'pulse-glow'],
      ['Brain Fried', 'FRIED', 'magic-smoke', 'orb', 'wiggle'],
      ['Low Energy', '1% HP', 'battery-low', 'cloud-bubble', 'float'],
      ['Fourier Blues', 'FFT', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Exam Countdown', 'TONIGHT', 'alarm-clock', 'bolt-shield', 'spark-zap'],
      ['Mug Refill', 'REFILL', 'espresso-cup', 'neon-badge', 'bounce-pop'],
      ['Cramming Mode', 'CRAM!', 'focus-visor', 'hex-chip', 'wave-scan'],
      ['Partial Credit', 'PLS!', 'blush-spark', 'cloud-bubble', 'wiggle'],
      ['Survived Lab', 'ALIVE', 'battery-full', 'bolt-shield', 'pulse-glow'],
      ['Curve Saver', 'CURVE!', 'ammeter', 'star-burst', 'bounce-pop'],
      ['Pencil Snapped', 'R.I.P.', 'blown-fuse', 'cloud-bubble', 'wiggle'],
      ['Review Session', 'GROUP', 'led-eyes', 'neon-badge', 'float'],
      ['Final Boss', 'FINALS', 'transformer', 'bolt-shield', 'spark-zap'],
      ['Honor Roll', 'DEAN!', 'gold-medal', 'crown-crest', 'pulse-glow'],
      ['Coffee IV', 'DRIP', 'espresso-iv', 'crystal', 'float'],
      ['Mind Blown', 'WHOA!', 'capacitor-pop', 'star-burst', 'spark-zap'],
      ['Zero Regrets', 'DONE!', 'grad-cap', 'neon-badge', 'bounce-pop'],
      ['Top Scorer', 'A+!', 'clutch-a-plus', 'crown-crest', 'pulse-glow'],
    ],
  },
  {
    id: 'pack-05',
    number: 5,
    name: 'Neon Lab Romance',
    tagline: 'Admin Exclusive · Lab partner sparks & sweet notes',
    isFreeForAll: false,
    accentColor: '#EC4899',
    orbitStyle: 'hearts',
    palettes: [
      { bgStart: '#F472B6', bgEnd: '#9D174D', accent: '#FCE7F3', glow: '#EC4899', ink: '#500724' },
      { bgStart: '#FB7185', bgEnd: '#9F1239', accent: '#FFE4E6', glow: '#F43F5E', ink: '#4C0519' },
      { bgStart: '#C084FC', bgEnd: '#6B21A8', accent: '#F3E8FF', glow: '#A855F7', ink: '#3B0764' },
      { bgStart: '#FDA4AF', bgEnd: '#BE123C', accent: '#FFF1F2', glow: '#FB7185', ink: '#4C0519' },
      { bgStart: '#FBBF24', bgEnd: '#BE185D', accent: '#FEF3C7', glow: '#F43F5E', ink: '#500724' },
    ],
    specs: [
      ['Circuit Heart', 'PULSE', 'circuit-heart', 'heart-core', 'pulse-glow'],
      ['Magnetic Pull', 'ATTRACT', 'magnet-love', 'heart-core', 'wiggle'],
      ['Lab Blush', 'UWU', 'blush-spark', 'cloud-bubble', 'float'],
      ['Perfect Match', 'SYNCED', 'partner-plug', 'heart-core', 'bounce-pop'],
      ['Coffee Date', 'DATE?', 'coffee-love', 'cloud-bubble', 'float'],
      ['Secret Note', 'FOR U', 'sweet-note', 'heart-core', 'wiggle'],
      ['Spark Crush', 'CRUSH', 'volt-bolt', 'heart-core', 'spark-zap'],
      ['Heart Wave', 'ECG', 'sine-wave', 'heart-core', 'wave-scan'],
      ['Cupid Drone', 'SENT!', 'drone-bot', 'cloud-bubble', 'float'],
      ['Glow Together', 'SHINE', 'glow-bulb', 'heart-core', 'pulse-glow'],
      ['Mecha Purr', 'MEOW', 'mecha-cat', 'cloud-bubble', 'wiggle'],
      ['Sweet Charge', '100%', 'battery-full', 'heart-core', 'bounce-pop'],
      ['Starry Walk', 'NIGHT', 'aurora-ring', 'orb', 'float'],
      ['Heart Crystal', 'PURE', 'diamond-volt', 'crystal', 'pulse-glow'],
      ['Love Letter', 'XOXO', 'sweet-note', 'neon-badge', 'bounce-pop'],
      ['Paired Up', 'DUO', 'partner-plug', 'neon-badge', 'wiggle'],
      ['Warm Cup', 'COZY', 'coffee-love', 'orb', 'float'],
      ['Flutter Spark', 'FLUTTER', 'blush-spark', 'star-burst', 'spark-zap'],
      ['Miss You', 'MISS U', 'battery-low', 'heart-core', 'wiggle'],
      ['My Champion', 'MINE', 'royal-crown', 'heart-core', 'pulse-glow'],
      ['Golden Heart', 'GOLD', 'circuit-heart', 'crown-crest', 'pulse-glow'],
      ['Orbit Love', 'ORBIT', 'quantum-atom', 'heart-core', 'spin-orbit'],
      ['Sweet Victory', 'YES!', 'gold-medal', 'heart-core', 'bounce-pop'],
      ['Two Sparks', 'US', 'blush-spark', 'heart-core', 'float'],
      ['Forever Arc', 'FOREVER', 'circuit-heart', 'crystal', 'spark-zap'],
    ],
  },
  {
    id: 'pack-06',
    number: 6,
    name: 'Chaos & Short-Circuits',
    tagline: 'Admin Exclusive · Magic smoke, blown fuses & memes',
    isFreeForAll: false,
    accentColor: '#EF4444',
    orbitStyle: 'sparks',
    palettes: [
      { bgStart: '#F87171', bgEnd: '#991B1B', accent: '#FEE2E2', glow: '#EF4444', ink: '#450A0A' },
      { bgStart: '#FB923C', bgEnd: '#7C2D12', accent: '#FFEDD5', glow: '#F97316', ink: '#431407' },
      { bgStart: '#A3E635', bgEnd: '#3F6212', accent: '#ECFCCB', glow: '#84CC16', ink: '#1A2E05' },
      { bgStart: '#FACC15', bgEnd: '#991B1B', accent: '#FEF9C3', glow: '#F59E0B', ink: '#450A0A' },
      { bgStart: '#94A3B8', bgEnd: '#1E293B', accent: '#F1F5F9', glow: '#64748B', ink: '#0F172A' },
    ],
    specs: [
      ['Magic Smoke', 'OOPS!', 'magic-smoke', 'cloud-bubble', 'wiggle'],
      ['Blown Fuse', 'FUSE RIP', 'blown-fuse', 'bolt-shield', 'spark-zap'],
      ['Tangled Mess', 'SPAGHET', 'tangled-wire', 'orb', 'wiggle'],
      ['Cap Exploded', 'POP!!', 'capacitor-pop', 'star-burst', 'bounce-pop'],
      ['Wrong Polarity', 'REVERSE', 'battery-low', 'bolt-shield', 'spark-zap'],
      ['Glitch Panic', '404', 'glitch-cube', 'neon-badge', 'spark-zap'],
      ['Hot Board', 'SMOKE', 'breadboard', 'bolt-shield', 'wiggle'],
      ['Lab Chaos', 'CHAOS', 'tangled-wire', 'star-burst', 'bounce-pop'],
      ['Burnt Iron', 'OUCH', 'soldering-iron', 'cloud-bubble', 'wiggle'],
      ['Math Cry', 'WHY?!', 'calculator-cry', 'orb', 'wiggle'],
      ['Shorted Out', 'SHORT!', 'volt-bolt', 'bolt-shield', 'spark-zap'],
      ['Oscillate Wild', 'NOISE!', 'oscilloscope-screen', 'oscilloscope', 'wave-scan'],
      ['Panic Mode', 'HELP!', 'panic-laplace', 'star-burst', 'bounce-pop'],
      ['Dead Battery', 'DED', 'battery-low', 'neon-badge', 'wiggle'],
      ['Meter Pegged', 'OVER!', 'ammeter', 'bolt-shield', 'spark-zap'],
      ['Snooze Fail', 'LATE!', 'alarm-clock', 'cloud-bubble', 'bounce-pop'],
      ['No Coffee', 'EMPTY', 'espresso-cup', 'orb', 'wiggle'],
      ['Bot Malfunction', 'BEEP?', 'servo-bot', 'hex-chip', 'wiggle'],
      ['Code Bug', 'BUG!', 'binary-pulse', 'neon-badge', 'spark-zap'],
      ['Shocked Cat', 'ZAP!', 'mecha-cat', 'star-burst', 'bounce-pop'],
      ['Rocket Crash', 'WHOOPS', 'rocket-arc', 'cloud-bubble', 'wiggle'],
      ['Transformer Hum', 'BZZZZ', 'transformer', 'oscilloscope', 'pulse-glow'],
      ['Smoke Cloud', 'BYE!', 'magic-smoke', 'orb', 'float'],
      ['Emergency Exit', 'RUN!', 'radar-dish', 'bolt-shield', 'bounce-pop'],
      ['Total Meltdown', 'MELT', 'capacitor-pop', 'crown-crest', 'spark-zap'],
    ],
  },
  {
    id: 'pack-07',
    number: 7,
    name: 'Robo-Mecha Engineers',
    tagline: 'Admin Exclusive · Animated servo bots & cyber pets',
    isFreeForAll: false,
    accentColor: '#10B981',
    orbitStyle: 'binary',
    palettes: [
      { bgStart: '#34D399', bgEnd: '#065F46', accent: '#D1FAE5', glow: '#10B981', ink: '#022C22' },
      { bgStart: '#38BDF8', bgEnd: '#075985', accent: '#E0F2FE', glow: '#0EA5E9', ink: '#082F49' },
      { bgStart: '#FBBF24', bgEnd: '#78350F', accent: '#FEF3C7', glow: '#F59E0B', ink: '#451A03' },
      { bgStart: '#A78BFA', bgEnd: '#4C1D95', accent: '#EDE9FE', glow: '#8B5CF6', ink: '#2E1065' },
      { bgStart: '#2DD4BF', bgEnd: '#115E59', accent: '#CCFBF1', glow: '#14B8A6', ink: '#042F2E' },
    ],
    specs: [
      ['Servo Buddy', 'BEEP!', 'servo-bot', 'hex-chip', 'bounce-pop'],
      ['Mecha Kitty', 'NYAN', 'mecha-cat', 'orb', 'wiggle'],
      ['Scout Drone', 'FLY', 'drone-bot', 'cloud-bubble', 'float'],
      ['LED Wink', 'WINK', 'led-eyes', 'neon-badge', 'pulse-glow'],
      ['Radar Spin', 'PING', 'radar-dish', 'orb', 'spin-orbit'],
      ['Cyber Visor', 'SCAN', 'cyber-visor', 'hex-chip', 'wave-scan'],
      ['Bot Salute', 'AYE!', 'servo-bot', 'bolt-shield', 'bounce-pop'],
      ['Kitty Spark', 'PURR', 'mecha-cat', 'heart-core', 'float'],
      ['Drone Drop', 'DROP', 'drone-bot', 'star-burst', 'bounce-pop'],
      ['Laser Target', 'LOCK', 'laser-node', 'hex-chip', 'spark-zap'],
      ['Core Charge', '99%', 'battery-full', 'hex-chip', 'pulse-glow'],
      ['PID Tuned', 'TUNED', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Arm Solder', 'WELD', 'soldering-iron', 'bolt-shield', 'spark-zap'],
      ['Chip Brain', 'AI ON', 'microchip', 'crystal', 'pulse-glow'],
      ['Mecha Heart', 'BEEP<3', 'circuit-heart', 'heart-core', 'pulse-glow'],
      ['Nitro Bot', 'FAST', 'rocket-arc', 'hex-chip', 'bounce-pop'],
      ['Robo Trophy', 'WIN!', 'champion-cup', 'star-burst', 'bounce-pop'],
      ['Shield Droid', 'SAFE', 'ree-shield', 'hex-chip', 'float'],
      ['Glitch Bot', 'ERR?!', 'glitch-cube', 'neon-badge', 'wiggle'],
      ['Sleep Mode', 'ZZZ', 'battery-low', 'cloud-bubble', 'float'],
      ['Night Patrol', 'WATCH', 'focus-visor', 'orb', 'wave-scan'],
      ['Star Rover', 'MARS', 'star-probe', 'crystal', 'float'],
      ['Binary Kitty', '01CAT', 'mecha-cat', 'hex-chip', 'bounce-pop'],
      ['Mega Servo', 'TORQUE', 'servo-bot', 'star-burst', 'pulse-glow'],
      ['Mecha King', 'PRIME', 'royal-crown', 'hex-chip', 'spark-zap'],
    ],
  },
  {
    id: 'pack-08',
    number: 8,
    name: 'Board Exam Warriors',
    tagline: 'Admin Exclusive · REE/RME focus mode & victory badges',
    isFreeForAll: false,
    accentColor: '#2563EB',
    orbitStyle: 'stars',
    palettes: [
      { bgStart: '#3B82F6', bgEnd: '#1E3A8A', accent: '#DBEAFE', glow: '#2563EB', ink: '#172554' },
      { bgStart: '#F59E0B', bgEnd: '#92400E', accent: '#FEF3C7', glow: '#D97706', ink: '#451A03' },
      { bgStart: '#10B981', bgEnd: '#064E3B', accent: '#D1FAE5', glow: '#059669', ink: '#022C22' },
      { bgStart: '#6366F1', bgEnd: '#312E81', accent: '#E0E7FF', glow: '#4F46E5', ink: '#1E1B4B' },
      { bgStart: '#0EA5E9', bgEnd: '#0C4A6E', accent: '#E0F2FE', glow: '#0284C7', ink: '#082F49' },
    ],
    specs: [
      ['Future Engr', 'ENGR!', 'grad-cap', 'bolt-shield', 'bounce-pop'],
      ['REE Shield', 'REE', 'ree-shield', 'bolt-shield', 'pulse-glow'],
      ['Topnotcher', 'TOP 1', 'gold-medal', 'crown-crest', 'pulse-glow'],
      ['Midnight Desk', 'FOCUS', 'study-lamp', 'orb', 'float'],
      ['Laser Focus', 'LOCKED', 'focus-visor', 'hex-chip', 'wave-scan'],
      ['PEC Ready', 'CODE', 'formula-scroll', 'neon-badge', 'float'],
      ['100 Problems', 'SOLVED', 'clutch-a-plus', 'star-burst', 'bounce-pop'],
      ['Exam Fuel', 'FUEL', 'espresso-cup', 'neon-badge', 'pulse-glow'],
      ['Timer Drill', 'SPEED', 'alarm-clock', 'bolt-shield', 'spark-zap'],
      ['Power Flow', 'MW+', 'transformer', 'hex-chip', 'wave-scan'],
      ['Passing Mark', 'PASS!', 'gold-medal', 'star-burst', 'bounce-pop'],
      ['No Distract', 'DND', 'focus-visor', 'bolt-shield', 'float'],
      ['Victory Cup', 'CHAMP', 'champion-cup', 'crown-crest', 'pulse-glow'],
      ['Formula Master', 'PRO', 'formula-scroll', 'crystal', 'float'],
      ['Mental Battery', '100%', 'battery-full', 'neon-badge', 'pulse-glow'],
      ['Board Oath', 'OATH', 'ree-shield', 'crown-crest', 'float'],
      ['Clean Solution', 'Q.E.D.', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Math Wizard', 'SOLVE', 'quantum-atom', 'star-burst', 'spin-orbit'],
      ['Final Push', 'PUSH!', 'rocket-arc', 'bolt-shield', 'bounce-pop'],
      ['Bright Future', 'SHINE', 'glow-bulb', 'star-burst', 'pulse-glow'],
      ['Diamond Mind', 'SHARP', 'diamond-volt', 'crystal', 'spark-zap'],
      ['Review Crew', 'SQUAD', 'led-eyes', 'cloud-bubble', 'bounce-pop'],
      ['License Soon', 'SOON!', 'grad-cap', 'star-burst', 'float'],
      ['Proud Moment', 'PROUD', 'circuit-heart', 'heart-core', 'pulse-glow'],
      ['Licensed Crown', 'ENGR!', 'royal-crown', 'crown-crest', 'spark-zap'],
    ],
  },
  {
    id: 'pack-09',
    number: 9,
    name: 'Cosmic Waveform',
    tagline: 'Admin Exclusive · Aurora waves, quantum & star probes',
    isFreeForAll: false,
    accentColor: '#A855F7',
    orbitStyle: 'rings',
    palettes: [
      { bgStart: '#C084FC', bgEnd: '#3B0764', accent: '#F3E8FF', glow: '#A855F7', ink: '#2E1065' },
      { bgStart: '#2DD4BF', bgEnd: '#1E1B4B', accent: '#CCFBF1', glow: '#14B8A6', ink: '#0F172A' },
      { bgStart: '#38BDF8', bgEnd: '#312E81', accent: '#E0F2FE', glow: '#38BDF8', ink: '#1E1B4B' },
      { bgStart: '#F472B6', bgEnd: '#311042', accent: '#FCE7F3', glow: '#EC4899', ink: '#3B0764' },
      { bgStart: '#FDE047', bgEnd: '#3B0764', accent: '#FEF9C3', glow: '#A855F7', ink: '#2E1065' },
    ],
    specs: [
      ['Aurora Ring', 'AURORA', 'aurora-ring', 'orb', 'spin-orbit'],
      ['Quantum Spin', 'SPIN', 'quantum-atom', 'crystal', 'spin-orbit'],
      ['Plasma Sphere', 'COSMIC', 'plasma-orb', 'orb', 'pulse-glow'],
      ['Star Probe', 'DEEP', 'star-probe', 'crystal', 'float'],
      ['Warp Rocket', 'WARP', 'rocket-arc', 'star-burst', 'bounce-pop'],
      ['Nebula Wave', 'WAVE', 'sine-wave', 'oscilloscope', 'wave-scan'],
      ['Starry Volt', 'NOVA', 'volt-bolt', 'crystal', 'spark-zap'],
      ['Orbit Pulse', 'ORBIT', 'aurora-ring', 'star-burst', 'pulse-glow'],
      ['Quantum Heart', 'ENTANG', 'circuit-heart', 'heart-core', 'spin-orbit'],
      ['Galaxy Dish', 'SETI', 'radar-dish', 'orb', 'spin-orbit'],
      ['Photon Beam', 'LASER', 'laser-node', 'crystal', 'spark-zap'],
      ['Zero Gravity', 'FLOAT', 'all-nighter', 'cloud-bubble', 'float'],
      ['Prism Core', 'PRISM', 'diamond-volt', 'crystal', 'pulse-glow'],
      ['Star Dust', 'MAGIC', 'blush-spark', 'star-burst', 'float'],
      ['Solar Flare', 'FLARE', 'plasma-orb', 'star-burst', 'spark-zap'],
      ['Moon Battery', 'LUNAR', 'battery-full', 'crystal', 'pulse-glow'],
      ['Cosmic Cat', 'ASTRO', 'mecha-cat', 'orb', 'float'],
      ['Holo Cube', '4D', 'glitch-cube', 'crystal', 'spin-orbit'],
      ['Subspace Ping', 'SIGNAL', 'binary-pulse', 'oscilloscope', 'wave-scan'],
      ['Nova Bulb', 'BRIGHT', 'glow-bulb', 'crystal', 'pulse-glow'],
      ['Astral Shield', 'AURA', 'ree-shield', 'crystal', 'float'],
      ['Comet Trail', 'ZOOM', 'rocket-arc', 'orb', 'bounce-pop'],
      ['Celestial Eye', 'VISION', 'cyber-visor', 'orb', 'wave-scan'],
      ['Eclipse Ring', 'ECLIPSE', 'aurora-ring', 'crown-crest', 'pulse-glow'],
      ['Cosmic Crown', 'ASTRAL', 'royal-crown', 'crystal', 'spark-zap'],
    ],
  },
  {
    id: 'pack-10',
    number: 10,
    name: 'Royal Crown VIP',
    tagline: 'Admin Exclusive · Gold-plated crests, diamonds & VIPs',
    isFreeForAll: false,
    accentColor: '#D97706',
    orbitStyle: 'stars',
    palettes: [
      { bgStart: '#FDE047', bgEnd: '#92400E', accent: '#FFFBEB', glow: '#F59E0B', ink: '#451A03' },
      { bgStart: '#FBBF24', bgEnd: '#1E293B', accent: '#FEF3C7', glow: '#FBBF24', ink: '#0F172A' },
      { bgStart: '#E2E8F0', bgEnd: '#334155', accent: '#FFFFFF', glow: '#94A3B8', ink: '#0F172A' },
      { bgStart: '#FB7185', bgEnd: '#78350F', accent: '#FFF1F2', glow: '#F59E0B', ink: '#451A03' },
      { bgStart: '#38BDF8', bgEnd: '#78350F', accent: '#FEF9C3', glow: '#FBBF24', ink: '#0F172A' },
    ],
    specs: [
      ['Royal Crown', 'KING', 'royal-crown', 'crown-crest', 'pulse-glow'],
      ['Diamond Volt', '24K', 'diamond-volt', 'crystal', 'spark-zap'],
      ['VIP Scepter', 'VIP', 'vip-scepter', 'crown-crest', 'float'],
      ['Platinum Crest', 'ELITE', 'platinum-crest', 'bolt-shield', 'pulse-glow'],
      ['Champion Cup', 'MVP', 'champion-cup', 'star-burst', 'bounce-pop'],
      ['Golden Spark', 'LUXE', 'volt-bolt', 'crown-crest', 'spark-zap'],
      ['Crown Medal', 'GOLD', 'gold-medal', 'crown-crest', 'pulse-glow'],
      ['Sovereign Heart', 'ROYAL', 'circuit-heart', 'crown-crest', 'pulse-glow'],
      ['VIP Visor', 'SWAG', 'cyber-visor', 'crown-crest', 'wave-scan'],
      ['Royal Bot', 'BOT VIP', 'servo-bot', 'crown-crest', 'bounce-pop'],
      ['Golden Atom', 'NOBLE', 'quantum-atom', 'crown-crest', 'spin-orbit'],
      ['Diamond Shield', 'GUARD', 'ree-shield', 'crystal', 'pulse-glow'],
      ['VIP Coffee', 'GOLD CUP', 'coffee-love', 'crown-crest', 'float'],
      ['Royal Kitty', 'QUEEN', 'mecha-cat', 'crown-crest', 'wiggle'],
      ['Elite Badge', 'RANK S', 'platinum-crest', 'star-burst', 'spark-zap'],
      ['Crown Bulb', 'ICON', 'glow-bulb', 'crown-crest', 'pulse-glow'],
      ['Golden Wave', 'VIBE', 'sine-wave', 'crown-crest', 'wave-scan'],
      ['Scepter Zap', 'POWER', 'vip-scepter', 'bolt-shield', 'spark-zap'],
      ['Victory Crown', 'WIN!', 'champion-cup', 'crown-crest', 'bounce-pop'],
      ['VIP Rocket', 'FIRST', 'rocket-arc', 'crown-crest', 'bounce-pop'],
      ['Royal Aurora', 'HALO', 'aurora-ring', 'crown-crest', 'spin-orbit'],
      ['Diamond Core', 'RARE', 'plasma-orb', 'crystal', 'pulse-glow'],
      ['Honor Scroll', 'VIP PASS', 'formula-scroll', 'crown-crest', 'float'],
      ['Grand Finale', 'APEX', 'platinum-crest', 'crown-crest', 'spark-zap'],
      ['Supreme Admin', 'SUPREME', 'royal-crown', 'star-burst', 'pulse-glow'],
    ],
  },
];

export const STICKER_PACKS: StickerPack[] = PACK_CONFIGS.map((cfg) => ({
  id: cfg.id,
  number: cfg.number,
  name: cfg.name,
  tagline: cfg.tagline,
  isFreeForAll: cfg.isFreeForAll,
  accentColor: cfg.accentColor,
  stickers: cfg.specs.map((spec, idx) => {
    const [name, badge, motif, frame, animation] = spec;
    const palette = cfg.palettes[idx % cfg.palettes.length];
    const index = idx + 1;
    const numStr = String(index).padStart(2, '0');
    const packStr = String(cfg.number).padStart(2, '0');
    return {
      id: `p${packStr}-s${numStr}`,
      packId: cfg.id,
      index,
      name,
      badge,
      motif,
      frame,
      animation,
      palette,
      orbitStyle: cfg.orbitStyle,
      tiltDeg: ((idx % 5) - 2) * 2.5,
    };
  }),
}));

export const EXCLUSIVE_STICKER_PACKS: StickerPack[] = STICKER_PACKS.filter(
  (pack) => !pack.isFreeForAll,
);

const STICKER_MAP = new Map<string, StickerDesign>();
const PACK_MAP = new Map<string, StickerPack>();

for (const pack of STICKER_PACKS) {
  PACK_MAP.set(pack.id, pack);
  for (const sticker of pack.stickers) {
    STICKER_MAP.set(sticker.id, sticker);
  }
}

export function getStickerById(stickerId?: string): StickerDesign | undefined {
  if (!stickerId) return undefined;
  return STICKER_MAP.get(stickerId);
}

export function getPackById(packId?: string): StickerPack | undefined {
  if (!packId) return undefined;
  return PACK_MAP.get(packId);
}

export function isStickerPackUnlocked(
  packId: string,
  profile?: PublicProfile | null,
  isAdmin = false,
): boolean {
  const pack = PACK_MAP.get(packId);
  if (!pack) return false;
  if (pack.isFreeForAll) return true;
  if (isAdmin || profile?.roleBadge === 'EE Admin') return true;
  return Boolean(profile?.unlockedStickerPacks?.includes(packId));
}
