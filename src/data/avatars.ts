export type AvatarStyleCategory =
  | 'Electrical Engineering'
  | '3D Cartoon'
  | 'Anime'
  | 'Professional Student'
  | 'Futuristic Cyber'
  | 'Gaming'
  | 'Cute & Playful'
  | 'Minimalist';

export type AvatarGenderTag = 'Masculine' | 'Feminine' | 'Gender-neutral';

export type HairStyle =
  | 'spiky'
  | 'bob'
  | 'ponytail'
  | 'twintails'
  | 'fade'
  | 'afro'
  | 'sidepart'
  | 'messy'
  | 'bun'
  | 'longwave'
  | 'buzz'
  | 'cybercrest'
  | 'cathood'
  | 'hijab';

export type EyeStyle =
  | 'round'
  | 'anime'
  | 'visor'
  | 'determined'
  | 'wink'
  | 'glasses'
  | 'cyberglow'
  | 'happy';

export type ExpressionStyle =
  | 'smile'
  | 'smirk'
  | 'grin'
  | 'focused'
  | 'cheerful'
  | 'serene'
  | 'excited'
  | 'cool';

export type HeadwearStyle =
  | 'none'
  | 'hardhat'
  | 'headphones'
  | 'goggles'
  | 'beret'
  | 'beanie'
  | 'cap'
  | 'visorband'
  | 'halo'
  | 'catears'
  | 'gradcap'
  | 'crown';

export type OutfitStyle =
  | 'hoodie'
  | 'labcoat'
  | 'blazer'
  | 'cybersuit'
  | 'eetee'
  | 'varsity'
  | 'turtleneck'
  | 'overalls'
  | 'techvest'
  | 'cape';

export type PropStyle =
  | 'bolt'
  | 'oscilloscope'
  | 'coil'
  | 'resistor'
  | 'soldering'
  | 'gamepad'
  | 'holoring'
  | 'star'
  | 'coffee'
  | 'node';

export type AnimPreset = 'head-bob' | 'head-tilt';

export interface AnimatedAvatarSpec {
  id: string;
  name: string;
  style: AvatarStyleCategory;
  gender: AvatarGenderTag;
  personality: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  eyeStyle: EyeStyle;
  eyeColor: string;
  expression: ExpressionStyle;
  headwear: HeadwearStyle;
  outfit: OutfitStyle;
  outfitColor: string;
  prop: PropStyle;
  animPreset: AnimPreset;
  freckles?: boolean;
  blush?: boolean;
}

export const ADMIN_CROWN_AVATAR_ID = 'ee-admin-crown';

export const ADMIN_CROWN_AVATAR: AnimatedAvatarSpec = {
  id: ADMIN_CROWN_AVATAR_ID,
  name: 'Royal EE Crown',
  style: 'Electrical Engineering',
  gender: 'Gender-neutral',
  personality: 'Exclusive Admin Crown — radiant live jewels, rotating circuit halo, and sovereign authority',
  bgFrom: '#040B1A',
  bgTo: '#172554',
  accent: '#FACC15',
  skin: '#F1C27D',
  hairStyle: 'sidepart',
  hairColor: '#0F172A',
  eyeStyle: 'cyberglow',
  eyeColor: '#FACC15',
  expression: 'cool',
  headwear: 'crown',
  outfit: 'cape',
  outfitColor: '#0A192F',
  prop: 'bolt',
  animPreset: 'head-bob',
};

export const AVATAR_STYLE_FILTERS: ('All' | AvatarStyleCategory)[] = [
  'All',
  'Electrical Engineering',
  'Anime',
  '3D Cartoon',
  'Professional Student',
  'Futuristic Cyber',
  'Gaming',
  'Cute & Playful',
  'Minimalist',
];

