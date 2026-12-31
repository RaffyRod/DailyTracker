import { ThemeName } from '@/db/types';

export type ThemePalette = {
  bg: string;
  ice: string;
  mist: string;
  ac: string;
  ink: string;
  glass: string;
  line: string;
  danger: string;
  water: string;
  habit: string;
  focus: string;
  glassFill: string;
  glassBorder: string;
  glassShine: string;
  field: string;
  ghost: string;
  skyTop: string;
  skyMid: string;
  orbA: string;
  orbB: string;
  light: boolean;
};

export const THEME_NAMES: ThemeName[] = [
  'halo',
  'perla',
  'hielo',
  'cobre',
  'lila',
  'marea',
  'niebla',
  'rosa',
  'arena',
  'oro',
  'bosque',
  'grafito',
  'nexus'
];

const shared = {
  danger: '#ff8b8b',
  water: '#7fd0ff',
  habit: '#7fd0ff',
  focus: '#c4b5fd'
};

/** Returns true when a stored theme name is one of the supported palettes. */
export function isThemeName(value: string | null | undefined): value is ThemeName {
  return THEME_NAMES.includes(value as ThemeName);
}

/** Resolves a user theme to its glass palette, falling back to Halo. */
export function paletteFor(theme?: string | null): ThemePalette {
  return palettes[isThemeName(theme) ? theme : 'halo'];
}

