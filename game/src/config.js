// Mirrorlight — layout constants, palette and the six level definitions.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_W = 608;
export const PANEL_H = 540;
export const PANEL_Y = 76;
export const PANEL_LEFT_X = 20;
export const PANEL_RIGHT_X = 652;
export const CLICK_RADIUS = 38;
export const HINTS_PER_RUN = 3;
export const HEARTS_PER_LEVEL = 3;
export const COMBO_WINDOW_SECONDS = 8;
export const WRONG_TIME_PENALTY = 5;

export const PALETTE = {
  ink: '#17233b',
  paper: '#fff7e8',
  navy: '#14213d',
  navyDeep: '#0d1730',
  gold: '#ffc94d',
  coral: '#ff6b5e',
  mint: '#3fd0a7',
  sky: '#7fd4ff',
  cream: '#fff3d6',
  muted: '#aebad6',
};

export const LEVELS = [
  { id: 1, scene: 'harbor', name: 'Harbor Dawn', subtitle: 'Sails, gulls and first light', diffCount: 5, seconds: 150, accent: '#ffb454' },
  { id: 2, scene: 'bakery', name: 'The Cozy Bakery', subtitle: 'Warm bread and a sleepy cat', diffCount: 6, seconds: 140, accent: '#ff9d76' },
  { id: 3, scene: 'park', name: 'Autumn Park', subtitle: 'Kites, ducks and falling leaves', diffCount: 7, seconds: 130, accent: '#ff8c42' },
  { id: 4, scene: 'market', name: 'Night Market', subtitle: 'Lanterns over busy stalls', diffCount: 7, seconds: 125, accent: '#ff5e8a' },
  { id: 5, scene: 'cabin', name: 'Mountain Cabin', subtitle: 'Snow, pine trees and a deer', diffCount: 8, seconds: 115, accent: '#6fd3e7' },
  { id: 6, scene: 'reef', name: 'Coral Reef', subtitle: 'A turtle guards the treasure', diffCount: 9, seconds: 105, accent: '#3fd0a7' },
];
