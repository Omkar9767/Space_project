import { SiteThemeId, ThemeSelectionMode, DailyThemeData } from '../types';

// Daily pools for each theme category
const COSMOS_DAILY_TARGETS = [
  {
    title: 'Carina Nebula (NGC 3372)',
    subtitle: 'Stellar Nursery & Cosmic Pillars',
    description: 'A massive starburst molecular cloud hosting some of the galaxy’s most luminous hypergiant stars.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 10h 45m / DEC -59°52′' },
      { label: 'DISTANCE', value: '8,500', unit: 'ly' },
      { label: 'STELLAR POP.', value: '~14,000 Stars' },
      { label: 'SPECTRAL CLASS', value: 'H II Ionized Region' },
    ],
    tags: ['Emission Nebula', 'Massive Stars', 'Star Formation'],
  },
  {
    title: 'Pillars of Creation (M16 Eagle)',
    subtitle: 'Interstellar Gas & Dust Spires',
    description: 'Colossal columns of cool interstellar hydrogen gas and dust that act as incubators for new protostars.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 18h 18m / DEC -13°49′' },
      { label: 'DISTANCE', value: '5,700', unit: 'ly' },
      { label: 'PILLAR LENGTH', value: '4 - 5', unit: 'ly' },
      { label: 'EXTINCTION MAG', value: 'Av ~ 10 mag' },
    ],
    tags: ['Eagle Nebula', 'Protostars', 'Infrared Spire'],
  },
  {
    title: 'Andromeda Galaxy Core (M31)',
    subtitle: 'Supermassive Galactic Bulge',
    description: 'The supermassive central nucleus of our nearest major galactic neighbor containing over 1 trillion stars.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 00h 42m / DEC +41°16′' },
      { label: 'DISTANCE', value: '2.537', unit: 'Mly' },
      { label: 'SMBH MASS', value: '1.4 × 10⁸', unit: 'M☉' },
      { label: 'APPROACH SPEED', value: '110', unit: 'km/s' },
    ],
    tags: ['Spiral Galaxy', 'Local Group', 'Supermassive Black Hole'],
  },
  {
    title: 'Orion Molecular Cloud Complex',
    subtitle: 'Nearest High-Mass Star Formation',
    description: 'The closest stellar nursery containing the Trapezium cluster, illuminating glowing cosmic gas sheets.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 05h 35m / DEC -05°23′' },
      { label: 'DISTANCE', value: '1,344', unit: 'ly' },
      { label: 'DIAMETER', value: '24', unit: 'ly' },
      { label: 'IONIZATION', value: 'Theta-1 Orionis C' },
    ],
    tags: ['Trapezium', 'Diffuse Nebula', 'Stellar Winds'],
  },
  {
    title: 'Tarantula Nebula (30 Doradus)',
    subtitle: 'Extragalactic Super-Starburst',
    description: 'The largest and most intensely active star-forming region in the entire Local Group of galaxies.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 05h 38m / DEC -69°06′' },
      { label: 'DISTANCE', value: '160,000', unit: 'ly' },
      { label: 'LUMINOSITY', value: '10⁶', unit: 'L☉' },
      { label: 'HOST GALAXY', value: 'Large Magellanic Cloud' },
    ],
    tags: ['LMC', 'Super Star Cluster', 'R136a1 Host'],
  },
  {
    title: 'Sombrero Galaxy (M104)',
    subtitle: 'High-Density Relativistic Disk',
    description: 'An unbarred lenticular galaxy with an extraordinary oversized central bulge and sharp dark dust lane.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 12h 40m / DEC -11°37′' },
      { label: 'DISTANCE', value: '29.3', unit: 'Mly' },
      { label: 'DIAMETER', value: '49,000', unit: 'ly' },
      { label: 'GLOBULAR CLUSTERS', value: '~2,000' },
    ],
    tags: ['Lenticular Galaxy', 'Dust Ring', 'Virgo Cluster Outer'],
  },
  {
    title: 'Ring Nebula (M57 Lyra)',
    subtitle: 'Expanding White Dwarf Ejecta',
    description: 'A glowing torus of gas ionized by a scorching 120,000 K central white dwarf stellar remnant.',
    metrics: [
      { label: 'COORDINATES', value: 'RA 18h 53m / DEC +33°02′' },
      { label: 'DISTANCE', value: '2,570', unit: 'ly' },
      { label: 'EXPANSION RATE', value: '20 - 30', unit: 'km/s' },
      { label: 'CORE TEMP', value: '120,000', unit: 'K' },
    ],
    tags: ['Planetary Nebula', 'White Dwarf', 'Bipolar Envelope'],
  },
];