export const AVATAR_LIBRARY: AnimatedAvatarSpec[] = [
  // 1-10: Electrical Engineering Themed
  {
    id: 'ee-01', name: 'Volt Engineer Kai', style: 'Electrical Engineering', gender: 'Masculine',
    personality: 'High-voltage lab tinkerer who lives for power grids',
    bgFrom: '#0A192F', bgTo: '#1E3A8A', accent: '#FACC15', skin: '#F1C27D',
    hairStyle: 'spiky', hairColor: '#1E293B', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'grin', headwear: 'hardhat', outfit: 'techvest', outfitColor: '#1D4ED8',
    prop: 'bolt', animPreset: 'head-bob',
  },
  {
    id: 'ee-02', name: 'Oscilloscope Maya', style: 'Electrical Engineering', gender: 'Feminine',
    personality: 'Signal integrity ace chasing clean sine waves',
    bgFrom: '#0F172A', bgTo: '#0E7490', accent: '#38BDF8', skin: '#E0AC69',
    hairStyle: 'ponytail', hairColor: '#451A03', eyeStyle: 'determined', eyeColor: '#0369A1',
    expression: 'smile', headwear: 'goggles', outfit: 'labcoat', outfitColor: '#F8FAFC',
    prop: 'oscilloscope', animPreset: 'head-tilt',
  },
  {
    id: 'ee-03', name: 'Tesla Coil Theo', style: 'Electrical Engineering', gender: 'Masculine',
    personality: 'Sparks fly whenever he enters the robotics bay',
    bgFrom: '#172554', bgTo: '#4338CA', accent: '#FDE047', skin: '#FFDBAC',
    hairStyle: 'messy', hairColor: '#92400E', eyeStyle: 'round', eyeColor: '#1E40AF',
    expression: 'excited', headwear: 'none', outfit: 'eetee', outfitColor: '#0F172A',
    prop: 'coil', animPreset: 'head-bob', freckles: true,
  },
  {
    id: 'ee-04', name: 'Resistor Reina', style: 'Electrical Engineering', gender: 'Feminine',
    personality: 'Keeps the group project balanced under deadline load',
    bgFrom: '#064E3B', bgTo: '#0F766E', accent: '#FACC15', skin: '#C68642',
    hairStyle: 'bun', hairColor: '#0F172A', eyeStyle: 'glasses', eyeColor: '#1E293B',
    expression: 'serene', headwear: 'none', outfit: 'turtleneck', outfitColor: '#115E59',
    prop: 'resistor', animPreset: 'head-tilt',
  },
  {
    id: 'ee-05', name: 'Soldering Sam', style: 'Electrical Engineering', gender: 'Gender-neutral',
    personality: 'Precision PCB artisan with steady hands',
    bgFrom: '#1E1B4B', bgTo: '#312E81', accent: '#FB923C', skin: '#F1C27D',
    hairStyle: 'fade', hairColor: '#27272A', eyeStyle: 'visor', eyeColor: '#F59E0B',
    expression: 'focused', headwear: 'goggles', outfit: 'overalls', outfitColor: '#1E3A8A',
    prop: 'soldering', animPreset: 'head-bob',
  },
  {
    id: 'ee-06', name: 'Breadboard Bea', style: 'Electrical Engineering', gender: 'Feminine',
    personality: 'Prototypes three circuits before morning coffee',
    bgFrom: '#1E293B', bgTo: '#334155', accent: '#FACC15', skin: '#FFDBAC',
    hairStyle: 'bob', hairColor: '#B45309', eyeStyle: 'round', eyeColor: '#0F172A',
    expression: 'cheerful', headwear: 'headphones', outfit: 'hoodie', outfitColor: '#0A192F',
    prop: 'node', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-07', name: 'Kirchhoff Kael', style: 'Electrical Engineering', gender: 'Masculine',
    personality: 'Never misses a single loop equation on midterms',
    bgFrom: '#0A192F', bgTo: '#1E293B', accent: '#60A5FA', skin: '#8D5524',
    hairStyle: 'afro', hairColor: '#09090B', eyeStyle: 'glasses', eyeColor: '#111827',
    expression: 'smirk', headwear: 'none', outfit: 'blazer', outfitColor: '#1E3A8A',
    prop: 'coffee', animPreset: 'head-bob',
  },
  {
    id: 'ee-08', name: 'Faraday Farah', style: 'Electrical Engineering', gender: 'Feminine',
    personality: 'Shielded from exam panic by pure preparation',
    bgFrom: '#172554', bgTo: '#0F172A', accent: '#FACC15', skin: '#E0AC69',
    hairStyle: 'hijab', hairColor: '#1E3A8A', eyeStyle: 'anime', eyeColor: '#1E293B',
    expression: 'smile', headwear: 'none', outfit: 'labcoat', outfitColor: '#FFFFFF',
    prop: 'bolt', animPreset: 'head-tilt',
  },

  // 9-15: Anime-Inspired
  {
    id: 'ee-09', name: 'Akira Sparks', style: 'Anime', gender: 'Masculine',
    personality: 'Main-character energy during finals week',
    bgFrom: '#0F172A', bgTo: '#1D4ED8', accent: '#FACC15', skin: '#FFDBAC',
    hairStyle: 'spiky', hairColor: '#0F172A', eyeStyle: 'anime', eyeColor: '#2563EB',
    expression: 'smirk', headwear: 'visorband', outfit: 'varsity', outfitColor: '#0A192F',
    prop: 'bolt', animPreset: 'head-bob',
  },
  {
    id: 'ee-10', name: 'Hikari Wave', style: 'Anime', gender: 'Feminine',
    personality: 'Radiates upbeat energy across the study lounge',
    bgFrom: '#311042', bgTo: '#6D28D9', accent: '#F472B6', skin: '#FFE0BD',
    hairStyle: 'twintails', hairColor: '#EC4899', eyeStyle: 'anime', eyeColor: '#7C3AED',
    expression: 'cheerful', headwear: 'catears', outfit: 'hoodie', outfitColor: '#4C1D95',
    prop: 'star', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-11', name: 'Ren Circuit', style: 'Anime', gender: 'Masculine',
    personality: 'Quiet genius who solves Laplace transforms in his head',
    bgFrom: '#020617', bgTo: '#0F172A', accent: '#38BDF8', skin: '#FFDBAC',
    hairStyle: 'sidepart', hairColor: '#CBD5E1', eyeStyle: 'determined', eyeColor: '#0284C7',
    expression: 'cool', headwear: 'none', outfit: 'turtleneck', outfitColor: '#0F172A',
    prop: 'holoring', animPreset: 'head-tilt',
  },
  {
    id: 'ee-12', name: 'Mei Photon', style: 'Anime', gender: 'Feminine',
    personality: 'Photonics enthusiast with endless curiosity',
    bgFrom: '#164E63', bgTo: '#0891B2', accent: '#FDE047', skin: '#FFE0BD',
    hairStyle: 'longwave', hairColor: '#1E293B', eyeStyle: 'wink', eyeColor: '#0E7490',
    expression: 'excited', headwear: 'beret', outfit: 'blazer', outfitColor: '#0A192F',
    prop: 'star', animPreset: 'head-bob', blush: true,
  },
  {
    id: 'ee-13', name: 'Sora Flux', style: 'Anime', gender: 'Gender-neutral',
    personality: 'Always sketching schematics in the margin of notebooks',
    bgFrom: '#1E3A8A', bgTo: '#2563EB', accent: '#FACC15', skin: '#F1C27D',
    hairStyle: 'messy', hairColor: '#0284C7', eyeStyle: 'anime', eyeColor: '#F59E0B',
    expression: 'smile', headwear: 'headphones', outfit: 'eetee', outfitColor: '#1E293B',
    prop: 'node', animPreset: 'head-bob',
  },
  {
    id: 'ee-14', name: 'Kuro Amp', style: 'Anime', gender: 'Masculine',
    personality: 'Audio amplifier builder and midnight lo-fi listener',
    bgFrom: '#18181B', bgTo: '#3F3F46', accent: '#FACC15', skin: '#E0AC69',
    hairStyle: 'cybercrest', hairColor: '#09090B', eyeStyle: 'determined', eyeColor: '#EF4444',
    expression: 'focused', headwear: 'headphones', outfit: 'cape', outfitColor: '#1E293B',
    prop: 'bolt', animPreset: 'head-tilt',
  },

  // 15-20: 3D Cartoon
  {
    id: 'ee-15', name: 'Sparky Buddy', style: '3D Cartoon', gender: 'Gender-neutral',
    personality: 'Friendly campus mascot powered by positive vibes',
    bgFrom: '#0A192F', bgTo: '#1E40AF', accent: '#FACC15', skin: '#F1C27D',
    hairStyle: 'spiky', hairColor: '#F59E0B', eyeStyle: 'round', eyeColor: '#0F172A',
    expression: 'grin', headwear: 'cap', outfit: 'varsity', outfitColor: '#2563EB',
    prop: 'bolt', animPreset: 'head-bob', freckles: true,
  },
  {
    id: 'ee-16', name: 'Copper Kid', style: '3D Cartoon', gender: 'Masculine',
    personality: 'Winds transformer coils faster than anyone in lab',
    bgFrom: '#7C2D12', bgTo: '#C2410C', accent: '#FDE047', skin: '#C68642',
    hairStyle: 'fade', hairColor: '#1C1917', eyeStyle: 'round', eyeColor: '#292524',
    expression: 'cheerful', headwear: 'goggles', outfit: 'overalls', outfitColor: '#0F172A',
    prop: 'coil', animPreset: 'head-bob',
  },
  {
    id: 'ee-17', name: 'Diode Daisy', style: '3D Cartoon', gender: 'Feminine',
    personality: 'Keeps current flowing in only the right direction',
    bgFrom: '#065F46', bgTo: '#059669', accent: '#FEF08A', skin: '#FFDBAC',
    hairStyle: 'ponytail', hairColor: '#DC2626', eyeStyle: 'happy', eyeColor: '#064E3B',
    expression: 'cheerful', headwear: 'none', outfit: 'hoodie', outfitColor: '#FACC15',
    prop: 'resistor', animPreset: 'head-tilt', freckles: true,
  },
  {
    id: 'ee-18', name: 'Torque Toby', style: '3D Cartoon', gender: 'Masculine',
    personality: 'Motor control wizard with endless lab snacks',
    bgFrom: '#1E293B', bgTo: '#0F172A', accent: '#38BDF8', skin: '#8D5524',
    hairStyle: 'buzz', hairColor: '#09090B', eyeStyle: 'wink', eyeColor: '#0F172A',
    expression: 'grin', headwear: 'beanie', outfit: 'eetee', outfitColor: '#1D4ED8',
    prop: 'coffee', animPreset: 'head-bob',
  },
  {
    id: 'ee-19', name: 'Zappy Zoe', style: '3D Cartoon', gender: 'Feminine',
    personality: 'Always first to crack the toughest circuit puzzle',
    bgFrom: '#3B0764', bgTo: '#7E22CE', accent: '#FACC15', skin: '#E0AC69',
    hairStyle: 'afro', hairColor: '#27272A', eyeStyle: 'round', eyeColor: '#1E1B4B',
    expression: 'excited', headwear: 'halo', outfit: 'techvest', outfitColor: '#0A192F',
    prop: 'bolt', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-20', name: 'Giga Gus', style: '3D Cartoon', gender: 'Masculine',
    personality: 'Gentle giant of the senior capstone lab',
    bgFrom: '#0C4A6E', bgTo: '#0369A1', accent: '#FACC15', skin: '#F1C27D',
    hairStyle: 'sidepart', hairColor: '#78350F', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'smile', headwear: 'hardhat', outfit: 'labcoat', outfitColor: '#F1F5F9',
    prop: 'oscilloscope', animPreset: 'head-bob',
  },

  // 21-26: Professional Student
  {
    id: 'ee-21', name: 'Dean Scholar', style: 'Professional Student', gender: 'Masculine',
    personality: 'Organized, punctual, and always ready for thesis defense',
    bgFrom: '#0A192F', bgTo: '#1E293B', accent: '#FACC15', skin: '#E0AC69',
    hairStyle: 'sidepart', hairColor: '#0F172A', eyeStyle: 'glasses', eyeColor: '#1E293B',
    expression: 'serene', headwear: 'none', outfit: 'blazer', outfitColor: '#0F172A',
    prop: 'coffee', animPreset: 'head-tilt',
  },
  {
    id: 'ee-22', name: 'Valedictorian Mia', style: 'Professional Student', gender: 'Feminine',
    personality: 'Future power systems lead with immaculate lab notes',
    bgFrom: '#172554', bgTo: '#1E3A8A', accent: '#FDE047', skin: '#FFDBAC',
    hairStyle: 'longwave', hairColor: '#451A03', eyeStyle: 'round', eyeColor: '#1E3A8A',
    expression: 'smile', headwear: 'gradcap', outfit: 'blazer', outfitColor: '#1E293B',
    prop: 'star', animPreset: 'head-tilt',
  },
  {
    id: 'ee-23', name: 'Lab Lead Marco', style: 'Professional Student', gender: 'Masculine',
    personality: 'Safety officer who reminds everyone to check polarity',
    bgFrom: '#0F172A', bgTo: '#334155', accent: '#38BDF8', skin: '#C68642',
    hairStyle: 'fade', hairColor: '#18181B', eyeStyle: 'determined', eyeColor: '#0F172A',
    expression: 'cool', headwear: 'none', outfit: 'labcoat', outfitColor: '#FFFFFF',
    prop: 'oscilloscope', animPreset: 'head-bob',
  },
  {
    id: 'ee-24', name: 'Thesis Zara', style: 'Professional Student', gender: 'Feminine',
    personality: 'Smart-grid researcher sipping espresso at 2 AM',
    bgFrom: '#1E293B', bgTo: '#0F766E', accent: '#FACC15', skin: '#8D5524',
    hairStyle: 'bun', hairColor: '#09090B', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'focused', headwear: 'none', outfit: 'turtleneck', outfitColor: '#0A192F',
    prop: 'node', animPreset: 'head-tilt',
  },
  {
    id: 'ee-25', name: 'Honor Kaelen', style: 'Professional Student', gender: 'Gender-neutral',
    personality: 'Peer tutor helping sophomores survive Electromagnetics',
    bgFrom: '#1E1B4B', bgTo: '#1E3A8A', accent: '#FDE047', skin: '#F1C27D',
    hairStyle: 'bob', hairColor: '#1E293B', eyeStyle: 'round', eyeColor: '#334155',
    expression: 'smile', headwear: 'beret', outfit: 'blazer', outfitColor: '#1E3A8A',
    prop: 'bolt', animPreset: 'head-bob',
  },
  {
    id: 'ee-26', name: 'Board Exam Nico', style: 'Professional Student', gender: 'Masculine',
    personality: 'Licensed-engineer-in-training solving 100 problems a day',
    bgFrom: '#0A192F', bgTo: '#0C4A6E', accent: '#FACC15', skin: '#E0AC69',
    hairStyle: 'buzz', hairColor: '#1C1917', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'focused', headwear: 'gradcap', outfit: 'turtleneck', outfitColor: '#1E293B',
    prop: 'resistor', animPreset: 'head-bob',
  },

  // 27-32: Futuristic Cyber
  {
    id: 'ee-27', name: 'Cyber-Node 01', style: 'Futuristic Cyber', gender: 'Gender-neutral',
    personality: 'High-speed telemetry interface from Sector 7',
    bgFrom: '#020617', bgTo: '#0F172A', accent: '#22D3EE', skin: '#E2E8F0',
    hairStyle: 'cybercrest', hairColor: '#0EA5E9', eyeStyle: 'cyberglow', eyeColor: '#22D3EE',
    expression: 'cool', headwear: 'visorband', outfit: 'cybersuit', outfitColor: '#0F172A',
    prop: 'holoring', animPreset: 'head-tilt',
  },
  {
    id: 'ee-28', name: 'Holo-Vex', style: 'Futuristic Cyber', gender: 'Masculine',
    personality: 'FPGA coder living inside simulation waveforms',
    bgFrom: '#09090B', bgTo: '#1E1B4B', accent: '#FACC15', skin: '#CBD5E1',
    hairStyle: 'spiky', hairColor: '#38BDF8', eyeStyle: 'visor', eyeColor: '#FACC15',
    expression: 'smirk', headwear: 'none', outfit: 'cybersuit', outfitColor: '#1E293B',
    prop: 'node', animPreset: 'head-bob',
  },
  {
    id: 'ee-29', name: 'Synth Iris', style: 'Futuristic Cyber', gender: 'Feminine',
    personality: 'Quantum circuit architect with neon precision',
    bgFrom: '#0F172A', bgTo: '#312E81', accent: '#F472B6', skin: '#F1F5F9',
    hairStyle: 'bob', hairColor: '#38BDF8', eyeStyle: 'cyberglow', eyeColor: '#F472B6',
    expression: 'serene', headwear: 'halo', outfit: 'cybersuit', outfitColor: '#0A192F',
    prop: 'holoring', animPreset: 'head-tilt',
  },
  {
    id: 'ee-30', name: 'Mecha-Ohm', style: 'Futuristic Cyber', gender: 'Masculine',
    personality: 'Robotic exoskeleton designer and drone racer',
    bgFrom: '#0A192F', bgTo: '#1E293B', accent: '#FACC15', skin: '#94A3B8',
    hairStyle: 'fade', hairColor: '#0F172A', eyeStyle: 'visor', eyeColor: '#38BDF8',
    expression: 'focused', headwear: 'headphones', outfit: 'techvest', outfitColor: '#0F172A',
    prop: 'coil', animPreset: 'head-bob',
  },
  {
    id: 'ee-31', name: 'Pulse Nova', style: 'Futuristic Cyber', gender: 'Feminine',
    personality: 'Autonomous rover programmer with zero bugs',
    bgFrom: '#042F2E', bgTo: '#0F172A', accent: '#2DD4BF', skin: '#E0AC69',
    hairStyle: 'ponytail', hairColor: '#2DD4BF', eyeStyle: 'cyberglow', eyeColor: '#2DD4BF',
    expression: 'cheerful', headwear: 'visorband', outfit: 'cybersuit', outfitColor: '#115E59',
    prop: 'bolt', animPreset: 'head-tilt',
  },
  {
    id: 'ee-32', name: 'Vector X', style: 'Futuristic Cyber', gender: 'Gender-neutral',
    personality: 'Phasor diagrams and clean vector math specialist',
    bgFrom: '#020617', bgTo: '#172554', accent: '#FDE047', skin: '#CBD5E1',
    hairStyle: 'buzz', hairColor: '#FACC15', eyeStyle: 'visor', eyeColor: '#FDE047',
    expression: 'cool', headwear: 'visorband', outfit: 'cape', outfitColor: '#0A192F',
    prop: 'holoring', animPreset: 'head-bob',
  },

  // 33-38: Gaming-Inspired
  {
    id: 'ee-33', name: 'Pixel Striker', style: 'Gaming', gender: 'Masculine',
    personality: 'Ranked grinder right after finishing lab reports',
    bgFrom: '#1E1B4B', bgTo: '#4338CA', accent: '#FACC15', skin: '#FFDBAC',
    hairStyle: 'messy', hairColor: '#EF4444', eyeStyle: 'determined', eyeColor: '#1E293B',
    expression: 'grin', headwear: 'headphones', outfit: 'hoodie', outfitColor: '#0F172A',
    prop: 'gamepad', animPreset: 'head-bob',
  },
  {
    id: 'ee-34', name: 'Arcade Ace', style: 'Gaming', gender: 'Feminine',
    personality: 'Builds custom mechanical arcade sticks from scratch',
    bgFrom: '#4C0519', bgTo: '#9F1239', accent: '#FACC15', skin: '#F1C27D',
    hairStyle: 'twintails', hairColor: '#1E293B', eyeStyle: 'wink', eyeColor: '#E11D48',
    expression: 'excited', headwear: 'cap', outfit: 'varsity', outfitColor: '#0A192F',
    prop: 'gamepad', animPreset: 'head-tilt',
  },
  {
    id: 'ee-35', name: 'Mana Mage', style: 'Gaming', gender: 'Gender-neutral',
    personality: 'Turns microcontroller firmware into pure magic',
    bgFrom: '#2E1065', bgTo: '#5B21B6', accent: '#38BDF8', skin: '#FFE0BD',
    hairStyle: 'longwave', hairColor: '#A855F7', eyeStyle: 'anime', eyeColor: '#7C3AED',
    expression: 'serene', headwear: 'halo', outfit: 'cape', outfitColor: '#3B0764',
    prop: 'star', animPreset: 'head-tilt',
  },
  {
    id: 'ee-36', name: 'GG Glitch', style: 'Gaming', gender: 'Masculine',
    personality: 'Speedruns embedded C assignments with zero warnings',
    bgFrom: '#064E3B', bgTo: '#047857', accent: '#FDE047', skin: '#C68642',
    hairStyle: 'cybercrest', hairColor: '#10B981', eyeStyle: 'glasses', eyeColor: '#064E3B',
    expression: 'smirk', headwear: 'beanie', outfit: 'hoodie', outfitColor: '#0F172A',
    prop: 'gamepad', animPreset: 'head-bob',
  },
  {
    id: 'ee-37', name: 'Neko Quest', style: 'Gaming', gender: 'Feminine',
    personality: 'Co-op squad leader and late-night Discord study host',
    bgFrom: '#172554', bgTo: '#1D4ED8', accent: '#F472B6', skin: '#FFE0BD',
    hairStyle: 'cathood', hairColor: '#0F172A', eyeStyle: 'happy', eyeColor: '#2563EB',
    expression: 'cheerful', headwear: 'catears', outfit: 'hoodie', outfitColor: '#1E3A8A',
    prop: 'gamepad', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-38', name: 'Clutch Leo', style: 'Gaming', gender: 'Masculine',
    personality: 'Clutches the final exam curve every single semester',
    bgFrom: '#0F172A', bgTo: '#1E293B', accent: '#F97316', skin: '#8D5524',
    hairStyle: 'fade', hairColor: '#09090B', eyeStyle: 'determined', eyeColor: '#1C1917',
    expression: 'cool', headwear: 'headphones', outfit: 'eetee', outfitColor: '#F97316',
    prop: 'bolt', animPreset: 'head-bob',
  },

  // 39-44: Cute & Playful
  {
    id: 'ee-39', name: 'Mochi Spark', style: 'Cute & Playful', gender: 'Gender-neutral',
    personality: 'Brings snacks and moral support to every cram session',
    bgFrom: '#FDF2F8', bgTo: '#FBCFE8', accent: '#EC4899', skin: '#FFE0BD',
    hairStyle: 'bob', hairColor: '#92400E', eyeStyle: 'happy', eyeColor: '#78350F',
    expression: 'cheerful', headwear: 'beret', outfit: 'overalls', outfitColor: '#3B82F6',
    prop: 'star', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-40', name: 'Sunny Bee', style: 'Cute & Playful', gender: 'Feminine',
    personality: 'Radiates electric yellow optimism across the department',
    bgFrom: '#FEF9C3', bgTo: '#FDE047', accent: '#0A192F', skin: '#F1C27D',
    hairStyle: 'twintails', hairColor: '#0F172A', eyeStyle: 'round', eyeColor: '#1E293B',
    expression: 'grin', headwear: 'catears', outfit: 'hoodie', outfitColor: '#0A192F',
    prop: 'bolt', animPreset: 'head-bob', blush: true,
  },
  {
    id: 'ee-41', name: 'Cloud Puff', style: 'Cute & Playful', gender: 'Gender-neutral',
    personality: 'Dreamy thinker floating through Control Systems',
    bgFrom: '#E0F2FE', bgTo: '#BAE6FD', accent: '#0284C7', skin: '#FFDBAC',
    hairStyle: 'afro', hairColor: '#F8FAFC', eyeStyle: 'round', eyeColor: '#0369A1',
    expression: 'serene', headwear: 'halo', outfit: 'turtleneck', outfitColor: '#0EA5E9',
    prop: 'star', animPreset: 'head-tilt', blush: true,
  },
  {
    id: 'ee-42', name: 'Berry Bot', style: 'Cute & Playful', gender: 'Feminine',
    personality: 'Loves pastel breadboards and tidy color-coded wires',
    bgFrom: '#FCE7F3', bgTo: '#DDD6FE', accent: '#8B5CF6', skin: '#FFE0BD',
    hairStyle: 'bun', hairColor: '#EC4899', eyeStyle: 'wink', eyeColor: '#6D28D9',
    expression: 'cheerful', headwear: 'headphones', outfit: 'eetee', outfitColor: '#7C3AED',
    prop: 'node', animPreset: 'head-bob', freckles: true,
  },
  {
    id: 'ee-43', name: 'Cocoa Pip', style: 'Cute & Playful', gender: 'Masculine',
    personality: 'Runs entirely on iced coffee and study playlists',
    bgFrom: '#FEF3C7', bgTo: '#FDE68A', accent: '#92400E', skin: '#C68642',
    hairStyle: 'messy', hairColor: '#451A03', eyeStyle: 'round', eyeColor: '#451A03',
    expression: 'smile', headwear: 'beanie', outfit: 'hoodie', outfitColor: '#0A192F',
    prop: 'coffee', animPreset: 'head-bob', freckles: true,
  },
  {
    id: 'ee-44', name: 'Starry Cat', style: 'Cute & Playful', gender: 'Feminine',
    personality: 'Night-owl coder solving Differential Equations at 3 AM',
    bgFrom: '#0F172A', bgTo: '#312E81', accent: '#FACC15', skin: '#FFE0BD',
    hairStyle: 'cathood', hairColor: '#334155', eyeStyle: 'anime', eyeColor: '#FACC15',
    expression: 'smile', headwear: 'catears', outfit: 'hoodie', outfitColor: '#1E293B',
    prop: 'star', animPreset: 'head-tilt',
  },

  // 45-50: Minimalist
  {
    id: 'ee-45', name: 'Monochrome Flux', style: 'Minimalist', gender: 'Gender-neutral',
    personality: 'Clean lines, zero noise, pure signal',
    bgFrom: '#F8FAFC', bgTo: '#E2E8F0', accent: '#0A192F', skin: '#F1F5F9',
    hairStyle: 'sidepart', hairColor: '#0F172A', eyeStyle: 'round', eyeColor: '#0F172A',
    expression: 'serene', headwear: 'none', outfit: 'turtleneck', outfitColor: '#0F172A',
    prop: 'node', animPreset: 'head-tilt',
  },
  {
    id: 'ee-46', name: 'Onyx Grid', style: 'Minimalist', gender: 'Masculine',
    personality: 'Architectural calm in a chaotic semester',
    bgFrom: '#09090B', bgTo: '#18181B', accent: '#FACC15', skin: '#E2E8F0',
    hairStyle: 'buzz', hairColor: '#0F172A', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'cool', headwear: 'none', outfit: 'blazer', outfitColor: '#18181B',
    prop: 'bolt', animPreset: 'head-bob',
  },
  {
    id: 'ee-47', name: 'Ivory Ray', style: 'Minimalist', gender: 'Feminine',
    personality: 'Measured, crisp, and effortlessly sharp',
    bgFrom: '#F1F5F9', bgTo: '#CBD5E1', accent: '#1D4ED8', skin: '#FFF7ED',
    hairStyle: 'ponytail', hairColor: '#1E293B', eyeStyle: 'determined', eyeColor: '#1E3A8A',
    expression: 'smile', headwear: 'none', outfit: 'turtleneck', outfitColor: '#1E3A8A',
    prop: 'resistor', animPreset: 'head-tilt',
  },
  {
    id: 'ee-48', name: 'Amber Sol', style: 'Minimalist', gender: 'Gender-neutral',
    personality: 'Warm minimalist bringing clarity to complex circuits',
    bgFrom: '#FEF3C7', bgTo: '#FDE68A', accent: '#0A192F', skin: '#E0AC69',
    hairStyle: 'bob', hairColor: '#1E293B', eyeStyle: 'round', eyeColor: '#0F172A',
    expression: 'smile', headwear: 'none', outfit: 'eetee', outfitColor: '#0A192F',
    prop: 'bolt', animPreset: 'head-bob',
  },
  {
    id: 'ee-49', name: 'Cobalt Ash', style: 'Minimalist', gender: 'Masculine',
    personality: 'Quiet observer of the EE Freedom Wall',
    bgFrom: '#0A192F', bgTo: '#1E3A8A', accent: '#F8FAFC', skin: '#F1C27D',
    hairStyle: 'fade', hairColor: '#334155', eyeStyle: 'round', eyeColor: '#0F172A',
    expression: 'serene', headwear: 'cap', outfit: 'hoodie', outfitColor: '#1E293B',
    prop: 'coffee', animPreset: 'head-tilt',
  },
  {
    id: 'ee-50', name: 'Gold Faraday', style: 'Minimalist', gender: 'Feminine',
    personality: 'Iconic navy-and-gold crest of the EE community',
    bgFrom: '#0A192F', bgTo: '#172554', accent: '#FACC15', skin: '#C68642',
    hairStyle: 'longwave', hairColor: '#0F172A', eyeStyle: 'glasses', eyeColor: '#0F172A',
    expression: 'cheerful', headwear: 'gradcap', outfit: 'blazer', outfitColor: '#0A192F',
    prop: 'bolt', animPreset: 'head-bob',
  },
];

export function getAvatarById(id: string): AnimatedAvatarSpec {
  if (id === ADMIN_CROWN_AVATAR_ID) return ADMIN_CROWN_AVATAR;
  return AVATAR_LIBRARY.find((a) => a.id === id) || AVATAR_LIBRARY[0];
}
