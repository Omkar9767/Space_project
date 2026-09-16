// Curated high-resolution rocket imagery, photographic telemetry, and exploded view subsystem specifications

export interface ExplodedSubsystem {
  id: string;
  name: string;
  category: 'Fairing' | 'Payload' | 'Adapter' | 'Upper Stage' | 'Interstage' | 'Booster Core' | 'Propulsion Base';
  shortDesc: string;
  fullDesc: string;
  heightM: number;
  diameterM: number;
  dryMassKg: number;
  wetMassKg?: number;
  material: string;
  keySpecs: Array<{ label: string; value: string }>;
  separationEvent?: {
    missionTime: string;
    altitudeKm: number;
    velocityKmS: number;
    mechanism: string;
  };
}

export interface RocketVisualDossier {
  familyName: string;
  rocketName: string;
  variant: string;
  agencyName: string;
  primaryImageUrl: string;
  secondaryImageUrl?: string;
  imageCaption: string;
  imageCredit: string;
  payloadType: 'satellite' | 'constellation' | 'capsule' | 'deep_space';
  payloadName: string;
  payloadDescription: string;
  accentColor: string; // Hex for schematic highlights
  subsystems: ExplodedSubsystem[];
}

// Visual and technical specifications for major orbital rocket architectures
export const ROCKET_VISUAL_REGISTRY: Record<string, RocketVisualDossier> = {
  falcon9: {
    familyName: 'Falcon 9',
    rocketName: 'Falcon 9 Block 5',
    variant: 'Block 5 Full Thrust',
    agencyName: 'SpaceX',
    primaryImageUrl: 'https://images.unsplash.com/photo-1517976487585-6d04085444a5?q=80&w=1400&auto=format&fit=crop',
    secondaryImageUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=1400&auto=format&fit=crop',
    imageCaption: 'Falcon 9 Block 5 standing vertical on Space Launch Complex 40 (SLC-40) prior to liftoff.',
    imageCredit: 'Official Spaceflight Archive / SpaceX',
    payloadType: 'satellite',
    payloadName: 'Orbital Satellite & Starlink Dispenser',
    payloadDescription: 'Equipped with autonomous inter-satellite laser links, phased array Ku/Ka-band antennas, and Hall-effect electric ion propulsion.',
    accentColor: '#06b6d4',
    subsystems: [
      {
        id: 'fairing',
        name: 'Carbon Composite Payload Fairing Halves',
        category: 'Fairing',
        shortDesc: 'Biconic clamshell payload protection shroud',
        fullDesc: 'Split into two halves manufactured from carbon-fiber composite skins over an aluminum honeycomb core. Features passive acoustic dampening blankets, pneumatic piston pushers for low-shock jettison, and cold-gas attitude thrusters with steerable parafoils for ocean recovery.',
        heightM: 13.1,
        diameterM: 5.2,
        dryMassKg: 1900,
        material: 'Carbon-Fiber Reinforced Polymer (CFRP) with acoustic attenuation tiles',
        keySpecs: [
          { label: 'Jettison Altitude', value: '110 km (Karman Line+)' },
          { label: 'Separation System', value: 'Pneumatic Cold-Gas Pushers' },
          { label: 'Recovery Method', value: 'Steerable Parafoils & Recovery Vessels' },
          { label: 'Acoustic Blankets', value: 'Melamine foam internal insulation' },
        ],
        separationEvent: {
          missionTime: 'T+ 03:15',
          altitudeKm: 112,
          velocityKmS: 2.3,
          mechanism: 'Explosive bolts & pneumatic pusher pistons',
        },
      },
      {
        id: 'payload',
        name: 'Primary Spacecraft & Satellite Bus',
        category: 'Payload',
        shortDesc: 'Orbital payload package with deployable solar arrays',
        fullDesc: 'Custom spacecraft bus featuring dual multi-junction gallium arsenide (GaAs) solar array wings, redundant 3-axis reaction wheels, star tracker optical navigation, and krypton/argon Hall thrusters for orbit raising and station keeping.',
        heightM: 3.8,
        diameterM: 2.8,
        dryMassKg: 3200,
        wetMassKg: 5800,
        material: 'Space-grade aluminum-lithium structure with multi-layer insulation (MLI)',
        keySpecs: [
          { label: 'Power Generation', value: '4.8 kW deployed solar wings' },
          { label: 'Attitude Control', value: '3-axis reaction wheels & hydrazine RCS' },
          { label: 'RF Telemetry', value: 'High-gain dual-reflector Ka/X-band' },
          { label: 'Design Lifetime', value: '7 to 15 years orbital operational life' },
        ],
        separationEvent: {
          missionTime: 'T+ 64:30',
          altitudeKm: 550,
          velocityKmS: 7.6,
          mechanism: 'Low-shock motorized clamp band release',
        },
      },
      {
        id: 'adapter',
        name: 'Payload Adapter Fitting (PAF) & Separation Ring',
        category: 'Adapter',
        shortDesc: 'Structural interface between Upper Stage and Spacecraft',
        fullDesc: 'Truncated conical composite shell providing mechanical mounting, electrical umbilicals, and low-shock pyrotechnic/pneumatic clamp band separation for spacecraft deployment.',
        heightM: 1.2,
        diameterM: 3.66,
        dryMassKg: 280,
        material: 'Graphite-epoxy composite shell with titanium interface rings',
        keySpecs: [
          { label: 'Payload Capacity', value: 'Up to 22,800 kg structural rating' },
          { label: 'Separation Tip-off', value: '< 1.5 deg/sec angular rate' },
          { label: 'Umbilical Disconnect', value: 'Zero-force solenoid breakaway' },
        ],
      },
      {
        id: 'upper_stage',
        name: 'Second Stage Vacuum Propulsion Module',
        category: 'Upper Stage',
        shortDesc: 'Single vacuum-optimized engine with multi-restart capability',
        fullDesc: 'Powered by a single Merlin 1D Vacuum (MVacD) engine featuring an oversized radiation-cooled carbon-carbon niobium expansion nozzle. Incorporates redundant flight computers, dual TEA-TEB igniter canisters for multiple in-space burns, and cold-gas nitrogen RCS for precision attitude control.',
        heightM: 12.6,
        diameterM: 3.66,
        dryMassKg: 4000,
        wetMassKg: 111500,
        material: 'Monocoque Aluminum-Lithium alloy cryo-tanks with common bulkhead',
        keySpecs: [
          { label: 'Vacuum Thrust', value: '981 kN (220,500 lbf)' },
          { label: 'Specific Impulse (ISP)', value: '348 seconds vacuum' },
          { label: 'Propellants', value: 'Densified LOX & Rocket-Grade RP-1' },
          { label: 'Restart Limit', value: 'Up to 5 in-space ignition cycles' },
        ],
        separationEvent: {
          missionTime: 'T+ 08:35 (SECO-1)',
          altitudeKm: 210,
          velocityKmS: 7.7,
          mechanism: 'Active MVac engine cutoff and orbital insertion',
        },
      },
      {
        id: 'interstage',
        name: 'Carbon Composite Interstage & Hypersonic Grid Fins',
        category: 'Interstage',
        shortDesc: 'Enclosure protecting the MVac nozzle with 4x titanium grid fins',
        fullDesc: 'High-modulus carbon-fiber composite cylinder that connects the first and second stages. Houses the pneumatic stage separation pusher collet and 4x forged titanium hypersonic grid fins that orient the booster during supersonic atmospheric reentry.',
        heightM: 4.8,
        diameterM: 3.66,
        dryMassKg: 1200,
        material: 'Carbon-fiber composite sandwich with titanium grid fin assemblies',
        keySpecs: [
          { label: 'Pneumatic Pusher', value: 'Centerline pneumatic piston release' },
          { label: 'Grid Fin Material', value: 'Single-piece forged titanium alloy' },
          { label: 'Thermal Resistance', value: 'Withstands reentry heat up to 1,100°C' },
        ],
        separationEvent: {
          missionTime: 'T+ 02:30 (MECO / Sep)',
          altitudeKm: 68,
          velocityKmS: 1.85,
          mechanism: 'Pneumatic pushers with zero-debris release',
        },
      },
      {
        id: 'booster_core',
        name: 'First Stage Booster Core & Cryotanks',
        category: 'Booster Core',
        shortDesc: 'Reusable booster fuselage with landing legs and avionics',
        fullDesc: 'Houses densified liquid oxygen (LOX) and refined kerosene (RP-1) tanks separated by an inverted common bulkhead. Includes external composite raceways for avionics wiring, helium COPVs for autogenous pressurization, and 4x retractable carbon-fiber landing legs with aluminum honeycomb crush cores.',
        heightM: 47.7,
        diameterM: 3.66,
        dryMassKg: 22200,
        wetMassKg: 433100,
        material: 'Friction-stir welded Aluminum-Lithium alloy skin and carbon fiber legs',
        keySpecs: [
          { label: 'Leg Span Deployed', value: '18 meters (60 ft) landing footprint' },
          { label: 'Propellant Capacity', value: '411,000 kg densified cryogenics' },
          { label: 'Reusability Target', value: '20+ consecutive orbital flights' },
        ],
      },
      {
        id: 'engines',
        name: 'Octaweb 9x Merlin 1D Engine Cluster',
        category: 'Propulsion Base',
        shortDesc: 'Circular 8-around-1 engine thrust structure and heat shield',
        fullDesc: 'High-strength steel truss structure known as the Octaweb, mounting 9x Merlin 1D engines arranged in a circle of eight around a central engine. Features dual hydraulic actuators per engine for 2-axis thrust vector control, high-temperature Inconel base heat shields, and deep throttle control (down to 40%) for the landing suicide burn.',
        heightM: 2.8,
        diameterM: 3.66,
        dryMassKg: 4700,
        material: 'Inconel 718, Maraging steel truss, and high-temp ablation heat shield',
        keySpecs: [
          { label: 'Sea-Level Thrust', value: '7,607 kN (1,710,000 lbf)' },
          { label: 'Specific Impulse (ISP)', value: '282s (SL) / 311s (Vac)' },
          { label: 'Engine Cycle', value: 'Gas generator turbopump at 9.7 MPa' },
          { label: 'Thrust-to-Weight', value: '> 150:1 (highest of any rocket engine)' },
        ],
      },
    ],
  },

  starship: {
    familyName: 'Starship',
    rocketName: 'Starship & Super Heavy',
    variant: 'Full Stack V2 / V3',
    agencyName: 'SpaceX',
    primaryImageUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=1400&auto=format&fit=crop',
    secondaryImageUrl: 'https://images.unsplash.com/photo-1517976487585-6d04085444a5?q=80&w=1400&auto=format&fit=crop',
    imageCaption: 'Starship and Super Heavy standing 121 meters tall on the orbital launch mount at Starbase, Texas.',
    imageCredit: 'Official Spaceflight Archive / SpaceX',
    payloadType: 'capsule',
    payloadName: 'Starship Upper Stage / Heavy Cargo Bay',
    payloadDescription: 'Fully reusable second stage with internal cargo bay volume exceeding 1,000 m³, aerodynamic forward/aft flaps, and hexagonal ceramic heat shield tiles.',
    accentColor: '#38bdf8',
    subsystems: [
      {
        id: 'fairing',
        name: 'Stainless Steel Integrated Nosecone & Forward Flaps',
        category: 'Fairing',
        shortDesc: 'Aero-braking forward flaps and nose header tanks',
        fullDesc: 'Welded 304L/304X stainless steel aerodynamic nose cone housing the liquid oxygen header tank used for the landing flip maneuver. Equipped with two electro-mechanical forward body flaps for belly-flop atmospheric descent control.',
        heightM: 18.0,
        diameterM: 9.0,
        dryMassKg: 18000,
        material: 'Cryo-rolled 304L stainless steel (3.6mm–4mm) with ceramic heat tiles',
        keySpecs: [
          { label: 'Nosecone Volume', value: '1,000+ m³ pressurized volume' },
          { label: 'Header Tanks', value: 'Contains landing propellants at tip' },
          { label: 'Flap Actuation', value: 'High-torque brushless electric motors' },
        ],
      },
      {
        id: 'payload',
        name: 'Internal Payload Bay / Satellite Pez Dispenser',
        category: 'Payload',
        shortDesc: '150+ metric ton cargo bay with deployer slot',
        fullDesc: 'Configurable payload section capable of carrying full-sized space station modules, lunar lander hardware, or hundreds of next-generation communications satellites dispensed through a narrow horizontal deployment slit.',
        heightM: 12.0,
        diameterM: 9.0,
        dryMassKg: 12000,
        wetMassKg: 150000,
        material: 'High-yield stainless steel framework and mechanical pushers',
        keySpecs: [
          { label: 'Max Payload to LEO', value: '150,000 kg fully reusable' },
          { label: 'Cargo Door', value: 'Motorized sealed payload slot' },
        ],
      },
      {
        id: 'adapter',
        name: 'Ship Aft Section & 6x Raptor Engines',
        category: 'Upper Stage',
        shortDesc: '3 Sea-Level + 3 Vacuum Raptor 3 Methalox Engines',
        fullDesc: 'Contains the main liquid methane and liquid oxygen tanks with integrated aft aerodynamic flaps. Propulsion is provided by 3 gimbaling center Raptor engines and 3 outer Raptor Vacuum (RVac) engines with massive regeneratively cooled nozzles.',
        heightM: 20.0,
        diameterM: 9.0,
        dryMassKg: 70000,
        wetMassKg: 1270000,
        material: 'Austenitic stainless steel with black hexagonal silica thermal tiles',
        keySpecs: [
          { label: 'Ship Thrust', value: '14,700 kN (3.3 million lbf)' },
          { label: 'Specific Impulse', value: '380s (RVac) / 330s (SL)' },
          { label: 'Propellants', value: 'Subcooled Liquid Methane (LCH4) & LOX' },
        ],
      },
      {
        id: 'interstage',
        name: 'Vented Hot-Staging Interstage Ring',
        category: 'Interstage',
        shortDesc: 'Slotted ring enabling second stage engine ignition before separation',
        fullDesc: 'Perforated, heat-shielded steel interstage adapter bolted to the top of Super Heavy. Allows Starship engines to ignite while still attached to the booster, pushing hot exhaust through the vents to provide continuous positive acceleration.',
        heightM: 2.2,
        diameterM: 9.0,
        dryMassKg: 9000,
        material: 'Hardened stainless steel with thermal ablative liners',
        keySpecs: [
          { label: 'Separation Method', value: 'Active hot-staging engine exhaust thrust' },
          { label: 'Vent Area', value: '36 radial exhaust ports' },
        ],
      },
      {
        id: 'booster_core',
        name: 'Super Heavy Booster Core & Grid Fins',
        category: 'Booster Core',
        shortDesc: '71-meter booster with 4x electrically steered grid fins',
        fullDesc: 'Giant 9-meter diameter propellant tankage holding 3,400 metric tons of methalox. Guided by 4 massive un-foldable steel grid fins positioned 90° apart, designed to be caught mid-air by the launch tower chopsticks (Mechazilla).',
        heightM: 71.0,
        diameterM: 9.0,
        dryMassKg: 200000,
        wetMassKg: 3600000,
        material: 'Friction-stir welded stainless steel rings (4mm thickness)',
        keySpecs: [
          { label: 'Propellant Mass', value: '3,400 tonnes subcooled cryogenic' },
          { label: 'Catch Method', value: 'Tower landing arms (Chopsticks) - zero legs' },
        ],
      },
      {
        id: 'engines',
        name: 'Super Heavy 33x Raptor Engine Cluster',
        category: 'Propulsion Base',
        shortDesc: 'World record 33 full-flow staged combustion engines',
        fullDesc: 'Most powerful rocket booster in human history. 33 Raptor engines arranged in three concentric rings: outer ring of 20 fixed engines, intermediate ring of 10 gimbaling engines, and central cluster of 3 deeply throttleable engines for the catch landing.',
        heightM: 3.5,
        diameterM: 9.0,
        dryMassKg: 52000,
        material: 'SX500 superalloy, high-pressure 3D printed manifolds',
        keySpecs: [
          { label: 'Total Liftoff Thrust', value: '74,400 kN (16.7 million lbf)' },
          { label: 'Chamber Pressure', value: '35 MPa (350 bar) - World Record' },
          { label: 'Fuel Flow Rate', value: '20,000 kg/sec of methalox at liftoff' },
        ],
      },
    ],
  },

  electron: {
    familyName: 'Electron',
    rocketName: 'Electron Dedicated Launcher',
    variant: 'Curie Kick-Stage Variant',
    agencyName: 'Rocket Lab',
    primaryImageUrl: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?q=80&w=1400&auto=format&fit=crop',
    secondaryImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1400&auto=format&fit=crop',
    imageCaption: 'Electron carbon-composite rocket on Pad 1 at Launch Complex 1, Mahia Peninsula, New Zealand.',
    imageCredit: 'Official Aerospace Collection / Rocket Lab',
    payloadType: 'constellation',
    payloadName: 'Small-Satellite Rideshare & Curie Kick Stage',
    payloadDescription: 'Precision orbital placement bus utilizing a 3D-printed Curie bi-propellant monopropellant thruster to circularize distinct satellite inclinations.',
    accentColor: '#10b981',
    subsystems: [
      {
        id: 'fairing',
        name: 'Carbon-Composite Low-Shock Fairing',
        category: 'Fairing',
        shortDesc: 'Aero-shell for small satellites and CubeSats',
        fullDesc: 'Split composite fairing optimized for smallsat constellations. Deploys using a cold-gas mechanical latch release with negligible shock to sensitive optics.',
        heightM: 2.5,
        diameterM: 1.2,
        dryMassKg: 50,
        material: 'Carbon-fiber polymer shell',
        keySpecs: [
          { label: 'Separation', value: 'Pneumatic pushers' },
          { label: 'Jettison Time', value: 'T+ 03:05' },
        ],
      },
      {
        id: 'payload',
        name: 'Kick Stage with 3D-Printed Curie Engine',
        category: 'Payload',
        shortDesc: 'Multi-orbit satellite deployment platform',
        fullDesc: 'Autonomous kick stage capable of multiple restarts. Deploys CubeSats into multiple distinct orbits on a single mission, then deorbits itself to prevent space debris.',
        heightM: 0.8,
        diameterM: 1.2,
        dryMassKg: 45,
        wetMassKg: 300,
        material: 'Carbon fiber composite bus',
        keySpecs: [
          { label: 'Engine', value: 'Curie 120 N monopropellant' },
          { label: 'Max Payload', value: '300 kg to Low Earth Orbit' },
        ],
      },
      {
        id: 'upper_stage',
        name: 'Second Stage with Vacuum Rutherford Engine',
        category: 'Upper Stage',
        shortDesc: 'Battery-powered electric turbopump vacuum stage',
        fullDesc: 'Single Rutherford Vacuum engine featuring electric brushless DC motors powered by quick-swappable lithium-polymer battery packs to drive fuel turbopumps.',
        heightM: 3.5,
        diameterM: 1.2,
        dryMassKg: 250,
        wetMassKg: 2500,
        material: 'Carbon composite filament-wound tanks',
        keySpecs: [
          { label: 'Vacuum Thrust', value: '25.8 kN' },
          { label: 'Turbopump Drive', value: 'Electric battery system with hot-swap' },
        ],
      },
      {
        id: 'booster_core',
        name: 'First Stage Carbon Composite Airframe & 9x Rutherford Engines',
        category: 'Booster Core',
        shortDesc: 'Ultralight black composite core with parachute recovery',
        fullDesc: 'Manufactured entirely from advanced carbon-fiber composites with integrated cryogenic tanks. Base incorporates 9x 3D-printed electric pump-fed Rutherford engines producing 224 kN of thrust.',
        heightM: 12.0,
        diameterM: 1.2,
        dryMassKg: 950,
        wetMassKg: 9500,
        material: 'High-modulus carbon-fiber composite',
        keySpecs: [
          { label: 'Total Thrust', value: '224 kN liftoff' },
          { label: 'Engine Manufacturing', value: '100% Electron Beam Melting (EBM) 3D printed' },
          { label: 'Booster Recovery', value: 'Parafoil ocean splashdown and recovery' },
        ],
      },
    ],
  },

  ariane6: {
    familyName: 'Ariane 6',
    rocketName: 'Ariane 62 / 64',
    variant: 'Ariane 64 Heavy',
    agencyName: 'Arianespace / ESA',
    primaryImageUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=1400&auto=format&fit=crop',
    secondaryImageUrl: 'https://images.unsplash.com/photo-1517976487585-6d04085444a5?q=80&w=1400&auto=format&fit=crop',
    imageCaption: 'Ariane 6 on the ELA-4 launch zone at Guiana Space Centre, French Guiana.',
    imageCredit: 'Official Space Agency Archive / ESA',
    payloadType: 'satellite',
    payloadName: 'Dual Commercial Commsats & D蜂 Deployer',
    payloadDescription: 'Dual-launch payload dispenser structure (SYLDA) allowing two independent geostationary communications satellites to be released into optimal transfer orbits.',
    accentColor: '#3b82f6',
    subsystems: [
      {
        id: 'fairing',
        name: 'Ogive Composite Payload Shroud',
        category: 'Fairing',
        shortDesc: '5.4m diameter aerodynamic composite fairing',
        fullDesc: 'Manufactured in two half-shells by Beyond Gravity from carbon-fiber reinforced plastic. Houses large science satellites and geostationary telecommunications platforms.',
        heightM: 20.0,
        diameterM: 5.4,
        dryMassKg: 2800,
        material: 'CFRP sandwich structure',
        keySpecs: [
          { label: 'Diameter', value: '5.4 meters' },
          { label: 'Separation', value: 'Low-shock pyrotechnic cords' },
        ],
      },
      {
        id: 'payload',
        name: 'Dual Payload Carrier (SYLDA) & Spacecraft',
        category: 'Payload',
        shortDesc: 'Internal load-bearing structure for stacked dual launches',
        fullDesc: 'Enables carrying two large satellites simultaneously. The upper satellite sits on top of the SYLDA shell, which separates first before releasing the lower passenger.',
        heightM: 7.0,
        diameterM: 4.5,
        dryMassKg: 800,
        wetMassKg: 10500,
        material: 'Carbon fiber honeycomb cylinder',
        keySpecs: [
          { label: 'Dual Launch Capability', value: 'Up to 11,500 kg to GTO' },
        ],
      },
      {
        id: 'upper_stage',
        name: 'Cryogenic Upper Stage (ULPM) & Vinci Engine',
        category: 'Upper Stage',
        shortDesc: 'Re-ignitable expander-cycle cryogenic stage',
        fullDesc: 'Powered by the re-ignitable Vinci engine running on liquid hydrogen (LH2) and liquid oxygen (LOX). Capable of up to 4 burns for complex multi-orbit insertions and controlled de-orbiting.',
        heightM: 11.5,
        diameterM: 5.4,
        dryMassKg: 3600,
        wetMassKg: 34000,
        material: 'Aluminum-Lithium cryo-tanks',
        keySpecs: [
          { label: 'Thrust', value: '180 kN vacuum' },
          { label: 'Specific Impulse', value: '457 seconds (highest European efficiency)' },
          { label: 'Propellants', value: 'Cryogenic LH2 and LOX' },
        ],
      },
      {
        id: 'booster_core',
        name: 'Core Stage (LLPM) & Vulcain 2.1 Engine + P120C Solid Boosters',
        category: 'Booster Core',
        shortDesc: 'Cryogenic core stage flanked by 2 or 4 carbon solid rocket motors',
        fullDesc: 'Propelled by a single Vulcain 2.1 engine delivering 1,370 kN of thrust, flanked by either 2 (Ariane 62) or 4 (Ariane 64) monolithic P120C solid rocket boosters each providing 4,500 kN of liftoff thrust.',
        heightM: 32.0,
        diameterM: 5.4,
        dryMassKg: 14000,
        wetMassKg: 154000,
        material: 'Aluminum-Lithium core with carbon-wound solid booster cases',
        keySpecs: [
          { label: 'Combined Liftoff Thrust', value: 'Up to 19,370 kN (Ariane 64)' },
          { label: 'Solid Booster Burn Time', value: '135 seconds per P120C' },
          { label: 'Core Stage Burn Time', value: '460 seconds' },
        ],
      },
    ],
  },

  generic_heavy: {
    familyName: 'Orbital Class Launcher',
    rocketName: 'Heavy Lift Orbital Launch Vehicle',
    variant: 'Two-Stage To Orbit',
    agencyName: 'Aerospace Operations',
    primaryImageUrl: 'https://images.unsplash.com/photo-1517976487585-6d04085444a5?q=80&w=1400&auto=format&fit=crop',
    secondaryImageUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=1400&auto=format&fit=crop',
    imageCaption: 'Orbital launch vehicle secured to the launch mount during final countdown prep.',
    imageCredit: 'Global Aerospace Telemetry',
    payloadType: 'satellite',
    payloadName: 'Spacecraft & Payload Bus',
    payloadDescription: 'Advanced orbital mission package featuring high-gain communication arrays, autonomous reaction wheels, and satellite bus electronics.',
    accentColor: '#06b6d4',
    subsystems: [
      {
        id: 'fairing',
        name: 'Aerodynamic Payload Fairing Shroud',
        category: 'Fairing',
        shortDesc: 'Clamshell thermal and aerodynamic shield',
        fullDesc: 'Composite fairing protecting the primary payload against supersonic aerodynamic friction and acoustic vibration during ascent through the troposphere.',
        heightM: 12.0,
        diameterM: 4.5,
        dryMassKg: 1500,
        material: 'Carbon-fiber honeycomb composite',
        keySpecs: [
          { label: 'Jettison Altitude', value: '115 km' },
          { label: 'Mechanism', value: 'Pneumatic pushers' },
        ],
      },
      {
        id: 'payload',
        name: 'Primary Spacecraft Payload Bus',
        category: 'Payload',
        shortDesc: 'Mission satellite package and instruments',
        fullDesc: 'Houses customer mission equipment, solar power wings, onboard guidance computers, and station-keeping propulsion.',
        heightM: 3.5,
        diameterM: 2.5,
        dryMassKg: 2800,
        material: 'Aerospace aluminum alloys',
        keySpecs: [
          { label: 'Target Orbit', value: 'Standard Orbital Insertion' },
          { label: 'Power Source', value: 'Deployable photovoltaic solar wings' },
        ],
      },
      {
        id: 'upper_stage',
        name: 'Second / Upper Propulsion Stage',
        category: 'Upper Stage',
        shortDesc: 'Vacuum engine with orbital injection burn capability',
        fullDesc: 'High-expansion ratio vacuum nozzle engine delivering maximum specific impulse to place the payload into its target orbital inclination.',
        heightM: 10.0,
        diameterM: 3.8,
        dryMassKg: 3500,
        wetMassKg: 95000,
        material: 'Aluminum-Lithium alloy cryotanks',
        keySpecs: [
          { label: 'Engine Type', value: 'Vacuum Optimized Propulsion' },
          { label: 'Restarts', value: 'Multiple orbital maneuvers' },
        ],
      },
      {
        id: 'booster_core',
        name: 'First Stage Booster & Main Propulsion Engines',
        category: 'Booster Core',
        shortDesc: 'Primary liftoff rocket booster and engine cluster',
        fullDesc: 'Delivers the primary thrust required to overcome atmospheric drag and gravity during the first 2.5 minutes of flight.',
        heightM: 42.0,
        diameterM: 3.8,
        dryMassKg: 20000,
        wetMassKg: 400000,
        material: 'High-strength aerospace alloys',
        keySpecs: [
          { label: 'Liftoff Thrust', value: '7,000+ kN' },
          { label: 'Burn Duration', value: '160 seconds' },
        ],
      },
    ],
  },
};