const ROCKET_TECH_DAILY_ENGINES = [
  {
    title: 'SpaceX Raptor 3 Engine',
    subtitle: 'Full-Flow Staged Combustion (FFSC)',
    description: 'The cutting-edge methane-fueled propulsion unit powering the Starship upper stage and Super Heavy booster.',
    metrics: [
      { label: 'SEA LEVEL THRUST', value: '280', unit: 'tf (~2.75 MN)' },
      { label: 'CHAMBER PRESSURE', value: '350', unit: 'bar' },
      { label: 'PROPELLANT', value: 'Liquid CH4 / LOX' },
      { label: 'CYCLE TYPE', value: 'Dual Preburners (FFSC)' },
    ],
    tags: ['Starship Propulsion', 'Full-Flow Staged', 'Sub-Cooled Methane'],
  },
  {
    title: 'Blue Origin BE-4 Engine',
    subtitle: 'Oxygen-Rich Staged Combustion (ORSC)',
    description: 'The heavy-lift engine powering United Launch Alliance’s Vulcan Centaur and Blue Origin’s New Glenn booster.',
    metrics: [
      { label: 'THRUST (SEA LEVEL)', value: '2,400', unit: 'kN (550,000 lbf)' },
      { label: 'CHAMBER PRESSURE', value: '134', unit: 'bar' },
      { label: 'PROPELLANT', value: 'Liquefied Natural Gas / LOX' },
      { label: 'CYCLE', value: 'Oxidizer-Rich Staged' },
    ],
    tags: ['Vulcan Centaur', 'New Glenn', 'Deep Throttleable'],
  },
  {
    title: 'Rocket Lab Rutherford Engine',
    subtitle: 'Electric Turbopump Fed Cycle',
    description: 'World-first electric turbopump-fed rocket engine utilizing 3D-printed titanium and lithium polymer batteries.',
    metrics: [
      { label: 'VACUUM THRUST', value: '25', unit: 'kN (5,800 lbf)' },
      { label: 'TURBOPUMP RPM', value: '40,000', unit: 'RPM (Dual BLDC)' },
      { label: 'PROPELLANT', value: 'LOX / Kerosene (RP-1)' },
      { label: 'MANUFACTURING', value: 'Electron Beam Melting (EBM)' },
    ],
    tags: ['Electron Launch', 'Electric Pump-Fed', '3D Printed Inconel'],
  },
  {
    title: 'NASA Aerojet Rocketdyne RS-25',
    subtitle: 'Staged Combustion Hydrolox High-Isp',
    description: 'The flight-proven Space Shuttle Main Engine now upgraded into the quadruple core power of NASA Artemis SLS.',
    metrics: [
      { label: 'VACUUM THRUST', value: '2,279', unit: 'kN (512,000 lbf)' },
      { label: 'SPECIFIC IMPULSE', value: '452.3', unit: 'sec (Vac)' },
      { label: 'PROPELLANT', value: 'Liquid H2 / Liquid O2' },
      { label: 'CHAMBER PRESSURE', value: '206.4', unit: 'bar' },
    ],
    tags: ['Artemis SLS Core', 'Hydrolox Staged', 'Space Shuttle Heritage'],
  },
  {
    title: 'ESA ArianeGroup Vulcain 2.1',
    subtitle: 'Gas Generator Cryogenic Booster Core',
    description: 'The cryogenic main stage engine powering Europe’s Ariane 6 launch vehicle with 3D-printed gas generators.',
    metrics: [
      { label: 'VACUUM THRUST', value: '1,371', unit: 'kN' },
      { label: 'SPECIFIC IMPULSE', value: '432', unit: 'sec' },
      { label: 'BURNTIME', value: '600', unit: 'sec (10 min)' },
      { label: 'PROPELLANT', value: 'Cryogenic LH2 / LOX' },
    ],
    tags: ['Ariane 6', 'Gas Generator', 'European Space Agency'],
  },
  {
    title: 'SpaceX Merlin 1D Vacuum (MVac)',
    subtitle: 'Gas Generator Vacuum Upper Stage',
    description: 'High-expansion niobium alloy nozzle extension optimized for orbital insertion and multi-burn coast phases.',
    metrics: [
      { label: 'VACUUM THRUST', value: '981', unit: 'kN (220,500 lbf)' },
      { label: 'VACUUM ISP', value: '348', unit: 'sec' },
      { label: 'EXPANSION RATIO', value: '165:1', unit: 'Nozzle' },
      { label: 'RESTART SYSTEM', value: 'Dual TEA-TEB Pyrophoric' },
    ],
    tags: ['Falcon 9 Stage 2', 'Falcon Heavy', 'Niobium Alloy Extension'],
  },
  {
    title: 'ISRO Vikas Liquid Propulsion Engine',
    subtitle: 'Gas Generator Storable Hypergolic',
    description: 'The workhorse liquid core engine of India’s space program powering PSLV, GSLV, and LVM3 (Chandrayaan & Gaganyaan).',
    metrics: [
      { label: 'SEA LEVEL THRUST', value: '800', unit: 'kN' },
      { label: 'SPECIFIC IMPULSE', value: '296', unit: 'sec' },
      { label: 'PROPELLANT', value: 'UDMH / N2O4 (Storable)' },
      { label: 'CHAMBER PRESSURE', value: '58.5', unit: 'bar' },
    ],
    tags: ['ISRO LVM3', 'PSLV Core', 'Chandrayaan / Gaganyaan'],
  },
];

