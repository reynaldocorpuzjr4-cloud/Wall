import type { PublicProfile } from '../types/index.ts';

export type GifSceneType =
  | 'confetti-party'
  | 'lightning-storm'
  | 'matrix-rain'
  | 'radar-sweep'
  | 'heart-fountain'
  | 'fireworks'
  | 'disco-strobe'
  | 'warp-speed'
  | 'coffee-steam'
  | 'siren-panic'
  | 'waveform-eq'
  | 'gold-rain'
  | 'dance-bot'
  | 'glitch-tv'
  | 'mind-blown'
  | 'clap-cheer';

export interface GifDesign {
  id: string;
  packId: string;
  index: number;
  name: string;
  caption: string;
  heroSymbol: string;
  scene: GifSceneType;
  bg1: string;
  bg2: string;
  accent: string;
}

export interface GifPack {
  id: string;
  number: number;
  name: string;
  tagline: string;
  isFreeForAll: boolean;
  accentColor: string;
  gifs: GifDesign[];
}

type GifSeed = [string, string, string, GifSceneType];

interface GifPackSeed {
  id: string;
  number: number;
  name: string;
  tagline: string;
  isFreeForAll: boolean;
  accentColor: string;
  palettes: [string, string, string][];
  items: GifSeed[];
}

const GIF_PACK_SEEDS: GifPackSeed[] = [
  {
    id: 'gif-pack-01',
    number: 1,
    name: 'EE Reaction GIFs',
    tagline: 'Free for all EE students · looping daily reactions',
    isFreeForAll: true,
    accentColor: '#38BDF8',
    palettes: [
      ['#0F172A', '#1E3A8A', '#38BDF8'],
      ['#3B0764', '#86198F', '#F472B6'],
      ['#064E3B', '#047857', '#34D399'],
      ['#451A03', '#B45309', '#FBBF24'],
      ['#1E1B4B', '#4338CA', '#A5B4FC'],
    ],
    items: [
      ['Big Applause', 'CLAP CLAP!', '👏', 'clap-cheer'],
      ['Mind Blown', 'MIND BLOWN', '🤯', 'mind-blown'],
      ['Caffeine Needed', 'COFFEE PLS', '☕', 'coffee-steam'],
      ['Lets Goooo', 'LETS GOOO!', '🚀', 'confetti-party'],
      ['So True', 'FACTS!!', '💯', 'waveform-eq'],
      ['Good Morning', 'RISE & GRIND', '⚡', 'lightning-storm'],
      ['Laughing Hard', 'HAHAHA', '🤣', 'disco-strobe'],
      ['Big W', 'HUGE W!', '🏆', 'fireworks'],
      ['Loading Brain', 'LOADING...', '🧠', 'radar-sweep'],
      ['Peace Out', 'IM OUT', '✌️', 'warp-speed'],
      ['Respect', 'RESPECT+', '🫡', 'gold-rain'],
      ['Shocked', 'WAIT WHAT?!', '😱', 'glitch-tv'],
      ['Approved', 'APPROVED', '✅', 'clap-cheer'],
      ['Lab Vibes', 'IN THE LAB', '🔌', 'waveform-eq'],
      ['Sending Love', 'LOVE THIS', '🫶', 'heart-fountain'],
      ['Late Night', '3AM MODE', '🌙', 'coffee-steam'],
      ['Panic Mode', 'SEND HELP', '🚨', 'siren-panic'],
      ['Robot Dance', 'BEEP BOOP', '🤖', 'dance-bot'],
      ['Pure Genius', '200 IQ', '💡', 'mind-blown'],
      ['GG Well Played', 'GG WP', '🎮', 'confetti-party'],
      ['Staring', 'SUS...', '👀', 'radar-sweep'],
      ['Sleepy', 'NO SLEEP', '😴', 'coffee-steam'],
      ['Fire Post', 'ON FIRE', '🔥', 'fireworks'],
      ['Thank You', 'TYSM!', '🙏', 'heart-fountain'],
      ['Volt Boost', 'CHARGED UP', '🔋', 'lightning-storm'],
    ],
  },
  {
    id: 'gif-pack-02',
    number: 2,
    name: 'Tesla Storm GIFs',
    tagline: 'Admin Exclusive · high-voltage lightning & power surges',
    isFreeForAll: false,
    accentColor: '#FACC15',
    palettes: [
      ['#0F172A', '#854D0E', '#FACC15'],
      ['#172554', '#0369A1', '#22D3EE'],
      ['#450A0A', '#9A3412', '#FB923C'],
      ['#1E293B', '#334155', '#FDE047'],
      ['#2E1065', '#6D28D9', '#E879F9'],
    ],
    items: [
      ['Arc Flash', '60,000V!', '⚡', 'lightning-storm'],
      ['Coil Overload', 'OVERLOAD!', '🌩️', 'siren-panic'],
      ['Power Up', 'POWER UP!', '🔋', 'waveform-eq'],
      ['Thunder Boom', 'KABOOM!', '💥', 'mind-blown'],
      ['Grid Surge', 'SURGE!!', '⚙️', 'lightning-storm'],
      ['Static Shock', 'ZAP ZAP!', '✨', 'disco-strobe'],
      ['Peak Voltage', 'MAX PEAK', '📈', 'waveform-eq'],
      ['Storm Incoming', 'INCOMING', '🌪️', 'warp-speed'],
      ['Spark Fountain', 'SPARKS!', '🎇', 'fireworks'],
      ['Substation', 'LIVE WIRE', '🔌', 'lightning-storm'],
      ['Transformer', 'HUMMMM', '🧲', 'radar-sweep'],
      ['High Current', 'HIGH AMP', '🔥', 'fireworks'],
      ['Turbo Charge', 'TURBO!', '🏎️', 'warp-speed'],
      ['Breaker Pop', 'TRIPPED!', '⚠️', 'siren-panic'],
      ['Arc Reactor', 'CORE HOT', '💠', 'mind-blown'],
      ['Shockwave', 'SHOCKWAVE', '🌊', 'waveform-eq'],
      ['Volt Champion', 'VOLT KING', '👑', 'gold-rain'],
      ['Zap Dance', 'ELECTRIC', '🕺', 'dance-bot'],
      ['Energy Burst', 'UNLEASH!', '☄️', 'fireworks'],
      ['Neon Thunder', 'THUNDER', '⛈️', 'lightning-storm'],
      ['Step Up', 'STEP UP!', '📶', 'clap-cheer'],
      ['Laser Spark', 'BEAM ON', '🔦', 'matrix-rain'],
      ['Plasma Surge', 'PLASMA', '🟣', 'warp-speed'],
      ['Mega Watt', '1.21 GW!', '⚡', 'confetti-party'],
      ['Storm Boss', 'UNSTOPPABLE', '🦁', 'lightning-storm'],
    ],
  },
  {
    id: 'gif-pack-03',
    number: 3,
    name: 'Cyber Matrix GIFs',
    tagline: 'Admin Exclusive · digital streams, glitch & neon tech',
    isFreeForAll: false,
    accentColor: '#10B981',
    palettes: [
      ['#022C22', '#065F46', '#34D399'],
      ['#082F49', '#0F172A', '#22D3EE'],
      ['#1E1B4B', '#312E81', '#818CF8'],
      ['#0F172A', '#134E4A', '#2DD4BF'],
      ['#27272A', '#18181B', '#A3E635'],
    ],
    items: [
      ['Matrix Stream', 'ACCESS OK', '💻', 'matrix-rain'],
      ['Glitch Error', 'ERROR 404', '👾', 'glitch-tv'],
      ['Radar Lock', 'TARGETED', '📡', 'radar-sweep'],
      ['Root Granted', 'SUDO WIN', '🔓', 'matrix-rain'],
      ['Binary Flow', '010101', '🧬', 'waveform-eq'],
      ['Cyber Glitch', 'GLITCHED', '📺', 'glitch-tv'],
      ['Chip Overclock', '5.5 GHz', '🖥️', 'disco-strobe'],
      ['Ping Boost', '1ms PING', '⚡', 'warp-speed'],
      ['Firewall Up', 'BLOCKED', '🛡️', 'radar-sweep'],
      ['Code Compiled', '0 ERRORS', '🎉', 'confetti-party'],
      ['AI Awakening', 'ONLINE', '🤖', 'dance-bot'],
      ['Packet Rush', 'SENDING', '📦', 'warp-speed'],
      ['Neon Grid', 'CYBERNET', '🌐', 'matrix-rain'],
      ['Scan Complete', 'SCANNED', '🔍', 'radar-sweep'],
      ['System Hack', 'HACKED!', '🕶️', 'glitch-tv'],
      ['Laser Sync', 'SYNCED', '🔺', 'waveform-eq'],
      ['Dark Terminal', 'SHELL', '⌨️', 'matrix-rain'],
      ['Pixel Blast', '8-BIT!', '🕹️', 'fireworks'],
      ['Quantum Bit', 'SUPERPOS', '⚛️', 'mind-blown'],
      ['Server Crash', 'REBOOT', '🔄', 'siren-panic'],
      ['RGB Party', 'MAX RGB', '🌈', 'disco-strobe'],
      ['Bot Groove', 'CHIP JAM', '🎧', 'dance-bot'],
      ['Data Explosion', 'BIG DATA', '📊', 'mind-blown'],
      ['Signal Clear', '5 BARS', '📶', 'clap-cheer'],
      ['Cyber Elite', 'ELITE DEV', '💠', 'gold-rain'],
    ],
  },
  {
    id: 'gif-pack-04',
    number: 4,
    name: 'Exam Panic GIFs',
    tagline: 'Admin Exclusive · midterms, deadlines & clutch miracles',
    isFreeForAll: false,
    accentColor: '#A855F7',
    palettes: [
      ['#2E1065', '#4C1D95', '#C084FC'],
      ['#450A0A', '#7F1D1D', '#F87171'],
      ['#1E293B', '#334155', '#38BDF8'],
      ['#422006', '#713F12', '#FACC15'],
      ['#0F172A', '#312E81', '#F472B6'],
    ],
    items: [
      ['Exam Siren', 'TOMORROW?!', '⏰', 'siren-panic'],
      ['Espresso Drip', '4TH CUP', '☕', 'coffee-steam'],
      ['Brain Melt', 'BRAIN DED', '🫠', 'glitch-tv'],
      ['Clutch Pass', 'I PASSED!', '🎓', 'confetti-party'],
      ['Formula Spin', 'INTEGRATE', '📐', 'mind-blown'],
      ['Calculator Cry', 'NO RAD!', '🧮', 'siren-panic'],
      ['Cramming Hard', 'CRAM TIME', '📚', 'warp-speed'],
      ['Grade Check', 'NERVOUS', '😬', 'radar-sweep'],
      ['Zero Sleep', 'AWAKE 48H', '🦉', 'coffee-steam'],
      ['Partial Credit', 'PLS PASS', '🙏', 'heart-fountain'],
      ['Plot Twist', 'BONUS PTS', '🎁', 'fireworks'],
      ['Blank Mind', 'FORGOT ALL', '💭', 'glitch-tv'],
      ['Study Squad', 'GROUP REV', '👯', 'clap-cheer'],
      ['Quiz Time', 'POP QUIZ!', '📝', 'siren-panic'],
      ['Miracle Curve', 'CURVED!', '📈', 'confetti-party'],
      ['Pencil Drop', 'IM DONE', '✏️', 'warp-speed'],
      ['Midnight Snack', 'NOODLES', '🍜', 'coffee-steam'],
      ['Eye Twitch', 'FINALS WK', '😵', 'disco-strobe'],
      ['Cheat Sheet', '1 PAGE!', '🗒️', 'matrix-rain'],
      ['Done Submitting', 'SENT 11:59', '🏃', 'fireworks'],
      ['Survived!', 'SURVIVED', '😮‍💨', 'clap-cheer'],
      ['Honor Roll', 'DEANS LIST', '🥇', 'gold-rain'],
      ['Math Tears', 'SOBBING', '😭', 'waveform-eq'],
      ['Coffee Cheers', 'STAY UP', '🥤', 'coffee-steam'],
      ['Freedom!', 'SEM OVER!', '🏖️', 'confetti-party'],
    ],
  },
  {
    id: 'gif-pack-05',
    number: 5,
    name: 'Sweet Spark GIFs',
    tagline: 'Admin Exclusive · wholesome love, hugs & campus crushes',
    isFreeForAll: false,
    accentColor: '#EC4899',
    palettes: [
      ['#500724', '#9D174D', '#F472B6'],
      ['#4C0519', '#BE123C', '#FDA4AF'],
      ['#3B0764', '#7E22CE', '#E879F9'],
      ['#701A75', '#A21CAF', '#F0ABFC'],
      ['#831843', '#DB2777', '#FDE047'],
    ],
    items: [
      ['Heart Storm', 'SO SWEET', '💖', 'heart-fountain'],
      ['Blushing Hard', 'UWU!!', '🥰', 'heart-fountain'],
      ['Lab Crush', 'CUTIE', '💘', 'spark-zap' as unknown as GifSceneType].slice(0, 4) as GifSeed,
      ['Virtual Hug', 'BIG HUG', '🤗', 'confetti-party'],
      ['Starry Eyes', 'ADORE U', '🤩', 'fireworks'],
      ['Kiss Blown', 'MWAH!', '😘', 'heart-fountain'],
      ['Coffee Date', 'DATE TIME', '🧋', 'coffee-steam'],
      ['Sparkle Glow', 'GLOWING', '✨', 'gold-rain'],
      ['Heartbeat', 'DOKI DOKI', '💓', 'waveform-eq'],
      ['Cute Kitty', 'MEOW <3', '🐱', 'dance-bot'],
      ['Cheering You', 'GO BABY!', '📣', 'clap-cheer'],
      ['Forever Vibes', 'ALWAYS', '♾️', 'warp-speed'],
      ['Flower Drop', 'FOR YOU', '🌸', 'confetti-party'],
      ['Happy Dance', 'YAYYY!', '💃', 'disco-strobe'],
      ['Sweet Dream', 'GNIGHT', '🌟', 'coffee-steam'],
      ['Missing You', 'MISS U', '🥺', 'heart-fountain'],
      ['Proud of You', 'PROUD!!', '🥹', 'clap-cheer'],
      ['Warm Smile', 'SMILE!', '😊', 'gold-rain'],
      ['Twin Flames', 'MATCHED', '❤️‍🔥', 'fireworks'],
      ['Secret Admirer', 'SHHHH', '🤫', 'radar-sweep'],
      ['Love Letter', 'SENT <3', '💌', 'heart-fountain'],
      ['Cozy Rain', 'COZY', '☔', 'waveform-eq'],
      ['Butterflies', 'FLUTTER', '🦋', 'confetti-party'],
      ['Golden Couple', 'GOALS!', '💍', 'gold-rain'],
      ['Pure Love', '100% LUV', '💝', 'fireworks'],
    ],
  },
  {
    id: 'gif-pack-06',
    number: 6,
    name: 'Lab Fail Memes GIFs',
    tagline: 'Admin Exclusive · magic smoke, chaos & funny disasters',
    isFreeForAll: false,
    accentColor: '#EF4444',
    palettes: [
      ['#450A0A', '#991B1B', '#FCA5A5'],
      ['#431407', '#9A3412', '#FDBA74'],
      ['#18181B', '#3F3F46', '#FACC15'],
      ['#1A2E05', '#3F6212', '#BEF264'],
      ['#0F172A', '#7F1D1D', '#EF4444'],
    ],
    items: [
      ['Magic Smoke', 'OOPS SMOKE', '💨', 'siren-panic'],
      ['Dumpster Fire', 'THIS FINE', '🔥', 'fireworks'],
      ['Exploding Cap', 'POP!!', '💣', 'mind-blown'],
      ['Broken Code', 'WHY?!', '🐛', 'glitch-tv'],
      ['Clown Moment', 'CLOWNED', '🤡', 'disco-strobe'],
      ['Facepalm', 'BRUH...', '🤦', 'glitch-tv'],
      ['Alert Alarm', 'RED ALERT', '🚨', 'siren-panic'],
      ['Dead Inside', 'RIP ME', '💀', 'matrix-rain'],
      ['Wrong Wire', 'WRONG PIN', '🔌', 'lightning-storm'],
      ['Spicy Pillow', 'SWOLLEN!', '🪫', 'siren-panic'],
      ['Chaos Spin', 'AAAAAAAA', '🌀', 'warp-speed'],
      ['Table Flip', 'NOPE!!', '😤', 'mind-blown'],
      ['Side Eye', 'REALLY?', '😒', 'radar-sweep'],
      ['Burnt Finger', 'HOT!!', '🥵', 'fireworks'],
      ['Crash Bandicoot', 'WHOOPS', '💥', 'confetti-party'],
      ['Confused Math', 'WHAT?!', '❓', 'mind-blown'],
      ['Too Late', 'DEADLINE', '⌛', 'siren-panic'],
      ['Broke Student', '0 PESOS', '💸', 'gold-rain'],
      ['Scream', 'NOOOOO', '😱', 'glitch-tv'],
      ['Spicy Meme', 'SPICY!', '🌶️', 'disco-strobe'],
      ['Disconnected', 'NO WIFI', '📵', 'glitch-tv'],
      ['Trash Can', 'TRASH IT', '🗑️', 'warp-speed'],
      ['Broken Meter', 'PEGGED!', '📟', 'waveform-eq'],
      ['Shocked Pikachu', 'O.O', '⚡', 'lightning-storm'],
      ['Mission Failed', 'NEXT TIME', '📉', 'siren-panic'],
    ],
  },
  {
    id: 'gif-pack-07',
    number: 7,
    name: 'Mecha Dance GIFs',
    tagline: 'Admin Exclusive · dancing bots, LED disco & party loops',
    isFreeForAll: false,
    accentColor: '#14B8A6',
    palettes: [
      ['#042F2E', '#0F766E', '#2DD4BF'],
      ['#1E1B4B', '#4338CA', '#38BDF8'],
      ['#3B0764', '#9333EA', '#F472B6'],
      ['#0F172A', '#1E293B', '#A3E635'],
      ['#451A03', '#B45309', '#FDE047'],
    ],
    items: [
      ['Disco Bot', 'GROOVE!', '🤖', 'dance-bot'],
      ['Laser Rave', 'RAVE ON', '🕺', 'disco-strobe'],
      ['Bass Drop', 'BASS!!', '🔊', 'waveform-eq'],
      ['LED Party', 'PARTY!', '🪩', 'disco-strobe'],
      ['Cyber Cat Jam', 'VIBE CAT', '🐱', 'dance-bot'],
      ['Beat Sync', 'ON BEAT', '🎵', 'waveform-eq'],
      ['Spin Move', 'SPIN IT', '🌀', 'warp-speed'],
      ['DJ Turntable', 'MIX IT', '🎧', 'disco-strobe'],
      ['Hype Train', 'ALL ABOARD', '🚂', 'confetti-party'],
      ['Glowstick', 'GLOW!', '🪄', 'fireworks'],
      ['Mecha Clap', 'NICE!!', '🦾', 'clap-cheer'],
      ['Moonwalk', 'SMOOTH', '🌙', 'dance-bot'],
      ['Pop Lock', 'LOCKED!', '💥', 'glitch-tv'],
      ['Festival', 'FEST!', '🎪', 'confetti-party'],
      ['Synthwave', 'SYNTH!', '🌆', 'waveform-eq'],
      ['Drone Show', 'DRONES', '🛸', 'radar-sweep'],
      ['Turbo Spin', '360!!', '🌪️', 'warp-speed'],
      ['Neon Guitar', 'ROCK ON', '🎸', 'lightning-storm'],
      ['Sax Bot', 'JAZZ!', '🎷', 'gold-rain'],
      ['Jump Up', 'HYPE!!', '🦘', 'dance-bot'],
      ['Arcade Win', 'HIGH SCORE', '👾', 'fireworks'],
      ['Hands Up', 'WOOHOO', '🙌', 'clap-cheer'],
      ['Strobe Lights', 'FLASH!', '📸', 'disco-strobe'],
      ['Encore!', 'ONE MORE', '🎤', 'fireworks'],
      ['King of Dance', 'STAR!', '🌟', 'gold-rain'],
    ],
  },
  {
    id: 'gif-pack-08',
    number: 8,
    name: 'Victory Celebration GIFs',
    tagline: 'Admin Exclusive · graduation, board pass & big wins',
    isFreeForAll: false,
    accentColor: '#2563EB',
    palettes: [
      ['#172554', '#1D4ED8', '#60A5FA'],
      ['#064E3B', '#059669', '#6EE7B7'],
      ['#451A03', '#D97706', '#FEF08A'],
      ['#312E81', '#4F46E5', '#C7D2FE'],
      ['#0F172A', '#0284C7', '#38BDF8'],
    ],
    items: [
      ['Board Passer', 'ENGR NA!', '🎓', 'confetti-party'],
      ['Fireworks!', 'CELEBRATE', '🎆', 'fireworks'],
      ['Gold Trophy', 'CHAMPION', '🏆', 'gold-rain'],
      ['Standing Ovation', 'BRAVO!', '👏', 'clap-cheer'],
      ['Top 1 Flex', 'NUMBA 1', '🥇', 'gold-rain'],
      ['Pop Champagne', 'CHEERS!', '🥂', 'confetti-party'],
      ['Rocket Launch', 'TO THE TOP', '🚀', 'warp-speed'],
      ['Goal Reached', 'DONE DEAL', '🎯', 'fireworks'],
      ['Future Bright', 'BRIGHT!', '☀️', 'gold-rain'],
      ['Medal Pride', 'PROUD!', '🏅', 'clap-cheer'],
      ['Big Flex', 'CRUSHED IT', '💪', 'lightning-storm'],
      ['Confetti Storm', 'YAY!!', '🎊', 'confetti-party'],
      ['A+ Streak', 'STRAIGHT A', '💯', 'waveform-eq'],
      ['Dream Real', 'MADE IT!', '✨', 'fireworks'],
      ['Salute Engr', 'SALUTE!', '🫡', 'clap-cheer'],
      ['Crown Earned', 'EARNED', '👑', 'gold-rain'],
      ['Star Student', 'STAR!!', '⭐', 'confetti-party'],
      ['Zero Backlogs', 'CLEARED', '✅', 'clap-cheer'],
      ['Diploma Time', 'GRADUATE', '📜', 'confetti-party'],
      ['Next Chapter', 'ONWARD!', '🧭', 'warp-speed'],
      ['Team Victory', 'WE WON!', '🤝', 'fireworks'],
      ['High Five', 'HIGH 5!', '🖐️', 'clap-cheer'],
      ['Unbeatable', 'GOAT!', '🐐', 'gold-rain'],
      ['Power Clap', 'RESPECT', '👏', 'fireworks'],
      ['Hall of Fame', 'LEGEND!', '🏛️', 'gold-rain'],
    ],
  },
  {
    id: 'gif-pack-09',
    number: 9,
    name: 'Hyperspace Plasma GIFs',
    tagline: 'Admin Exclusive · cosmic warp, aurora & sci-fi loops',
    isFreeForAll: false,
    accentColor: '#8B5CF6',
    palettes: [
      ['#090D16', '#312E81', '#38BDF8'],
      ['#1E1B4B', '#6D28D9', '#F472B6'],
      ['#042F2E', '#1E1B4B', '#2DD4BF'],
      ['#2E1065', '#0F172A', '#A78BFA'],
      ['#0F172A', '#581C87', '#FDE047'],
    ],
    items: [
      ['Hyperjump', 'WARP 9', '🚀', 'warp-speed'],
      ['Quantum Pulse', 'QUANTUM', '⚛️', 'mind-blown'],
      ['Aurora Glow', 'AURORA', '🌌', 'waveform-eq'],
      ['Starfield', 'INFINITY', '🌠', 'warp-speed'],
      ['Alien Signal', 'UFO?!', '🛸', 'radar-sweep'],
      ['Black Hole', 'GRAVITY', '🕳️', 'warp-speed'],
      ['Supernova', 'NOVA!', '💥', 'fireworks'],
      ['Astro Float', 'CHILLING', '🧑‍🚀', 'dance-bot'],
      ['Meteor Rain', 'WISH!', '☄️', 'gold-rain'],
      ['Galaxy Brain', 'COSMIC IQ', '🧠', 'mind-blown'],
      ['Space Radar', 'PING...', '📡', 'radar-sweep'],
      ['Cyber Orbit', 'ORBITING', '🪐', 'warp-speed'],
      ['Plasma Burst', 'PLASMA!', '🔮', 'disco-strobe'],
      ['Solar Flare', 'FLARE', '☀️', 'fireworks'],
      ['Moon Landing', 'LANDED', '🌕', 'clap-cheer'],
      ['Deep Space', 'VOID', '✨', 'matrix-rain'],
      ['Warp Glitch', 'TEAR!', '⚡', 'glitch-tv'],
      ['Stardust Heart', 'COSMIC <3', '💜', 'heart-fountain'],
      ['Time Travel', 'BRB 2099', '⏳', 'warp-speed'],
      ['Prism Beam', 'PRISM', '💎', 'disco-strobe'],
      ['Zero G Dance', 'FLOATIN', '🕺', 'dance-bot'],
      ['Nebula Dream', 'DREAMY', '☁️', 'waveform-eq'],
      ['Photon Surge', 'LIGHTSPD', '💫', 'lightning-storm'],
      ['Comet Zoom', 'ZOOOM!', '🌠', 'warp-speed'],
      ['Cosmic King', 'GALACTIC', '👑', 'fireworks'],
    ],
  },
  {
    id: 'gif-pack-10',
    number: 10,
    name: 'VIP Flex Gold GIFs',
    tagline: 'Admin Exclusive · 24K gold rain, diamonds & VIP crowns',
    isFreeForAll: false,
    accentColor: '#F59E0B',
    palettes: [
      ['#1E1B4B', '#78350F', '#FDE047'],
      ['#0F172A', '#92400E', '#FBBF24'],
      ['#27272A', '#713F12', '#FEF08A'],
      ['#451A03', '#B45309', '#FFFFFF'],
      ['#18181B', '#451A03', '#F59E0B'],
    ],
    items: [
      ['24K Gold Rain', 'RICH VIBES', '💰', 'gold-rain'],
      ['Royal Crown', 'ROYALTY', '👑', 'gold-rain'],
      ['Diamond Shine', 'ICED OUT', '💎', 'fireworks'],
      ['VIP Access', 'VIP ONLY', '🎫', 'disco-strobe'],
      ['Golden Clap', 'CLASSY', '👏', 'clap-cheer'],
      ['Champagne Pop', 'BALLER', '🍾', 'confetti-party'],
      ['Platinum Flex', 'PLATINUM', '🪙', 'gold-rain'],
      ['Gold Star', '5 STARS', '🌟', 'fireworks'],
      ['King Energy', 'KING!!', '🦁', 'lightning-storm'],
      ['Queen Energy', 'QUEEN!!', '👸', 'heart-fountain'],
      ['Luxury Ride', 'SMOOTH', '🏎️', 'warp-speed'],
      ['Golden Heart', 'HEART 24K', '💛', 'heart-fountain'],
      ['Spotlight', 'ICONIC', '🔦', 'disco-strobe'],
      ['Executive', 'BOSS MOVE', '💼', 'gold-rain'],
      ['Golden Trophy', 'GOAT!!', '🏆', 'fireworks'],
      ['Sparkle Aura', 'AURA+', '✨', 'gold-rain'],
      ['VIP Toast', 'TO US!', '🥂', 'confetti-party'],
      ['Gold Blitz', 'BLITZ!', '⚡', 'lightning-storm'],
      ['Elite Stamp', 'CERTIFIED', '🔏', 'clap-cheer'],
      ['Diamond Mind', 'SHARP', '💠', 'mind-blown'],
      ['VIP Bot', 'LUXE BOT', '🤖', 'dance-bot'],
      ['Golden Wave', 'FLAWLESS', '🌊', 'waveform-eq'],
      ['Red Carpet', 'FAMOUS', '📸', 'disco-strobe'],
      ['Apex Legend', 'APEX!', '🦅', 'fireworks'],
      ['Supreme VIP', 'SUPREME', '👑', 'confetti-party'],
    ],
  },
];