/**
 * Resolves the closest matching rocket visual dossier for any given rocket or agency name
 */
export function getRocketVisualDossier(rocketName: string, agencyName?: string): RocketVisualDossier {
  const normRocket = (rocketName || '').toLowerCase();
  const normAgency = (agencyName || '').toLowerCase();

  if (normRocket.includes('starship') || normRocket.includes('super heavy')) {
    return ROCKET_VISUAL_REGISTRY.starship;
  }
  if (normRocket.includes('falcon') || normRocket.includes('heavy') || normAgency.includes('spacex')) {
    return ROCKET_VISUAL_REGISTRY.falcon9;
  }
  if (normRocket.includes('electron') || normAgency.includes('rocket lab')) {
    return ROCKET_VISUAL_REGISTRY.electron;
  }
  if (normRocket.includes('ariane') || normRocket.includes('vega') || normAgency.includes('arianespace') || normAgency.includes('esa')) {
    return ROCKET_VISUAL_REGISTRY.ariane6;
  }

  // Generic customized template populated with the rocket's name
  const fallback = { ...ROCKET_VISUAL_REGISTRY.generic_heavy };
  fallback.rocketName = rocketName || 'Orbital Launch Vehicle';
  fallback.familyName = rocketName.split(' ')[0] || 'Orbital';
  if (agencyName) fallback.agencyName = agencyName;
  return fallback;
}