const TELESCOPE_DEEP_FIELD_OBSERVATIONS = [
  {
    title: 'JWST SMACS 0723 Deep Field',
    subtitle: 'First Deep Field Infrared Cosmic Gravitational Lens',
    description: 'The deepest and sharpest infrared image of the distant universe to date, showing galaxies from 13.1 billion years ago.',
    metrics: [
      { label: 'INSTRUMENT', value: 'NIRCam (Near-Infrared Camera)' },
      { label: 'WAVELENGTH', value: '0.9 - 4.4', unit: 'µm' },
      { label: 'EXPOSURE DURATION', value: '12.5', unit: 'Hours' },
      { label: 'REDSHIFT REACH', value: 'z = 8.5 - 13.1' },
    ],
    tags: ['JWST NIRCam', 'Gravitational Lensing', 'Early Universe (13.1B yr)'],
  },
  {
    title: 'Stephan’s Quintet Galactic Shockwave',
    subtitle: 'Interacting Galaxy Compact Group (HCG 92)',
    description: 'A compact galaxy group piercing cosmic gas clouds, generating shockwaves faster than Mach 100 as galaxies merge.',
    metrics: [
      { label: 'INSTRUMENT', value: 'MIRI + NIRCam Joint' },
      { label: 'WAVELENGTH', value: '1.5 - 28', unit: 'µm' },
      { label: 'COLLISION VELOCITY', value: '800', unit: 'km/s' },
      { label: 'BLACK HOLE ACCRETION', value: 'NGC 7319 Active Core' },
    ],
    tags: ['JWST MIRI', 'Shockwave Filaments', 'Galaxy Collisions'],
  },
  {
    title: 'Cosmic Cliffs in Carina (NGC 3324)',
    subtitle: 'Star-Forming Frontier in Infrared',
    description: 'Reveals for the very first time nascent stellar infants embedded within towering peaks of dust and gas.',
    metrics: [
      { label: 'INSTRUMENT', value: 'NIRCam Wide Field' },
      { label: 'WAVELENGTH', value: '1.87 - 4.7', unit: 'µm' },
      { label: 'PEAK HEIGHT', value: '7', unit: 'Light Years' },
      { label: 'RADIATION PRESSURE', value: 'Intense UV Photoevaporation' },
    ],
    tags: ['Cosmic Cliffs', 'Infrared Protostars', 'Dust Wall Sculpting'],
  },
  {
    title: 'Cartwheel Galaxy Spoke Dynamics',
    subtitle: 'High-Speed Collision Ring Galaxy',
    description: 'A bullseye galaxy collision where a smaller galaxy punched through a large spiral at colossal relativistic velocities.',
    metrics: [
      { label: 'INSTRUMENT', value: 'NIRCam + MIRI Composite' },
      { label: 'WAVELENGTH', value: '1.5 - 25.5', unit: 'µm' },
      { label: 'EXPANSION SPEED', value: '217,000', unit: 'km/h' },
      { label: 'RING DIAMETER', value: '150,000', unit: 'ly' },
    ],
    tags: ['Cartwheel Galaxy', 'Cosmic Collision', 'Spoke Structure'],
  },
  {
    title: 'Hubble Ultra Deep Field (HUDF-24)',
    subtitle: '10,000 Galaxies in an Empty Patch of Sky',
    description: 'Looking back through 13 billion years of cosmic time through a tiny keyhole in the constellation Fornax.',
    metrics: [
      { label: 'INSTRUMENT', value: 'Hubble ACS / WFC3' },
      { label: 'WAVELENGTH', value: '200 - 1,700', unit: 'nm' },
      { label: 'TOTAL ORBITS', value: '800', unit: 'HST Orbits' },
      { label: 'FIELD OF VIEW', value: '3.1 × 3.1', unit: 'arcmin' },
    ],
    tags: ['Hubble Heritage', 'ACS / WFC3', 'Cosmic Dawn Epoch'],
  },
  {
    title: 'JWST Phantom Galaxy Spiral (M74)',
    subtitle: 'Grand Design Spiral In Interstellar Dust',
    description: 'Delicate filaments of polycyclic aromatic hydrocarbons and cold interstellar dust tracing immaculate spiral arms.',
    metrics: [
      { label: 'INSTRUMENT', value: 'MIRI (Mid-Infrared Instrument)' },
      { label: 'WAVELENGTH', value: '7.7 - 21', unit: 'µm' },
      { label: 'H II REGIONS', value: '> 800 Star Forming Pockets' },
      { label: 'DISTANCE', value: '32', unit: 'Mly' },
    ],
    tags: ['Phantom Galaxy', 'PAH Dust Filaments', 'Grand Design Spiral'],
  },
  {
    title: 'Southern Ring Nebula (NGC 3132)',
    subtitle: 'Dying Star’s Concentric Gas Expulsions',
    description: 'Shows the dimmer companion star shrouded in dust for the first time, ejecting cloaks of carbon-rich molecules.',
    metrics: [
      { label: 'INSTRUMENT', value: 'NIRCam + MIRI Dual Filter' },
      { label: 'WAVELENGTH', value: '0.9 - 18', unit: 'µm' },
      { label: 'RING EXPANSION', value: '15', unit: 'km/s' },
      { label: 'BINARY SEPARATION', value: '1.6', unit: 'arcsec' },
    ],
    tags: ['Southern Ring', 'Binary System', 'Planetary Nebula Shell'],
  },
];

