import { EnvironmentStyle } from './types';

export const STYLE_DESCRIPTIONS: Record<EnvironmentStyle, string> = {
  [EnvironmentStyle.CASUAL_STUDIO]: "Clean, soft lighting, neutral background, casual e-commerce style, shallow depth of field.",
  [EnvironmentStyle.LIFESTYLE_HOME]: "Cozy home environment, warm lighting, natural shadows, placed on a wooden surface or textile.",
  [EnvironmentStyle.OUTDOOR_NATURE]: "Natural sunlight, outdoor setting with blurred greenery, fresh atmosphere, golden hour lighting.",
  [EnvironmentStyle.URBAN_STREET]: "City context, concrete textures, dynamic lighting, modern and edgy vibe.",
  [EnvironmentStyle.MINIMALIST_PODIUM]: "High-end minimal aesthetic, pastel colors, geometric podium, soft shadows.",
  [EnvironmentStyle.KITCHEN_COUNTER]: "Bright kitchen setting, marble or wood counter, morning light, fresh ingredients in background."
};

export const SAMPLE_CSV = `Product Name,Brand,Category
Organic Honey Jar,BeePure,Food
Leather Weekend Bag,Nomad,Fashion
Noise Cancelling Headphones,SonicPro,Electronics
Ceramic Coffee Mug,ClayCraft,Home`;
