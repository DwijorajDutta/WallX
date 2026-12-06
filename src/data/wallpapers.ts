import { ProceduralArtId, WallpaperCategory, WallpaperItem } from '../types/wallx';
import wallLiquidObsidian from '../assets/images/wall_liquid_obsidian_1796548621328.jpg';
import wallBasaltMonolith from '../assets/images/wall_basalt_monolith_1796548618856.jpg';
import wallCosmicNebula from '../assets/images/wall_cosmic_nebula_1796550410617.jpg';
import wallKineticPrism from '../assets/images/wall_kinetic_prism_1796550411411.jpg';
import wallAuroraGlacier from '../assets/images/wall_aurora_glacier_1796550410662.jpg';
import wallBrutalistSpiral from '../assets/images/wall_brutalist_spiral_1796550412311.jpg';
import wallSakuraMist from '../assets/images/wall_sakura_mist_1796550411664.jpg';
import wallBiolumJelly from '../assets/images/wall_biolum_jelly_1796550413952.jpg';
import wallSilkDunes from '../assets/images/wall_silk_dunes_1796548620013.jpg';
import wallTerracottaArch from '../assets/images/wall_terracotta_arch_1796548622839.jpg';
import wallBotanicalShadow from '../assets/images/wall_botanical_shadow_1796548621194.jpg';
import wallAlpineAlpenglow from '../assets/images/wall_alpine_alpenglow_1796548620419.jpg';

const BASE_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'liquid-obsidian',
    editionNumber: '001',
    title: 'Liquid Obsidian & Bronze',
    artist: 'Soren Lindqvist',
    category: 'Sculptural',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#0B0B0D', '#B68452', '#262320'],
    description:
      'Macro studio study of molten dark glass folding over brushed champagne bronze under diffused edge illumination.',
    sourceType: 'image',
    imageUrl: wallLiquidObsidian,
    featured: true,
  },
  {
    id: 'basalt-monolith',
    editionNumber: '002',
    title: 'Nordic Basalt Stacks',
    artist: 'Freja Holm',
    category: 'Landscape',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#181B20', '#5E656E', '#D89A5B'],
    description:
      'Volcanic sea monoliths emerging from mirror-still Nordic water beneath an overcast twilight mist and amber horizon.',
    sourceType: 'image',
    imageUrl: wallBasaltMonolith,
    featured: true,
  },
  {
    id: 'cosmic-nebula-pillars',
    editionNumber: '003',
    title: 'Emerald Nebula Pillars',
    artist: 'WallX Dev. Studio',
    category: 'Cosmic',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#05080A', '#D9A74A', '#133C3A'],
    description:
      'Deep-space astrophotography of interstellar emerald and gold dust pillars framed by crisp pinpoint starlight.',
    sourceType: 'image',
    imageUrl: wallCosmicNebula,
    featured: true,
  },
  {
    id: 'kinetic-fluted-prism',
    editionNumber: '004',
    title: 'Fluted Crystal Refraction',
    artist: 'WallX Dev. Studio',
    category: 'Kinetic',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#07080C', '#F29F3D', '#1D4ED8'],
    description:
      'Vertical ribbed optical glass cylinders bending warm amber and sapphire light beams across matte jet black.',
    sourceType: 'image',
    imageUrl: wallKineticPrism,
  },
  {
    id: 'aurora-arctic-glacier',
    editionNumber: '005',
    title: 'Polar Aurora & Iceberg',
    artist: 'WallX Dev. Studio',
    category: 'Chromatic',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#070D14', '#4ADE80', '#7E57C2'],
    description:
      'Faceted midnight Arctic icebergs reflected on glassy polar water beneath shimmering aurora borealis curtains.',
    sourceType: 'image',
    imageUrl: wallAuroraGlacier,
  },
  {
    id: 'brutalist-spiral-atrium',
    editionNumber: '006',
    title: 'Concrete Spiral Atrium',
    artist: 'WallX Dev. Studio',
    category: 'Architectural',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#0D0D0E', '#D4A359', '#3F3A32'],
    description:
      'Architectural worm’s-eye perspective ascending through a brutalist concrete spiral staircase lit by golden skylight.',
    sourceType: 'image',
    imageUrl: wallBrutalistSpiral,
  },
  {
    id: 'sakura-mountain-fog',
    editionNumber: '007',
    title: 'Sakura Branch in Dawn Mist',
    artist: 'WallX Dev. Studio',
    category: 'Minimalist',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#1D211F', '#E8E6E1', '#6E7570'],
    description:
      'Serene Japanese sumi-e atmosphere capturing a solitary cherry blossom branch emerging from misty mountain fog.',
    sourceType: 'image',
    imageUrl: wallSakuraMist,
  },
  {
    id: 'bioluminescent-medusa',
    editionNumber: '008',
    title: 'Abyssal Bioluminescence',
    artist: 'WallX Dev. Studio',
    category: 'Organic',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#040608', '#F2A541', '#38BDF8'],
    description:
      'Deep pelagic macro photograph of a translucent jellyfish glowing with amber and silver-cyan bioluminescent filaments.',
    sourceType: 'image',
    imageUrl: wallBiolumJelly,
  },
  {
    id: 'silk-dunes',
    editionNumber: '009',
    title: 'Chiaroscuro Dunes',
    artist: 'Tariq Al-Mansoor',
    category: 'Landscape',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#0A0908', '#B87238', '#4A311D'],
    description:
      'Aerial twilight study of wind-carved sand ridges split evenly between sunlit ochre slopes and deep obsidian shadow.',
    sourceType: 'image',
    imageUrl: wallSilkDunes,
  },
  {
    id: 'terracotta-arch',
    editionNumber: '010',
    title: 'Sandstone & Indigo Arch',
    artist: 'Mateo Rivera',
    category: 'Architectural',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#0D274D', '#C59A6B', '#3E3A36'],
    description:
      'Modernist curved sandstone vaults framing a deep zenith sky with crisp geometric afternoon shadows.',
    sourceType: 'image',
    imageUrl: wallTerracottaArch,
  },
  {
    id: 'botanical-shadow',
    editionNumber: '011',
    title: 'Venetian Palm Chiaroscuro',
    artist: 'Clara Vance',
    category: 'Botanical',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#161A17', '#6E685B', '#2E3A2F'],
    description:
      'Late-afternoon fern and palm silhouettes projected across matte charcoal plaster in warm directional window light.',
    sourceType: 'image',
    imageUrl: wallBotanicalShadow,
  },
  {
    id: 'alpine-alpenglow',
    editionNumber: '012',
    title: 'Alpenglow Spire',
    artist: 'Lukas Meyer',
    category: 'Landscape',
    resolutionLabel: '2160 × 3840',
    aspectHint: '9:16 / 16:9',
    palette: ['#1D2638', '#D98245', '#424652'],
    description:
      'High-altitude granite summit illuminated by first amber alpenglow against a serene cobalt twilight sky.',
    sourceType: 'image',
    imageUrl: wallAlpineAlpenglow,
  },
];