/**
 * Calculates current day-of-year seed (0 to 365) to rotate daily themes and content
 */
export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/**
 * Milliseconds and time remaining until next 00:00 UTC daily rotation
 */
export function getTimeUntilNextDailyRotation(): { hours: number; minutes: number; seconds: number } {
  const now = new Date();
  const tomorrowUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  const diffMs = tomorrowUtc.getTime() - now.getTime();

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

  return { hours, minutes, seconds };
}

/**
 * Resolves which theme is active based on selection mode.
 * If mode is 'daily_auto', it automatically updates every day based on the calendar day.
 */
export function resolveActiveThemeId(mode: ThemeSelectionMode, date: Date = new Date()): SiteThemeId {
  if (mode === 'default') return 'default';
  if (mode === 'deep_cosmos') return 'deep_cosmos';
  if (mode === 'rocket_tech') return 'rocket_tech';
  if (mode === 'telescope_imagery') return 'telescope_imagery';

  // If daily_auto, cycle through the three special space/rocket/telescope themes every single day
  const day = getDayOfYear(date);
  const autoRotationList: SiteThemeId[] = ['deep_cosmos', 'rocket_tech', 'telescope_imagery'];
  return autoRotationList[day % autoRotationList.length];
}

/**
 * Returns full metadata for today's theme and layout
 */