// Normalize pack 5 item 3 (typed helper safety)
GIF_PACK_SEEDS[4].items[2] = ['Lab Crush', 'CUTIE', '💘', 'heart-fountain'];

export const GIF_PACKS: GifPack[] = GIF_PACK_SEEDS.map((seed) => ({
  id: seed.id,
  number: seed.number,
  name: seed.name,
  tagline: seed.tagline,
  isFreeForAll: seed.isFreeForAll,
  accentColor: seed.accentColor,
  gifs: seed.items.map((item, idx) => {
    const [name, caption, heroSymbol, scene] = item;
    const [bg1, bg2, accent] = seed.palettes[idx % seed.palettes.length];
    const index = idx + 1;
    const packStr = String(seed.number).padStart(2, '0');
    const numStr = String(index).padStart(2, '0');
    return {
      id: `gp${packStr}-g${numStr}`,
      packId: seed.id,
      index,
      name,
      caption,
      heroSymbol,
      scene,
      bg1,
      bg2,
      accent,
    };
  }),
}));

export const EXCLUSIVE_GIF_PACKS: GifPack[] = GIF_PACKS.filter((p) => !p.isFreeForAll);

const GIF_MAP = new Map<string, GifDesign>();
const GIF_PACK_MAP = new Map<string, GifPack>();

for (const pack of GIF_PACKS) {
  GIF_PACK_MAP.set(pack.id, pack);
  for (const gif of pack.gifs) {
    GIF_MAP.set(gif.id, gif);
  }
}

export function getGifById(gifId?: string): GifDesign | undefined {
  if (!gifId) return undefined;
  return GIF_MAP.get(gifId);
}

export function getGifPackById(packId?: string): GifPack | undefined {
  if (!packId) return undefined;
  return GIF_PACK_MAP.get(packId);
}

export function isGifPackUnlocked(
  packId: string,
  profile?: PublicProfile | null,
  isAdmin = false,
): boolean {
  const pack = GIF_PACK_MAP.get(packId);
  if (!pack) return false;
  if (pack.isFreeForAll) return true;
  if (isAdmin || profile?.roleBadge === 'EE Admin') return true;
  return Boolean(profile?.unlockedGifPacks?.includes(packId));
}