const CURATED_PALETTES: Array<[string, string, string]> = [
  ['#0C0E13', '#F2B705', '#252B37'],
  ['#091418', '#52B788', '#1B3338'],
  ['#0C1124', '#60A5FA', '#1F2B4D'],
  ['#160D12', '#E07A5F', '#3A1F28'],
  ['#101114', '#E5C687', '#2A2C32'],
  ['#081014', '#38BDF8', '#152A38'],
  ['#14100C', '#D97706', '#332518'],
  ['#0D0C18', '#C084FC', '#231F3D'],
  ['#0B1410', '#A3B18A', '#223328'],
  ['#120B0D', '#FB7185', '#361A24'],
  ['#0A0D12', '#94A3B8', '#1E293B'],
  ['#14120B', '#FACC15', '#322C16'],
  ['#071418', '#2DD4BF', '#123138'],
  ['#150F0E', '#FDBA74', '#382520'],
  ['#0C0C10', '#E4E4E7', '#27272A'],
  ['#110D16', '#F472B6', '#2C1E38'],
];

type StudioEntry = {
  title: string;
  category: Exclude<WallpaperCategory, 'All'>;
  engine: ProceduralArtId;
  description: string;
};

// 116 completely distinct WallX Dev. Studio editions across 49 unique visual engines & 10 styles
const STUDIO_CATALOG: StudioEntry[] = [
  // Architectural (12)
  { title: 'Cathedral Rose Window', category: 'Architectural', engine: 'stained_glass_rose', description: 'Radial Gothic stained glass mandala framed by dark lead mullions.' },
  { title: 'Brutalist Spiral Descent', category: 'Architectural', engine: 'spiral_stairwell', description: 'Overhead geometric spiral staircase converging into an illuminated core.' },
  { title: 'Antelope Sunbeam Shaft', category: 'Architectural', engine: 'canyon_slot_sunbeam', description: 'Carved vertical stone walls parting to reveal an overhead sunbeam.' },
  { title: 'Roaring Twenties Fan Vault', category: 'Architectural', engine: 'art_deco_fan', description: 'Art Deco scalloped arches inlaid with fine brushed metallic lines.' },
  { title: 'Torii Twilight Reflection', category: 'Architectural', engine: 'torii_twilight', description: 'Solitary shrine gate mirrored across calm dusk water ripples.' },
  { title: 'Escher Isometric Atrium', category: 'Architectural', engine: 'isometric_cubes', description: 'Interlocking 3D architectural monolith cubes with crisp directional light.' },
  { title: 'Glass Corridor Labyrinth', category: 'Architectural', engine: 'glass_labyrinth', description: 'Overlapping frosted glass partitions casting subtle layered reflections.' },
  { title: 'Metropolitan Sky Zenith', category: 'Architectural', engine: 'skyscraper_zenith', description: 'Worm’s-eye architectural perspective of four towers framing open sky.' },
  { title: 'Stepped Ziggurat Dawn', category: 'Architectural', engine: 'stepped_ziggurat', description: 'Monumental stepped temple silhouette emerging against early morning glow.' },
  { title: 'Colonnade Light Slit', category: 'Architectural', engine: 'brutalist_colonnade', description: 'Concrete pillars framing an oblique sunlit aperture across a dark floor.' },
  { title: 'Bauhaus Cantilever Arc', category: 'Architectural', engine: 'bauhaus_arch', description: 'Constructivist ochre arch intersecting a dark slate monolith column.' },
  { title: 'Weimar Glass Pavilion', category: 'Architectural', engine: 'prismatic_refraction', description: 'Diagonal architectural light shafts refracted through frosted glass planes.' },

  // Landscape (12)
  { title: 'Canyon Polar Star Trails', category: 'Landscape', engine: 'desert_star_trails', description: 'Long-exposure celestial arcs rotating above a flat-topped desert mesa.' },
  { title: 'Ukiyo-e Harbor Swell', category: 'Landscape', engine: 'ukiyoe_wave', description: 'Stylized layered woodblock ocean swells beneath a rising luminous disc.' },
  { title: 'Origami Alpine Ridges', category: 'Landscape', engine: 'origami_poly_peaks', description: 'Faceted low-poly mountain geometry shaded by crisp directional sun.' },
  { title: 'Giant’s Causeway Columns', category: 'Landscape', engine: 'voronoi_basalt', description: 'Stepped hexagonal volcanic basalt pillars catching overhead twilight.' },
  { title: 'Misty Bamboo Sanctuary', category: 'Landscape', engine: 'bamboo_mist', description: 'Vertical bamboo culms receding progressively into morning mountain fog.' },
  { title: 'Arctic Iceberg Fracture', category: 'Landscape', engine: 'shattered_glacier', description: 'Angular polar ice floes drifting across deep midnight fjord water.' },
  { title: 'Seven Valley Pines', category: 'Landscape', engine: 'pine_valley_fog', description: 'Atmospheric conifer ridges receding into luminous golden-hour mist.' },
  { title: 'Sumi-e Ink Peaks', category: 'Landscape', engine: 'ink_wash_summit', description: 'Expressive ink-wash mountain silhouettes beneath a crimson horizon seal.' },
  { title: 'Red Butte Supermoon', category: 'Landscape', engine: 'desert_mesa_moon', description: 'Giant low-hanging full moon rising between desert canyon buttes.' },
  { title: 'Nordic Fjord Tectonics', category: 'Landscape', engine: 'nordic_strata', description: 'Layered slate ridge silhouettes with delicate mineral rim lighting.' },
  { title: 'Caldera Elevation Map', category: 'Landscape', engine: 'topo_contours', description: 'Topographic elevation contour isolines tracing a volcanic basin.' },
  { title: 'Polar Aurora Fjords', category: 'Landscape', engine: 'aurora_curtains', description: 'Vertical geomagnetic light curtains shimmering above jagged peaks.' },

  // Sculptural (12)
  { title: 'Molten Gold Kintsugi', category: 'Sculptural', engine: 'kintsugi_ceramic', description: 'Matte dark ceramic surface mended with luminous molten gold seams.' },
  { title: 'Liquid Titanium Drape', category: 'Sculptural', engine: 'liquid_silk_folds', description: 'Silky metallic folds sculpted with dramatic studio rim lighting.' },
  { title: 'Kaeresansui Raked Stone', category: 'Sculptural', engine: 'zen_sand_garden', description: 'Overhead Zen rock garden ripples raked around dark basalt stones.' },
  { title: 'Obsidian Lava Fissure', category: 'Sculptural', engine: 'volcanic_fissure', description: 'Fractured volcanic crust revealing incandescent magma veins below.' },
  { title: 'Aggregate Terrazzo Slab', category: 'Sculptural', engine: 'terrazzo_slate', description: 'Architectural dark stone surface inlaid with sharp mineral chips.' },
  { title: 'Banded Onyx Agate', category: 'Sculptural', engine: 'agate_flow', description: 'Concentric warped mineral agate strata accented with metallic veining.' },
  { title: 'Observatory Mechanical Iris', category: 'Sculptural', engine: 'iris_aperture', description: 'Nine-blade optical aperture spiraling inward toward a radiant core.' },
  { title: 'Pressed Vinyl Microgrooves', category: 'Sculptural', engine: 'vinyl_grooves', description: 'Concentric studio vinyl striations catching a crisp conical light flare.' },
  { title: 'Harmonic Ribbon Knot', category: 'Sculptural', engine: 'lissajous_ribbon', description: 'Continuous sculpted harmonic loop floating in deep gallery space.' },
  { title: 'Cast Bronze Relief', category: 'Sculptural', engine: 'isometric_cubes', description: 'Relief-carved geometric planes shaded in warm bronze and charcoal.' },
  { title: 'Smoked Satin Wave', category: 'Sculptural', engine: 'wave_interference', description: 'Sculptural undulating filaments suspended across pure OLED black.' },
  { title: 'Brushed Glass Prism', category: 'Sculptural', engine: 'glass_labyrinth', description: 'Layered translucent slabs producing crisp architectural edge depth.' },

  // Botanical (11)
  { title: 'Ginkgo Golden Canopy', category: 'Botanical', engine: 'ginkgo_canopy', description: 'Overlapping fan-shaped ginkgo leaves arranged in rhythmic layers.' },
  { title: 'Rainforest Frond Shadow', category: 'Botanical', engine: 'botanical_canopy', description: 'Curved tropical fern fronds casting crisp shadows across dark plaster.' },
  { title: 'Bamboo Grove Fog', category: 'Botanical', engine: 'bamboo_mist', description: 'Slender jointed bamboo stalks emerging out of cool morning haze.' },
  { title: 'Bioluminescent Forest Spores', category: 'Botanical', engine: 'biolum_spores', description: 'Soft-focus glowing nocturnal spores floating through deep woodland.' },
  { title: 'Root System Dendrites', category: 'Botanical', engine: 'dendritic_veins', description: 'Branching organic botanical veins unfolding across dark mineral slate.' },
  { title: 'Misty Conifer Ridge', category: 'Botanical', engine: 'pine_valley_fog', description: 'Layered evergreen forest silhouettes veiled in soft mountain mist.' },
  { title: 'Moss Agate Mineral', category: 'Botanical', engine: 'agate_flow', description: 'Botanical moss-inspired emerald and gold mineral strata.' },
  { title: 'Sunlit Conservatory Glass', category: 'Botanical', engine: 'stained_glass_rose', description: 'Botanical conservatory dome ceiling framed in emerald glass panes.' },
  { title: 'Ink Brush Bamboo Leaf', category: 'Botanical', engine: 'ink_wash_summit', description: 'Minimalist botanical ink-wash horizon with crimson seal accent.' },
  { title: 'Palm Courtyard Dusk', category: 'Botanical', engine: 'botanical_canopy', description: 'Warm late-afternoon palm silhouettes against Venetian charcoal plaster.' },
  { title: 'Olive Grove Terrazzo', category: 'Botanical', engine: 'terrazzo_slate', description: 'Sage and warm olive mineral flecks embedded in dark stone.' },

  // Geometric (12)
  { title: 'Euclidean Astrolabe', category: 'Geometric', engine: 'orbital_astrolabe', description: 'Precision celestial rings, planetary nodes, and astronomical crosshairs.' },
  { title: 'Penrose Cube Lattice', category: 'Geometric', engine: 'isometric_cubes', description: 'Tessellated isometric 3D cubes rendered in three-tone contrast.' },
  { title: 'Harmonograph Pendulum', category: 'Geometric', engine: 'pendulum_spirograph', description: 'Delicate mathematical dual-pendulum ink traces on dark archival paper.' },
  { title: 'Art Deco Sunburst Grid', category: 'Geometric', engine: 'art_deco_fan', description: 'Repeating geometric fan inlays bordered by fine gilded hairlines.' },
  { title: 'Concentric Moiré Rings', category: 'Geometric', engine: 'moire_lattice', description: 'Offset concentric circular lattices generating optical interference.' },
  { title: 'Triangulated Facet Wall', category: 'Geometric', engine: 'origami_poly_peaks', description: 'Crisp polygonal triangles shaded across a deep tonal gradient.' },
  { title: 'Nine-Blade Camera Iris', category: 'Geometric', engine: 'iris_aperture', description: 'Radial polygonal aperture blades framing an incandescent center.' },
  { title: 'Constructivist Meridian', category: 'Geometric', engine: 'bauhaus_arch', description: 'Balanced primary geometric arc, column, and solar sphere composition.' },
  { title: 'Spiral Atrium Geometry', category: 'Geometric', engine: 'spiral_stairwell', description: 'Logarithmic spiral steps descending into architectural shadow.' },
  { title: 'Topographic Grid IX', category: 'Geometric', engine: 'topo_contours', description: 'Precision isoline geometry accented with gilded elevation bands.' },
  { title: 'Acoustic Bar Matrix', category: 'Geometric', engine: 'soundwave_totem', description: 'Symmetric horizontal geometric bars forming a luminous totem.' },
  { title: 'Stepped Pyramid Ratio', category: 'Geometric', engine: 'stepped_ziggurat', description: 'Proportional stepped geometric monolith against a warm horizon.' },

  // Minimalist (12)
  { title: 'Single Horizon Divide', category: 'Minimalist', engine: 'chromatic_horizon', description: 'Pure tonal field bisected by a quiet luminous horizon band.' },
  { title: 'Seven Moon Transit', category: 'Minimalist', engine: 'lunar_phases', description: 'Clean vertical meridian showing seven sequential lunar phases.' },
  { title: 'Zen Gravel Stillness', category: 'Minimalist', engine: 'zen_sand_garden', description: 'Quiet concentric gravel ripples encircling two dark river stones.' },
  { title: 'Torii Gate in Silence', category: 'Minimalist', engine: 'torii_twilight', description: 'Minimalist gate silhouette standing over still evening water.' },
  { title: 'Total Eclipse Ring', category: 'Minimalist', engine: 'solar_eclipse', description: 'Pure jet-black lunar disc edged by a delicate golden corona.' },
  { title: 'Single Light Shaft', category: 'Minimalist', engine: 'prismatic_refraction', description: 'One oblique beam of warm light slicing across obsidian glass.' },
  { title: 'Quiet Butte & Moon', category: 'Minimalist', engine: 'desert_mesa_moon', description: 'Clean silhouette of desert mesas beneath a large calm moon.' },
  { title: 'Sumi-e Negative Space', category: 'Minimalist', engine: 'ink_wash_summit', description: 'Restrained ink wash peak anchored by a single vermilion circle.' },
  { title: 'Mono Soundwave Bar', category: 'Minimalist', engine: 'soundwave_totem', description: 'Clean vertical symmetry of finely spaced monochrome lines.' },
  { title: 'Nocturnal Rain Streaks', category: 'Minimalist', engine: 'rain_window_bokeh', description: 'Subtle glass condensation trails over muted nocturnal warmth.' },
  { title: 'Crescent Kintsugi Seam', category: 'Minimalist', engine: 'kintsugi_ceramic', description: 'Minimal dark slate surface traced by fine golden repair veins.' },
  { title: 'Silent Tectonic Line', category: 'Minimalist', engine: 'nordic_strata', description: 'Minimalist dark mountain crest highlighted by one silver ridge line.' },

  // Cosmic (12)
  { title: 'Perigee Solar Corona', category: 'Cosmic', engine: 'solar_eclipse', description: 'High-contrast total solar eclipse surrounded by fine orbital rings.' },
  { title: 'Halley Comet Trajectory', category: 'Cosmic', engine: 'comet_arc', description: 'Incandescent comet and sweeping dust tail crossing deep space.' },
  { title: 'Orion Star Chart', category: 'Cosmic', engine: 'constellation_sphere', description: 'Astronomical star map linking bright nodes with drafted vectors.' },
  { title: 'Kepler Astrolabe Sphere', category: 'Cosmic', engine: 'orbital_astrolabe', description: 'Multi-ring planetary orbit diagram on deep midnight indigo.' },
  { title: 'Polaris Star Trails', category: 'Cosmic', engine: 'desert_star_trails', description: 'Concentric celestial rotation arcs captured above a desert ridge.' },
  { title: 'Lunar Meridian Cycle', category: 'Cosmic', engine: 'lunar_phases', description: 'Complete progression from waning crescent to full moon and back.' },
  { title: 'Geomagnetic Aurora Sky', category: 'Cosmic', engine: 'aurora_curtains', description: 'Vertical solar-wind aurora curtains glowing over polar silhouettes.' },
  { title: 'Deep Space Spores', category: 'Cosmic', engine: 'biolum_spores', description: 'Luminous nebula clusters and soft starlight bokeh across pitch black.' },
  { title: 'Saturnian Vinyl Rings', category: 'Cosmic', engine: 'vinyl_grooves', description: 'Concentric planetary ring grooves catching grazing starlight.' },
  { title: 'Supermoon Desert Rise', category: 'Cosmic', engine: 'desert_mesa_moon', description: 'Oversized celestial moon glowing behind dark desert canyon silhouettes.' },
  { title: 'Harmonic Pulsar Wave', category: 'Cosmic', engine: 'lissajous_ribbon', description: 'Interlocking pulsar orbit harmonics traced in fine luminous threads.' },
  { title: 'Celestial Rose Nebula', category: 'Cosmic', engine: 'stained_glass_rose', description: 'Symmetric radial starlight burst framed in deep space hues.' },

  // Kinetic (11)
  { title: 'Harmonic Lissajous IV', category: 'Kinetic', engine: 'lissajous_ribbon', description: 'Three-axis oscillating ribbon sculpture caught in mid-motion.' },
  { title: 'Moiré Shimmer Lattice', category: 'Kinetic', engine: 'moire_lattice', description: 'Dual offset circular wave grids generating subtle optical motion.' },
  { title: 'Pendulum Resonance', category: 'Kinetic', engine: 'pendulum_spirograph', description: 'Decaying harmonic pendulum loops etched with fine precision.' },
  { title: 'Acoustic Spectrum Totem', category: 'Kinetic', engine: 'soundwave_totem', description: 'Pulsing symmetric frequency bars glowing across dark space.' },
  { title: 'Phase Interference Field', category: 'Kinetic', engine: 'wave_interference', description: 'Phase-shifted sine ribbons weaving across an obsidian canvas.' },
  { title: 'Pelagic Caustic Ripples', category: 'Kinetic', engine: 'underwater_caustics', description: 'Dynamic sunlight refraction beams dancing through deep water.' },
  { title: 'Breaking Woodblock Crest', category: 'Kinetic', engine: 'ukiyoe_wave', description: 'Rhythmic cresting ocean swells rendered in dynamic motion.' },
  { title: 'Spiral Vortex Descent', category: 'Kinetic', engine: 'spiral_stairwell', description: 'Twisting architectural vortex pulling the eye toward the center.' },
  { title: 'Lightning Dendrite Arc', category: 'Kinetic', engine: 'dendritic_veins', description: 'High-energy branching electrical filaments snapping across dark slate.' },
  { title: 'Diagonal Prism Sweep', category: 'Kinetic', engine: 'prismatic_refraction', description: 'Sweeping shafts of refracted light cutting across frosted glass.' },
  { title: 'Spinning Turntable Flare', category: 'Kinetic', engine: 'vinyl_grooves', description: 'Conical light reflection rotating across fine concentric grooves.' },

  // Chromatic (11)
  { title: 'Spectral Prism Glass', category: 'Chromatic', engine: 'prismatic_refraction', description: 'Overlapping luminous optical beams dispersing across dark glass.' },
  { title: 'Nocturne Rain & Neon', category: 'Chromatic', engine: 'rain_window_bokeh', description: 'Warm amber and rose out-of-focus city bokeh behind rain droplets.' },
  { title: 'Aurora Borealis Veil', category: 'Chromatic', engine: 'aurora_curtains', description: 'Glowing emerald and violet atmospheric curtains over dark peaks.' },
  { title: 'Cathedral Jewel Mosaic', category: 'Chromatic', engine: 'stained_glass_rose', description: 'Saturated jewel-toned glass segments separated by dark lead.' },
  { title: 'Rothko Twilight Field', category: 'Chromatic', engine: 'chromatic_horizon', description: 'Softly blended painterly bands of cobalt, plum, and warm saffron.' },
  { title: 'Iridescent Vinyl Reflection', category: 'Chromatic', engine: 'vinyl_grooves', description: 'Spectral conic light flare shimmering across dark circular grooves.' },
  { title: 'Sunlit Pelagic Rays', category: 'Chromatic', engine: 'underwater_caustics', description: 'Vibrant cyan and gold light beams cutting through deep ocean water.' },
  { title: 'Glacier Spectral Ice', category: 'Chromatic', engine: 'shattered_glacier', description: 'Refractive ice facets glowing against twilight polar blues.' },
  { title: 'Silk Chromatic Drape', category: 'Chromatic', engine: 'liquid_silk_folds', description: 'Fluid satin curves transitioning between deep shadow and warm glow.' },
  { title: 'Volcanic Ember Glow', category: 'Chromatic', engine: 'volcanic_fissure', description: 'Incandescent crimson-amber heat radiating between basalt plates.' },
  { title: 'Canyon Golden Hour', category: 'Chromatic', engine: 'canyon_slot_sunbeam', description: 'Warm ochre and terracotta sunlight flooding a narrow stone slot.' },

  // Organic (11)
  { title: 'Malachite Agate Geode', category: 'Organic', engine: 'agate_flow', description: 'Organic banded mineral rings warped smoothly around a luminous core.' },
  { title: 'Abyssal Glowing Spores', category: 'Organic', engine: 'biolum_spores', description: 'Floating bioluminescent plankton and spores in deep pelagic space.' },
  { title: 'Branching Gold Dendrites', category: 'Organic', engine: 'dendritic_veins', description: 'Natural fractal mineral veins branching organically across dark stone.' },
  { title: 'Molten Silk Ripples', category: 'Organic', engine: 'liquid_silk_folds', description: 'Flowing organic drapery folds with soft specular surface highlights.' },
  { title: 'Basalt Honeycomb Crust', category: 'Organic', engine: 'voronoi_basalt', description: 'Naturally cooled volcanic hexagonal columns catching twilight.' },
  { title: 'Ginkgo Autumn Scatter', category: 'Organic', engine: 'ginkgo_canopy', description: 'Organic botanical ginkgo fan silhouettes layered across warm slate.' },
  { title: 'Deep Ocean Caustics', category: 'Organic', engine: 'underwater_caustics', description: 'Natural sunlight shafts refracting through ocean surface waves.' },
  { title: 'Kintsugi Fracture Seam', category: 'Organic', engine: 'kintsugi_ceramic', description: 'Organic fault lines mended with fine metallic lacquer.' },
  { title: 'Glass Rain Condensation', category: 'Organic', engine: 'rain_window_bokeh', description: 'Natural raindrops trailing down dark glass in evening light.' },
  { title: 'Tectonic Strata Flow', category: 'Organic', engine: 'nordic_strata', description: 'Wind-sculpted geological strata layers with subtle rim highlights.' },
  { title: 'Topographic River Basin', category: 'Organic', engine: 'topo_contours', description: 'Flowing elevation contour lines tracing natural valley basins.' },
];

function buildStudioWallpapers(): WallpaperItem[] {
  return STUDIO_CATALOG.map((entry, idx) => {
    const editionNum = BASE_WALLPAPERS.length + idx + 1; // 13..128
    const numStr = String(editionNum).padStart(3, '0');
    const palette =
      CURATED_PALETTES[(editionNum * 7 + idx * 3) % CURATED_PALETTES.length];

    return {
      id: `studio-${numStr}-${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      editionNumber: numStr,
      title: entry.title,
      artist: 'WallX Dev. Studio',
      category: entry.category,
      resolutionLabel: '2160 × 3840',
      aspectHint: '4K Procedural',
      palette,
      description: entry.description,
      sourceType: 'procedural',
      proceduralId: entry.engine,
      proceduralParams: {
        seed: editionNum * 131 + idx * 17,
        variant: editionNum,
        palette,
      },
    };
  });
}

export const WALLPAPERS: WallpaperItem[] = [...BASE_WALLPAPERS, ...buildStudioWallpapers()];