export function getDailyThemeData(activeId: SiteThemeId, date: Date = new Date()): DailyThemeData {
  const day = getDayOfYear(date);

  switch (activeId) {
    case 'deep_cosmos': {
      const dailyItem = COSMOS_DAILY_TARGETS[day % COSMOS_DAILY_TARGETS.length];
      return {
        id: 'deep_cosmos',
        name: 'Deep Cosmos & Nebula',
        tagline: 'Panoramic Celestial Stargazer Layout',
        category: 'space',
        accentHex: '#818cf8',
        secondaryHex: '#c084fc',
        bgClass: 'space-nebula-bg',
        accentTextClass: 'text-indigo-400',
        accentBorderClass: 'border-indigo-500/40',
        accentBadgeClass: 'bg-indigo-950/80 border-indigo-500/40 text-indigo-300',
        accentButtonClass: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(129,140,248,0.35)]',
        accentGlowClass: 'glow-indigo',
        layoutTitle: 'CELESTIAL STARGAZER LAYOUT',
        layoutDescription: 'Expansive deep-space layout featuring astronomical coordinate overlays, starfield vistas, and today’s nebula spotlight.',
        todayFeatureTitle: dailyItem.title,
        todayFeatureSubtitle: dailyItem.subtitle,
        todayFeatureDescription: dailyItem.description,
        todayMetrics: dailyItem.metrics,
        todayTags: dailyItem.tags,
      };
    }

    case 'rocket_tech': {
      const dailyItem = ROCKET_TECH_DAILY_ENGINES[day % ROCKET_TECH_DAILY_ENGINES.length];
      return {
        id: 'rocket_tech',
        name: 'Propulsion Blueprint & CAD',
        tagline: 'Technical Aerospace Avionics Layout',
        category: 'rocket_tech',
        accentHex: '#f59e0b',
        secondaryHex: '#fb923c',
        bgClass: 'blueprint-grid-bg',
        accentTextClass: 'text-amber-400',
        accentBorderClass: 'border-amber-500/40',
        accentBadgeClass: 'bg-amber-950/80 border-amber-500/40 text-amber-300',
        accentButtonClass: 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.35)]',
        accentGlowClass: 'glow-amber',
        layoutTitle: 'AEROSPACE BLUEPRINT & CAD LAYOUT',
        layoutDescription: 'High-density propulsion schematic layout with technical drafting grid, engineering metric gauges, and daily rocket engine teardowns.',
        todayFeatureTitle: dailyItem.title,
        todayFeatureSubtitle: dailyItem.subtitle,
        todayFeatureDescription: dailyItem.description,
        todayMetrics: dailyItem.metrics,
        todayTags: dailyItem.tags,
      };
    }

    case 'telescope_imagery': {
      const dailyItem = TELESCOPE_DEEP_FIELD_OBSERVATIONS[day % TELESCOPE_DEEP_FIELD_OBSERVATIONS.length];
      return {
        id: 'telescope_imagery',
        name: 'Deep Field Observatory',
        tagline: 'JWST & Hubble Astrophotography Layout',
        category: 'telescope',
        accentHex: '#fbbf24',
        secondaryHex: '#f43f5e',
        bgClass: 'telescope-obs-bg',
        accentTextClass: 'text-amber-300',
        accentBorderClass: 'border-amber-400/40',
        accentBadgeClass: 'bg-amber-950/80 border-amber-400/40 text-amber-200',
        accentButtonClass: 'bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-black font-bold shadow-[0_0_15px_rgba(251,191,36,0.35)]',
        accentGlowClass: 'glow-amber',
        layoutTitle: 'DEEP FIELD OBSERVATORY LAYOUT',
        layoutDescription: 'Astrophotography observatory layout framed with hexagonal beryllium mirror motifs, infrared spectral band tags, and daily deep field target optics.',
        todayFeatureTitle: dailyItem.title,
        todayFeatureSubtitle: dailyItem.subtitle,
        todayFeatureDescription: dailyItem.description,
        todayMetrics: dailyItem.metrics,
        todayTags: dailyItem.tags,
      };
    }

    case 'default':
    default: {
      return {
        id: 'default',
        name: 'Mission Control Cyber HUD',
        tagline: 'Standard Aerospace Telemetry Layout (Default)',
        category: 'default',
        accentHex: '#06b6d4',
        secondaryHex: '#10b981',
        bgClass: 'space-grid-bg',
        accentTextClass: 'text-cyan-400',
        accentBorderClass: 'border-cyan-500/30',
        accentBadgeClass: 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300',
        accentButtonClass: 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_12px_rgba(6,182,212,0.3)]',
        accentGlowClass: 'glow-cyan',
        layoutTitle: 'MISSION CONTROL STANDARD LAYOUT',
        layoutDescription: 'Default tactical aerospace console with real-time launch manifests, radar spaceport tracking, and live telemetry feeds.',
        todayFeatureTitle: 'Global Launch Manifest Telemetry',
        todayFeatureSubtitle: 'Synchronized with 32 Spaceports Worldwide',
        todayFeatureDescription: 'Tracking worldwide orbital launch vehicles, pre-launch countdowns, and spaceport infrastructure.',
        todayMetrics: [
          { label: 'GLOBAL TRACKING', value: '32 Active Spaceports' },
          { label: 'TELEMETRY SYNC', value: 'Launch Library 2.3' },
          { label: 'TIME MODES', value: 'UTC / Local Timezone' },
          { label: 'ASCENT BEACON', value: 'Real-Time Telemetry' },
        ],
        todayTags: ['Default Console', 'Orbital Manifest', 'Mission Control'],
      };
    }
  }
}