export const palettes: Record<ThemeName, ThemePalette> = {
  halo: {
    ...shared,
    bg: '#05070b',
    ice: '#eef4fb',
    mist: '#9aabc0',
    ac: '#63efb0',
    ink: '#04110c',
    glass: 'rgba(8,12,16,0.72)',
    line: 'rgba(255,255,255,0.12)',
    glassFill: 'rgba(255,255,255,0.10)',
    glassBorder: 'rgba(255,255,255,0.22)',
    glassShine: 'rgba(255,255,255,0.28)',
    field: 'rgba(2,4,8,0.45)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#102018',
    skyMid: '#071018',
    orbA: '#46ffb4',
    orbB: '#785aff',
    light: false
  },
  perla: {
    ...shared,
    bg: '#e7eef6',
    ice: '#1b2430',
    mist: '#5b6b7c',
    ac: '#2f6f5e',
    ink: '#f7fffb',
    glass: 'rgba(255,255,255,0.58)',
    line: 'rgba(27,36,48,0.12)',
    glassFill: 'rgba(255,255,255,0.58)',
    glassBorder: 'rgba(255,255,255,0.78)',
    glassShine: 'rgba(255,255,255,0.9)',
    field: 'rgba(255,255,255,0.7)',
    ghost: 'rgba(27,36,48,0.08)',
    skyTop: '#f4f8fc',
    skyMid: '#d5e2ef',
    orbA: '#ffffff',
    orbB: '#a4c4e6',
    light: true,
    water: '#2f7ea8',
    habit: '#2f7ea8',
    focus: '#6b5aa8'
  },
  hielo: {
    ...shared,
    bg: '#071422',
    ice: '#eef7ff',
    mist: '#a9c0d4',
    ac: '#7fd4ff',
    ink: '#062033',
    glass: 'rgba(180,220,255,0.10)',
    line: 'rgba(186,226,255,0.28)',
    glassFill: 'rgba(180,220,255,0.10)',
    glassBorder: 'rgba(186,226,255,0.28)',
    glassShine: 'rgba(210,236,255,0.32)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#0b2238',
    skyMid: '#071422',
    orbA: '#50aaff',
    orbB: '#78e6ff',
    light: false
  },
  cobre: {
    ...shared,
    bg: '#140e0b',
    ice: '#fff6ee',
    mist: '#d2bba8',
    ac: '#e2a066',
    ink: '#2a160c',
    glass: 'rgba(255,214,180,0.10)',
    line: 'rgba(255,214,180,0.24)',
    glassFill: 'rgba(255,214,180,0.10)',
    glassBorder: 'rgba(255,214,180,0.24)',
    glassShine: 'rgba(255,230,210,0.28)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#241812',
    skyMid: '#140e0b',
    orbA: '#e2a066',
    orbB: '#b45032',
    light: false,
    focus: '#f0c9a0'
  },
  lila: {
    ...shared,
    bg: '#120c1a',
    ice: '#f7f1ff',
    mist: '#c7b6dc',
    ac: '#d2b4ff',
    ink: '#241433',
    glass: 'rgba(230,210,255,0.10)',
    line: 'rgba(220,196,255,0.26)',
    glassFill: 'rgba(230,210,255,0.10)',
    glassBorder: 'rgba(220,196,255,0.26)',
    glassShine: 'rgba(240,228,255,0.3)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#22162f',
    skyMid: '#120c1a',
    orbA: '#ba8cff',
    orbB: '#ff96d2',
    light: false
  },
  marea: {
    ...shared,
    bg: '#061416',
    ice: '#eefbfb',
    mist: '#a9c9c8',
    ac: '#5ee0d0',
    ink: '#062422',
    glass: 'rgba(180,255,245,0.10)',
    line: 'rgba(170,240,230,0.24)',
    glassFill: 'rgba(180,255,245,0.10)',
    glassBorder: 'rgba(170,240,230,0.24)',
    glassShine: 'rgba(210,255,248,0.28)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#0b2224',
    skyMid: '#061416',
    orbA: '#46d2c4',
    orbB: '#288cb4',
    light: false
  },
  niebla: {
    ...shared,
    bg: '#17191d',
    ice: '#f4f6f8',
    mist: '#b7bec6',
    ac: '#d5dde6',
    ink: '#1b2128',
    glass: 'rgba(255,255,255,0.10)',
    line: 'rgba(255,255,255,0.20)',
    glassFill: 'rgba(255,255,255,0.10)',
    glassBorder: 'rgba(255,255,255,0.20)',
    glassShine: 'rgba(255,255,255,0.26)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#22262c',
    skyMid: '#17191d',
    orbA: '#c8d2dc',
    orbB: '#8c96a5',
    light: false
  },
  rosa: {
    ...shared,
    bg: '#1a0e14',
    ice: '#fff4f8',
    mist: '#d7b6c4',
    ac: '#ff9fbe',
    ink: '#2b101c',
    glass: 'rgba(255,190,214,0.10)',
    line: 'rgba(255,190,214,0.24)',
    glassFill: 'rgba(255,190,214,0.10)',
    glassBorder: 'rgba(255,190,214,0.24)',
    glassShine: 'rgba(255,220,232,0.28)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#2a1620',
    skyMid: '#1a0e14',
    orbA: '#ff8cb4',
    orbB: '#b45a8c',
    light: false
  },
  arena: {
    ...shared,
    bg: '#f3eadc',
    ice: '#2a2118',
    mist: '#6d5d4c',
    ac: '#8a5a2b',
    ink: '#fff8ef',
    glass: 'rgba(255,255,255,0.55)',
    line: 'rgba(42,33,24,0.12)',
    glassFill: 'rgba(255,255,255,0.55)',
    glassBorder: 'rgba(255,255,255,0.75)',
    glassShine: 'rgba(255,255,255,0.88)',
    field: 'rgba(255,255,255,0.68)',
    ghost: 'rgba(42,33,24,0.08)',
    skyTop: '#f7f0e4',
    skyMid: '#eadcc8',
    orbA: '#ffffff',
    orbB: '#e8c48c',
    light: true,
    water: '#3d6f8a',
    habit: '#3d6f8a',
    focus: '#7a5a3a'
  },
  oro: {
    ...shared,
    bg: '#0d1016',
    ice: '#f7f1e4',
    mist: '#c9bea6',
    ac: '#e4c27a',
    ink: '#241c0c',
    glass: 'rgba(255,230,180,0.10)',
    line: 'rgba(228,194,122,0.26)',
    glassFill: 'rgba(255,230,180,0.10)',
    glassBorder: 'rgba(228,194,122,0.26)',
    glassShine: 'rgba(255,236,190,0.28)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#171b24',
    skyMid: '#0d1016',
    orbA: '#e4c27a',
    orbB: '#506eb4',
    light: false
  },
  bosque: {
    ...shared,
    bg: '#0b140e',
    ice: '#eef8ef',
    mist: '#b3c7b6',
    ac: '#8fce7a',
    ink: '#102014',
    glass: 'rgba(190,230,180,0.10)',
    line: 'rgba(180,220,170,0.24)',
    glassFill: 'rgba(190,230,180,0.10)',
    glassBorder: 'rgba(180,220,170,0.24)',
    glassShine: 'rgba(220,245,210,0.26)',
    field: 'rgba(255,255,255,0.08)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#142018',
    skyMid: '#0b140e',
    orbA: '#6eb45a',
    orbB: '#326e50',
    light: false
  },
  grafito: {
    ...shared,
    bg: '#0c0d10',
    ice: '#f2f3f5',
    mist: '#aeb3bb',
    ac: '#f2f3f5',
    ink: '#111318',
    glass: 'rgba(255,255,255,0.08)',
    line: 'rgba(255,255,255,0.18)',
    glassFill: 'rgba(255,255,255,0.08)',
    glassBorder: 'rgba(255,255,255,0.18)',
    glassShine: 'rgba(255,255,255,0.22)',
    field: 'rgba(255,255,255,0.07)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#16181d',
    skyMid: '#0c0d10',
    orbA: '#ffffff',
    orbB: '#788296',
    light: false
  },
  nexus: {
    ...shared,
    bg: '#05070b',
    ice: '#eef4fb',
    mist: '#9aabc0',
    ac: '#63efb0',
    ink: '#04110c',
    glass: 'rgba(8,12,16,0.72)',
    line: 'rgba(255,255,255,0.12)',
    glassFill: 'rgba(255,255,255,0.10)',
    glassBorder: 'rgba(255,255,255,0.22)',
    glassShine: 'rgba(255,255,255,0.28)',
    field: 'rgba(2,4,8,0.45)',
    ghost: 'rgba(255,255,255,0.08)',
    skyTop: '#102018',
    skyMid: '#071018',
    orbA: '#46ffb4',
    orbB: '#785aff',
    light: false
  }
};
