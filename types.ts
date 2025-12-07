export interface ProductRow {
  id: string;
  [key: string]: string;
}

export interface GeneratedImage {
  rowId: string;
  imageUrl: string;
  prompt: string;
  status: 'pending' | 'loading' | 'completed' | 'failed';
  error?: string;
}

export interface ColumnMapping {
  description: string;
  brand: string;
}

export enum EnvironmentStyle {
  CASUAL_STUDIO = 'Casual Studio',
  LIFESTYLE_HOME = 'Lifestyle Home',
  OUTDOOR_NATURE = 'Outdoor Nature',
  URBAN_STREET = 'Urban Street',
  MINIMALIST_PODIUM = 'Minimalist Podium',
  KITCHEN_COUNTER = 'Kitchen Counter'
}

export interface GenerationConfig {
  style: EnvironmentStyle;
  logoBase64: string | null;
}
