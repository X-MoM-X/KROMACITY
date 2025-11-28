export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ColorData {
  hex: string;
  rgb: RGB;
}

export enum Mood {
  ENERGETIC = 'Energetic',
  TIRED = 'Tired',
  SILLY = 'Silly',
  SAD = 'Sad',
}

export interface PaletteResponse {
  colors: string[]; // Array of hex codes
  reasoning?: string;
}
