export type WallpaperCategory =
  | 'All'
  | 'Architectural'
  | 'Landscape'
  | 'Sculptural'
  | 'Botanical'
  | 'Geometric'
  | 'Minimalist'
  | 'Cosmic'
  | 'Kinetic'
  | 'Chromatic'
  | 'Organic';

export type ProceduralArtId =
  | 'bauhaus_arch'
  | 'topo_contours'
  | 'chromatic_horizon'
  | 'nordic_strata'
  | 'wave_interference'
  | 'solar_eclipse'
  | 'prismatic_refraction'
  | 'liquid_silk_folds'
  | 'orbital_astrolabe'
  | 'botanical_canopy'
  | 'brutalist_colonnade'
  | 'agate_flow'
  | 'stained_glass_rose'
  | 'desert_star_trails'
  | 'ukiyoe_wave'
  | 'origami_poly_peaks'
  | 'spiral_stairwell'
  | 'kintsugi_ceramic'
  | 'canyon_slot_sunbeam'
  | 'lunar_phases'
  | 'art_deco_fan'
  | 'bamboo_mist'
  | 'voronoi_basalt'
  | 'constellation_sphere'
  | 'lissajous_ribbon'
  | 'underwater_caustics'
  | 'torii_twilight'
  | 'isometric_cubes'
  | 'zen_sand_garden'
  | 'volcanic_fissure'
  | 'aurora_curtains'
  | 'terrazzo_slate'
  | 'soundwave_totem'
  | 'shattered_glacier'
  | 'pendulum_spirograph'
  | 'pine_valley_fog'
  | 'glass_labyrinth'
  | 'comet_arc'
  | 'ginkgo_canopy'
  | 'ink_wash_summit'
  | 'moire_lattice'
  | 'iris_aperture'
  | 'skyscraper_zenith'
  | 'biolum_spores'
  | 'stepped_ziggurat'
  | 'vinyl_grooves'
  | 'rain_window_bokeh'
  | 'desert_mesa_moon'
  | 'dendritic_veins';

export interface ProceduralParams {
  seed: number;
  variant: number;
  palette: [string, string, string];
}

export interface WallpaperItem {
  id: string;
  editionNumber: string;
  title: string;
  artist: string;
  category: Exclude<WallpaperCategory, 'All'>;
  resolutionLabel: string;
  aspectHint: string;
  palette: [string, string, string];
  description: string;
  sourceType: 'image' | 'procedural';
  imageUrl?: string;
  proceduralId?: ProceduralArtId;
  proceduralParams?: ProceduralParams;
  isUserCreated?: boolean;
  featured?: boolean;
}

export type DownloadPresetId = 'phone_4k' | 'phone_hd' | 'desktop_4k';

export interface DownloadPreset {
  id: DownloadPresetId;
  label: string;
  dimensions: string;
  width: number;
  height: number;
}

export type ClockMode = 'digital' | 'analog';

export type DigitalClockStyle =
  | 'editorial_stack'
  | 'chrono_split'
  | 'outline_hollow'
  | 'matrix_mono'
  | 'minimal_horizon'
  | 'dual_timezone'
  | 'vertical_pillar'
  | 'typography_bold';

export type AnalogClockStyle =
  | 'swiss_bauhaus'
  | 'observatory_minimal'
  | 'brutalist_dial'
  | 'solar_horizon'
  | 'regulator_split'
  | 'skeleton_compass'
  | 'sunburst_chronograph';

export type GlassFrameMode = 'frameless' | 'liquid_card' | 'crystal_dial' | 'full_veil';

export type GlassTintMode = 'crystal' | 'smoked';

export type InkColorId = 'white' | 'champagne' | 'amber' | 'ice' | 'graphite';

export type AodBackgroundMode = 'oled_black' | 'deep_slate' | 'warm_obsidian' | 'wallpaper' | 'custom';

export type AodPreviewFrame = 'phone' | 'desktop' | 'dock';

export interface AodConfig {
  clockMode: ClockMode;
  digitalStyle: DigitalClockStyle;
  analogStyle: AnalogClockStyle;
  use24Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;
  oledDrift: boolean;
  clockScale: number;
  inkColor: InkColorId;
  backgroundMode: AodBackgroundMode;
  wallpaperId: string;
  customImageUrl: string | null;
  backgroundDimming: number;
  glassFrame: GlassFrameMode;
  glassTint: GlassTintMode;
  glassOpacity: number;
  glassBlur: number;
  glassSheen: number;
}
