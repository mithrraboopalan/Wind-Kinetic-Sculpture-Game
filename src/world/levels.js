window.Aeolian = window.Aeolian || {};

/**
 * Data-driven configuration for all 5 Aeolian Foundry levels.
 * Difficulty escalates across gear speed, safe gap width, flash/freeze windows,
 * conveyor reversals, shutter discs, wind gust lulls, moving platforms, and hazards.
 */
Aeolian.LEVELS = [
  // ===========================================================================
  // LEVEL 1: LOWER GEARS (Easy / Tutorial)
  // ===========================================================================
  {
    id: 1,
    name: "Lower Gears",
    subtitle: "Foundry Entrance & Gear Bridges",
    difficulty: "Easy",
    width: 4820,
    height: 1050,
    spawn: { x: 95, y: 615 },
    requiredOrbs: 8,
    requiredBoarded: 12,
    tuning: {
      gearSpeedMult: 0.68,
      gapHalfAngle: 0.58,
      flashCooldown: 0.72,
      freezeDuration: 2.2,
      freezeTolerance: 0.72,
      beltSpeed: 1.0,
      lullEnabled: false,
      lullConfig: { blow: 1.2, warn: 1.2, lull: 0.6 }
    },
    windConfig: {
      baseStrength: 0.9,
      minStrength: 0.75,
      maxStrength: 1.1
    },
    sectors: [
      { maxX: 1200, name: "Lower Gears" },
      { maxX: 2550, name: "Stroboscope Span" },
      { maxX: 3950, name: "Updraft Climb" },
      { maxX: 5000, name: "Summit Terrace" }
    ],
    platforms: [
      { x: 30, y: 690, width: 420, height: 48 },
      { x: 1270, y: 635, width: 480, height: 42 },
      { x: 2630, y: 550, width: 520, height: 42 },
      { x: 4110, y: 440, width: 650, height: 46 }
    ],
    turbines: [
      { x: 265, y: 545, radius: 74, mastHeight: 145 },
      { x: 2880, y: 395, radius: 78, mastHeight: 155 }
    ],
    gears: [
      // Background decorative gears
      { x: 265, y: 660, radius: 52, style: "slate", solid: false, direction: 1, baseSpeed: 1.0, turbineIndex: 0 },
      { x: 745, y: 740, radius: 54, style: "slate", solid: false, direction: 1, baseSpeed: 1.1 },
      { x: 4540, y: 390, radius: 60, style: "slate", solid: false, direction: 1, baseSpeed: 1.0 },
      // Span 1 (Platform 1 -> Platform 2)
      { x: 560, y: 685, radius: 82, style: "brass", direction: 1, baseSpeed: 1.05, angle: 0.4, turbineIndex: 0 },
      { x: 745, y: 670, radius: 76, style: "copper", direction: -1, baseSpeed: 1.12, angle: 1.4, turbineIndex: 0 },
      { x: 930, y: 656, radius: 78, style: "brass", direction: 1, baseSpeed: 1.1, angle: 2.3, turbineIndex: 0 },
      { x: 1115, y: 644, radius: 76, style: "copper", direction: -1, baseSpeed: 1.15, angle: 0.9, turbineIndex: 0 },
      // Span 2 (Platform 2 -> Platform 3)
      { x: 1860, y: 624, radius: 82, style: "brass", direction: 1, baseSpeed: 1.1, angle: 0.3, turbineIndex: 0 },
      { x: 2050, y: 604, radius: 78, style: "copper", direction: -1, baseSpeed: 1.15, angle: 1.7, turbineIndex: 0 },
      { x: 2245, y: 584, radius: 80, style: "brass", direction: 1, baseSpeed: 1.12, angle: 2.6, turbineIndex: 1 },
      { x: 2445, y: 564, radius: 78, style: "copper", direction: -1, baseSpeed: 1.18, angle: 1.1, turbineIndex: 1 },
      // Span 3 (Platform 3 -> Summit Platform 4)
      { x: 3270, y: 540, radius: 78, style: "brass", direction: 1, baseSpeed: 1.12, angle: 0.5, turbineIndex: 1 },
      { x: 3455, y: 518, radius: 76, style: "copper", direction: -1, baseSpeed: 1.18, angle: 1.9, turbineIndex: 1 },
      { x: 3640, y: 495, radius: 78, style: "brass", direction: 1, baseSpeed: 1.15, angle: 2.8, turbineIndex: 1 },
      { x: 3825, y: 472, radius: 76, style: "copper", direction: -1, baseSpeed: 1.2, angle: 0.7, turbineIndex: 1 },
      { x: 4005, y: 452, radius: 78, style: "brass", direction: 1, baseSpeed: 1.15, angle: 1.6, turbineIndex: 1 }
    ],
    conveyors: [],
    shutters: [],
    movingPlatforms: [],
    lifts: [],
    hazards: [],
    windStreams: [
      { x: 3195, y: 270, width: 145, height: 275, dirX: 0, dirY: -1, force: 1050, turbineIndex: 1 }
    ],
    stroboscopes: [
      { x: 1640, y: 635, linkedGearIndices: [7, 8] }
    ],
    passengerDocks: [
      { x: 400, y: 690, count: 4, replenishInterval: 6.5 },
      { x: 1700, y: 635, count: 4, replenishInterval: 6.5 },
      { x: 3095, y: 550, count: 4, replenishInterval: 6.5 },
      { x: 4165, y: 440, count: 4, replenishInterval: 6.5 }
    ],
    checkpoints: [
      { x: 1345, y: 635 },
      { x: 2705, y: 550 },
      { x: 4235, y: 440 }
    ],
    orbs: [
      [560, 560],
      [930, 535],
      [1495, 575],
      [2050, 480],
      [2445, 445],
      [3270, 345],
      [3640, 375],
      [4005, 330]
    ],
    signs: [
      { x: 135, y: 690, text: "A/D Move • Space Jump & Glide" },
      { x: 375, y: 690, text: "Flash (Space/Tap) near gear" },
      { x: 1525, y: 635, text: "Stroboscope freezes linked gears" },
      { x: 2920, y: 550, text: "Press E / Shift for Gust Pulse" }
    ],
    beacon: { x: 4615, y: 353 }
  },

  // ===========================================================================
  // LEVEL 2: CONVEYOR CROSSING (Easy–Medium)
  // ===========================================================================
  {
    id: 2,
    name: "Conveyor Crossing",
    subtitle: "Beltways & Narrower Safe Gaps",
    difficulty: "Easy–Medium",
    width: 5750,
    height: 1050,
    spawn: { x: 90, y: 615 },
    requiredOrbs: 10,
    requiredBoarded: 14,
    tuning: {
      gearSpeedMult: 0.92,
      gapHalfAngle: 0.45,
      flashCooldown: 0.7,
      freezeDuration: 1.8,
      freezeTolerance: 0.55,
      beltSpeed: 1.15,
      lullEnabled: false,
      lullConfig: { blow: 1.1, warn: 1.1, lull: 0.8 }
    },
    windConfig: {
      baseStrength: 0.95,
      minStrength: 0.65,
      maxStrength: 1.25
    },
    sectors: [
      { maxX: 1450, name: "Gear Yard" },
      { maxX: 2950, name: "Conveyor Run" },
      { maxX: 4400, name: "Piston Lift" },
      { maxX: 6000, name: "Upper Catwalk" }
    ],
    platforms: [
      { x: 30, y: 690, width: 320, height: 46 },
      { x: 950, y: 645, width: 280, height: 38 },
      { x: 1850, y: 590, width: 260, height: 38 },
      { x: 2650, y: 560, width: 300, height: 38 },
      { x: 3730, y: 500, width: 270, height: 38 },
      { x: 5030, y: 390, width: 640, height: 46 }
    ],
    turbines: [
      { x: 250, y: 545, radius: 74, mastHeight: 145 },
      { x: 2020, y: 425, radius: 80, mastHeight: 165 },
      { x: 3860, y: 335, radius: 82, mastHeight: 165 }
    ],
    gears: [
      { x: 250, y: 660, radius: 50, style: "slate", solid: false, direction: 1, baseSpeed: 1.2, turbineIndex: 0 },
      { x: 5480, y: 340, radius: 56, style: "slate", solid: false, direction: -1, baseSpeed: 1.3 },
      // Early gear bridge
      { x: 455, y: 682, radius: 76, style: "brass", direction: 1, baseSpeed: 1.25, angle: 0.3, turbineIndex: 0 },
      { x: 640, y: 665, radius: 74, style: "copper", direction: -1, baseSpeed: 1.32, angle: 1.5, turbineIndex: 0 },
      { x: 825, y: 652, radius: 74, style: "brass", direction: 1, baseSpeed: 1.35, angle: 2.2, turbineIndex: 0 },
      // Mid gears after first conveyor
      { x: 1730, y: 604, radius: 74, style: "copper", direction: -1, baseSpeed: 1.35, angle: 0.8, turbineIndex: 1 },
      // Gears around lift & upper approach
      { x: 3060, y: 552, radius: 76, style: "brass", direction: 1, baseSpeed: 1.38, angle: 0.2, turbineIndex: 1 },
      { x: 3255, y: 534, radius: 72, style: "copper", direction: -1, baseSpeed: 1.42, angle: 1.8, turbineIndex: 1 },
      { x: 4480, y: 440, radius: 76, style: "brass", direction: 1, baseSpeed: 1.4, angle: 0.9, turbineIndex: 2 },
      { x: 4675, y: 420, radius: 74, style: "copper", direction: -1, baseSpeed: 1.45, angle: 2.1, turbineIndex: 2 },
      { x: 4865, y: 405, radius: 74, style: "brass", direction: 1, baseSpeed: 1.45, angle: 0.4, turbineIndex: 2 }
    ],
    conveyors: [
      { x: 1290, y: 632, width: 320, height: 26, baseSpeed: 115, direction: 1, turbineIndex: 1, reversible: true },
      { x: 2170, y: 582, width: 210, height: 26, baseSpeed: 105, direction: 1, turbineIndex: 1, reversible: true },
      { x: 2425, y: 570, width: 185, height: 26, baseSpeed: 95, direction: -1, turbineIndex: 1, reversible: true },
      { x: 4065, y: 482, width: 300, height: 26, baseSpeed: 125, direction: 1, turbineIndex: 2, reversible: true }
    ],
    shutters: [],
    movingPlatforms: [],
    lifts: [
      { x: 3440, y: 440, minY: 360, maxY: 545, width: 120, speed: 0.85, turbineIndex: 2 }
    ],
    hazards: [
      { x: 2770, y: 536, width: 42, height: 24, kind: "coil" }
    ],
    windStreams: [
      { x: 3580, y: 270, width: 130, height: 250, dirX: 0, dirY: -1, force: 1080, turbineIndex: 2 }
    ],
    stroboscopes: [
      { x: 1170, y: 645, linkedGearIndices: [4, 5] }
    ],
    passengerDocks: [
      { x: 310, y: 690, count: 4, replenishInterval: 6.5 },
      { x: 1095, y: 645, count: 4, replenishInterval: 6.5 },
      { x: 1910, y: 590, count: 4, replenishInterval: 6.5 },
      { x: 2905, y: 560, count: 4, replenishInterval: 6.5 },
      { x: 5095, y: 390, count: 4, replenishInterval: 7.0 }
    ],
    checkpoints: [
      { x: 1015, y: 645 },
      { x: 2710, y: 560 },
      { x: 3790, y: 500 }
    ],
    orbs: [
      [455, 560],
      [825, 535],
      [1440, 565],
      [1730, 485],
      [2275, 515],
      [2520, 495],
      [3255, 415],
      [3645, 315],
      [4215, 415],
      [4865, 285]
    ],
    signs: [
      { x: 1100, y: 645, text: "First conveyor spans! Watch small pits" },
      { x: 2690, y: 560, text: "Jump over electrified coils!" }
    ],
    beacon: { x: 5535, y: 303 }
  },

  // ===========================================================================
  // LEVEL 3: SHUTTER SPIRE (Medium)
  // ===========================================================================
  {
    id: 3,
    name: "Shutter Spire",
    subtitle: "Stroboscopes, Shutter Discs & Gust Lulls",
    difficulty: "Medium",
    width: 6650,
    height: 1050,
    spawn: { x: 90, y: 615 },
    requiredOrbs: 12,
    requiredBoarded: 15,
    tuning: {
      gearSpeedMult: 1.15,
      gapHalfAngle: 0.38,
      flashCooldown: 0.68,
      freezeDuration: 1.55,
      freezeTolerance: 0.46,
      beltSpeed: 1.25,
      lullEnabled: true,
      lullConfig: { blow: 1.0, warn: 1.0, lull: 1.0 }
    },
    windConfig: {
      baseStrength: 1.0,
      minStrength: 0.48,
      maxStrength: 1.4
    },
    sectors: [
      { maxX: 1650, name: "Twin Strobes" },
      { maxX: 3400, name: "Rotary Shutters" },
      { maxX: 5050, name: "Lull Chasm" },
      { maxX: 6800, name: "Spire Crown" }
    ],
    platforms: [
      { x: 30, y: 690, width: 310, height: 46 },
      { x: 980, y: 635, width: 310, height: 38 },
      { x: 2150, y: 565, width: 300, height: 38 },
      { x: 3100, y: 390, width: 280, height: 36 },
      { x: 4220, y: 480, width: 320, height: 38 },
      { x: 5980, y: 360, width: 580, height: 46 }
    ],
    turbines: [
      { x: 245, y: 545, radius: 74, mastHeight: 145 },
      { x: 2295, y: 390, radius: 82, mastHeight: 175 },
      { x: 4380, y: 305, radius: 82, mastHeight: 175 }
    ],
    gears: [
      { x: 245, y: 660, radius: 52, style: "slate", solid: false, direction: 1, baseSpeed: 1.4, turbineIndex: 0 },
      { x: 6410, y: 310, radius: 58, style: "slate", solid: false, direction: 1, baseSpeed: 1.5 },
      // Sector 1 gears
      { x: 445, y: 678, radius: 76, style: "brass", direction: 1, baseSpeed: 1.42, angle: 0.4, turbineIndex: 0 },
      { x: 635, y: 660, radius: 72, style: "copper", direction: -1, baseSpeed: 1.5, angle: 1.8, turbineIndex: 0 },
      { x: 825, y: 645, radius: 72, style: "brass", direction: 1, baseSpeed: 1.48, angle: 2.5, turbineIndex: 0 },
      // Sector 2 gears
      { x: 1410, y: 618, radius: 74, style: "copper", direction: -1, baseSpeed: 1.52, angle: 0.7, turbineIndex: 1 },
      { x: 1605, y: 600, radius: 72, style: "brass", direction: 1, baseSpeed: 1.56, angle: 2.0, turbineIndex: 1 },
      // Sector 3 mid-chasm safety gear + gears after glide chasm
      { x: 3870, y: 505, radius: 74, style: "copper", direction: -1, baseSpeed: 1.48, angle: 0.9, turbineIndex: 1 },
      { x: 4670, y: 465, radius: 76, style: "brass", direction: 1, baseSpeed: 1.52, angle: 0.5, turbineIndex: 2 },
      { x: 4870, y: 445, radius: 72, style: "copper", direction: -1, baseSpeed: 1.58, angle: 1.4, turbineIndex: 2 },
      // Sector 4 final climb
      { x: 5450, y: 405, radius: 74, style: "brass", direction: 1, baseSpeed: 1.58, angle: 0.9, turbineIndex: 2 },
      { x: 5650, y: 385, radius: 72, style: "copper", direction: -1, baseSpeed: 1.62, angle: 2.2, turbineIndex: 2 }
    ],
    conveyors: [
      { x: 1765, y: 585, width: 310, height: 26, baseSpeed: 125, direction: 1, turbineIndex: 1, reversible: true },
      { x: 5030, y: 428, width: 310, height: 26, baseSpeed: 130, direction: -1, turbineIndex: 2, reversible: true }
    ],
    shutters: [
      // Rotary shutter wheel
      { x: 2620, y: 550, radius: 88, mode: "wheel", sectors: 6, baseSpeed: 0.62, direction: 1, turbineIndex: 1 },
      // Iris shutter gating updraft to elevated platform
      { x: 2880, y: 525, radius: 92, mode: "iris", baseSpeed: 0.72, turbineIndex: 1, cyclePhase: 0.4 },
      // Second shutter wheel on final climb
      { x: 5830, y: 378, radius: 84, mode: "wheel", sectors: 6, baseSpeed: 0.68, direction: -1, turbineIndex: 2 }
    ],
    movingPlatforms: [],
    lifts: [
      { x: 3440, y: 420, minY: 345, maxY: 530, width: 112, speed: 0.9, turbineIndex: 1 }
    ],
    hazards: [
      { x: 1120, y: 611, width: 42, height: 24, kind: "coil" },
      { x: 4360, y: 456, width: 46, height: 24, kind: "steam" }
    ],
    windStreams: [
      // Iris-gated vertical updraft
      { x: 2808, y: 215, width: 144, height: 300, dirX: 0, dirY: -1, force: 1140, shutterIndex: 1, turbineIndex: 1 },
      // Long Wind-Sail Glide chasm (platform 3100+280=3380 -> 4220, bridged by lift + crosswind)
      { x: 3600, y: 260, width: 540, height: 220, dirX: 1, dirY: -0.34, force: 580, turbineIndex: 1 }
    ],
    stroboscopes: [
      { x: 1235, y: 635, linkedGearIndices: [5, 6] },
      { x: 4495, y: 480, linkedGearIndices: [7, 8] }
    ],
    passengerDocks: [
      { x: 300, y: 690, count: 4, replenishInterval: 6.5 },
      { x: 1235, y: 635, count: 4, replenishInterval: 6.5 },
      { x: 2405, y: 565, count: 4, replenishInterval: 6.5 },
      { x: 4495, y: 480, count: 4, replenishInterval: 7.0 },
      { x: 6040, y: 360, count: 4, replenishInterval: 7.0 }
    ],
    checkpoints: [
      { x: 1035, y: 635 },
      { x: 2210, y: 565 },
      { x: 4275, y: 480 }
    ],
    orbs: [
      [445, 555],
      [825, 520],
      [1410, 495],
      [1920, 515],
      [2620, 410],
      [2880, 250],
      [3240, 320],
      [3880, 300],
      [4670, 340],
      [5185, 355],
      [5450, 285],
      [5830, 245]
    ],
    signs: [
      { x: 1180, y: 635, text: "Gust lulls stall turbines! Use E to surge power" },
      { x: 3250, y: 390, text: "Hold Space in crosswind to glide the long chasm" }
    ],
    beacon: { x: 6410, y: 273 }
  },

  // ===========================================================================
  // LEVEL 4: REVERSAL FOUNDRY (Hard)
  // ===========================================================================
  {
    id: 4,
    name: "Reversal Foundry",
    subtitle: "3rd-Flash Reversals, Moving Decks & Hazards",
    difficulty: "Hard",
    width: 7550,
    height: 1050,
    spawn: { x: 85, y: 615 },
    requiredOrbs: 14,
    requiredBoarded: 16,
    tuning: {
      gearSpeedMult: 1.38,
      gapHalfAngle: 0.31,
      flashCooldown: 0.62,
      freezeDuration: 1.3,
      freezeTolerance: 0.38,
      beltSpeed: 1.45,
      lullEnabled: true,
      lullConfig: { blow: 0.78, warn: 0.85, lull: 1.25 }
    },
    windConfig: {
      baseStrength: 1.05,
      minStrength: 0.38,
      maxStrength: 1.5
    },
    sectors: [
      { maxX: 1850, name: "Reverse Span" },
      { maxX: 3850, name: "Piston Works" },
      { maxX: 5750, name: "Hazard Gaunlet" },
      { maxX: 7700, name: "Foundry Crest" }
    ],
    platforms: [
      { x: 30, y: 690, width: 290, height: 46 },
      { x: 1290, y: 620, width: 300, height: 38 },
      { x: 2680, y: 530, width: 320, height: 38 },
      { x: 4320, y: 470, width: 320, height: 38 },
      { x: 6750, y: 340, width: 720, height: 46 }
    ],
    turbines: [
      { x: 235, y: 545, radius: 74, mastHeight: 145 },
      { x: 2840, y: 355, radius: 82, mastHeight: 175 },
      { x: 4480, y: 295, radius: 84, mastHeight: 175 }
    ],
    gears: [
      { x: 235, y: 660, radius: 50, style: "slate", solid: false, direction: 1, baseSpeed: 1.6, turbineIndex: 0 },
      { x: 7315, y: 290, radius: 60, style: "slate", solid: false, direction: -1, baseSpeed: 1.8 },
      // Gear bridge 1
      { x: 425, y: 678, radius: 72, style: "brass", direction: 1, baseSpeed: 1.62, angle: 0.3, turbineIndex: 0 },
      { x: 615, y: 660, radius: 68, style: "copper", direction: -1, baseSpeed: 1.72, angle: 1.9, turbineIndex: 0 },
      // Mid gears after first reversed belt
      { x: 1690, y: 600, radius: 72, style: "brass", direction: 1, baseSpeed: 1.68, angle: 0.6, turbineIndex: 1 },
      { x: 1885, y: 582, radius: 68, style: "copper", direction: -1, baseSpeed: 1.76, angle: 2.1, turbineIndex: 1 },
      // Gear pair after moving platforms
      { x: 3810, y: 495, radius: 72, style: "brass", direction: 1, baseSpeed: 1.75, angle: 0.4, turbineIndex: 1 },
      { x: 4005, y: 482, radius: 68, style: "copper", direction: -1, baseSpeed: 1.8, angle: 1.5, turbineIndex: 2 },
      // High-speed final gear ascent
      { x: 5820, y: 410, radius: 70, style: "brass", direction: 1, baseSpeed: 1.82, angle: 0.8, turbineIndex: 2 },
      { x: 6015, y: 390, radius: 68, style: "copper", direction: -1, baseSpeed: 1.88, angle: 2.4, turbineIndex: 2 },
      { x: 6590, y: 360, radius: 70, style: "brass", direction: 1, baseSpeed: 1.85, angle: 1.2, turbineIndex: 2 }
    ],
    conveyors: [
      // Opposing conveyor: runs LEFT (-1) toward pit; 3 flashes reverses it RIGHT (+1) to launch across!
      { x: 760, y: 642, width: 420, height: 26, baseSpeed: 165, direction: -1, turbineIndex: 0, reversible: true },
      // Opposing conveyor before hazard gauntlet
      { x: 4720, y: 458, width: 390, height: 26, baseSpeed: 175, direction: -1, turbineIndex: 2, reversible: true },
      // Fast tailwind belt into final gears
      { x: 5250, y: 432, width: 360, height: 26, baseSpeed: 165, direction: -1, turbineIndex: 2, reversible: true }
    ],
    shutters: [
      { x: 2470, y: 550, radius: 84, mode: "wheel", sectors: 6, baseSpeed: 0.78, direction: 1, turbineIndex: 1 },
      { x: 4180, y: 475, radius: 84, mode: "wheel", sectors: 6, baseSpeed: 0.82, direction: -1, turbineIndex: 2 },
      { x: 6225, y: 375, radius: 88, mode: "iris", baseSpeed: 0.85, turbineIndex: 2, cyclePhase: 0.2 }
    ],
    movingPlatforms: [
      { x: 2020, y: 575, dx: 260, dy: 0, width: 120, height: 24, speed: 1.25, phase: 0, turbineIndex: 1 },
      { x: 3080, y: 515, dx: 260, dy: -45, width: 118, height: 24, speed: 1.35, phase: 1.2, turbineIndex: 1 },
      { x: 3440, y: 470, dx: 210, dy: 30, width: 115, height: 24, speed: 1.45, phase: 2.4, turbineIndex: 1 },
      { x: 6350, y: 365, dx: 150, dy: -40, width: 115, height: 24, speed: 1.45, phase: 0.5, turbineIndex: 2 }
    ],
    lifts: [],
    hazards: [
      { x: 1410, y: 596, width: 46, height: 24, kind: "coil" },
      { x: 2810, y: 506, width: 46, height: 24, kind: "steam" },
      { x: 4445, y: 446, width: 50, height: 24, kind: "coil" },
      { x: 4895, y: 434, width: 42, height: 24, kind: "steam" },
      { x: 5405, y: 408, width: 42, height: 24, kind: "coil" }
    ],
    windStreams: [
      { x: 6155, y: 170, width: 140, height: 210, dirX: 0.25, dirY: -1, force: 1160, shutterIndex: 2, turbineIndex: 2 }
    ],
    stroboscopes: [
      { x: 1545, y: 620, linkedGearIndices: [4, 5] },
      { x: 4595, y: 470, linkedGearIndices: [7, 8] }
    ],
    passengerDocks: [
      { x: 280, y: 690, count: 4, replenishInterval: 6.5 },
      { x: 1345, y: 620, count: 4, replenishInterval: 6.5 },
      { x: 1510, y: 620, count: 4, replenishInterval: 6.5 },
      { x: 2945, y: 530, count: 4, replenishInterval: 6.5 },
      { x: 4375, y: 470, count: 4, replenishInterval: 7.0 },
      { x: 6815, y: 340, count: 4, replenishInterval: 7.0 }
    ],
    checkpoints: [
      { x: 1340, y: 620 },
      { x: 4365, y: 470 }
    ],
    orbs: [
      [425, 555],
      [615, 540],
      [970, 560],
      [1690, 480],
      [2160, 490],
      [2470, 420],
      [3250, 415],
      [3810, 375],
      [4180, 350],
      [4915, 345],
      [5430, 320],
      [5820, 290],
      [6225, 225],
      [6590, 240]
    ],
    signs: [
      { x: 700, y: 642, text: "Every 3rd flash reverses belts! Flip headwind belts!" },
      { x: 2735, y: 530, text: "Ride moving platforms & watch hazards" }
    ],
    beacon: { x: 7315, y: 253 }
  },

  // ===========================================================================
  // LEVEL 5: AEOLIAN ZENITH (Very Hard / Finale)
  // ===========================================================================
  {
    id: 5,
    name: "Aeolian Zenith",
    subtitle: "Grand Wind Spire Finale",
    difficulty: "Very Hard",
    width: 8550,
    height: 1050,
    spawn: { x: 85, y: 615 },
    requiredOrbs: 16,
    requiredBoarded: 18,
    tuning: {
      gearSpeedMult: 1.68,
      gapHalfAngle: 0.25,
      flashCooldown: 0.50,
      freezeDuration: 1.05,
      freezeTolerance: 0.31,
      beltSpeed: 1.68,
      lullEnabled: true,
      lullConfig: { blow: 0.62, warn: 0.72, lull: 1.45 }
    },
    windConfig: {
      baseStrength: 1.1,
      minStrength: 0.3,
      maxStrength: 1.6
    },
    sectors: [
      { maxX: 2100, name: "Storm Approach" },
      { maxX: 4300, name: "Chrono Shutters" },
      { maxX: 6500, name: "Gale Gauntlet" },
      { maxX: 8800, name: "Aeolian Zenith" }
    ],
    platforms: [
      { x: 30, y: 690, width: 270, height: 46 },
      { x: 2040, y: 560, width: 280, height: 38 },
      { x: 5050, y: 440, width: 300, height: 38 },
      { x: 7700, y: 310, width: 770, height: 48 }
    ],
    turbines: [
      { x: 215, y: 545, radius: 76, mastHeight: 145 },
      { x: 2180, y: 385, radius: 84, mastHeight: 175 },
      { x: 5200, y: 265, radius: 86, mastHeight: 175 }
    ],
    gears: [
      { x: 215, y: 660, radius: 50, style: "slate", solid: false, direction: 1, baseSpeed: 1.9, turbineIndex: 0 },
      { x: 8300, y: 260, radius: 64, style: "slate", solid: false, direction: 1, baseSpeed: 2.1 },
      // Section 1: High-speed narrow-gap gear chain
      { x: 400, y: 676, radius: 70, style: "brass", direction: 1, baseSpeed: 1.85, angle: 0.3, turbineIndex: 0 },
      { x: 580, y: 658, radius: 66, style: "copper", direction: -1, baseSpeed: 1.95, angle: 1.7, turbineIndex: 0 },
      { x: 765, y: 640, radius: 68, style: "brass", direction: 1, baseSpeed: 1.92, angle: 2.4, turbineIndex: 0 },
      // Section 2: Gears after reversed conveyor & shutter
      { x: 1430, y: 598, radius: 68, style: "copper", direction: -1, baseSpeed: 1.98, angle: 0.8, turbineIndex: 0 },
      { x: 1625, y: 580, radius: 66, style: "brass", direction: 1, baseSpeed: 2.02, angle: 2.1, turbineIndex: 1 },
      // Section 3: Mid spire precision gears
      { x: 3290, y: 505, radius: 68, style: "brass", direction: 1, baseSpeed: 2.02, angle: 0.5, turbineIndex: 1 },
      { x: 3485, y: 488, radius: 66, style: "copper", direction: -1, baseSpeed: 2.08, angle: 1.9, turbineIndex: 1 },
      { x: 4655, y: 460, radius: 68, style: "brass", direction: 1, baseSpeed: 2.04, angle: 1.2, turbineIndex: 2 },
      { x: 4855, y: 448, radius: 68, style: "copper", direction: -1, baseSpeed: 2.1, angle: 2.6, turbineIndex: 2 },
      // Section 4: Zenith ascent
      { x: 6450, y: 385, radius: 68, style: "brass", direction: 1, baseSpeed: 2.12, angle: 0.4, turbineIndex: 2 },
      { x: 6645, y: 365, radius: 66, style: "copper", direction: -1, baseSpeed: 2.18, angle: 1.6, turbineIndex: 2 },
      { x: 7530, y: 325, radius: 68, style: "brass", direction: 1, baseSpeed: 2.15, angle: 0.9, turbineIndex: 2 }
    ],
    conveyors: [
      { x: 910, y: 625, width: 395, height: 26, baseSpeed: 185, direction: -1, turbineIndex: 0, reversible: true },
      { x: 3630, y: 478, width: 410, height: 26, baseSpeed: 195, direction: -1, turbineIndex: 1, reversible: true },
      { x: 5420, y: 425, width: 380, height: 26, baseSpeed: 195, direction: -1, turbineIndex: 2, reversible: true },
      { x: 6795, y: 350, width: 345, height: 26, baseSpeed: 185, direction: -1, turbineIndex: 2, reversible: true }
    ],
    shutters: [
      { x: 1835, y: 570, radius: 84, mode: "wheel", sectors: 6, baseSpeed: 0.92, direction: 1, turbineIndex: 1 },
      { x: 2480, y: 535, radius: 90, mode: "iris", baseSpeed: 0.95, turbineIndex: 1, cyclePhase: 0.3 },
      { x: 4250, y: 465, radius: 84, mode: "wheel", sectors: 6, baseSpeed: 0.98, direction: -1, turbineIndex: 1 },
      { x: 6220, y: 385, radius: 86, mode: "wheel", sectors: 6, baseSpeed: 1.02, direction: 1, turbineIndex: 2 },
      { x: 7315, y: 335, radius: 88, mode: "iris", baseSpeed: 1.0, turbineIndex: 2, cyclePhase: 1.1 }
    ],
    movingPlatforms: [
      { x: 2710, y: 515, dx: 240, dy: -30, width: 112, height: 24, speed: 1.55, phase: 0, turbineIndex: 1 },
      { x: 3010, y: 495, dx: 180, dy: 25, width: 110, height: 24, speed: 1.65, phase: 1.5, turbineIndex: 1 },
      { x: 4410, y: 460, dx: 140, dy: -35, width: 110, height: 24, speed: 1.65, phase: 0.8, turbineIndex: 2 },
      { x: 5890, y: 405, dx: 210, dy: -25, width: 112, height: 24, speed: 1.68, phase: 2.1, turbineIndex: 2 }
    ],
    lifts: [],
    hazards: [
      { x: 1090, y: 601, width: 44, height: 24, kind: "coil" },
      { x: 2160, y: 536, width: 46, height: 24, kind: "steam" },
      { x: 3810, y: 454, width: 46, height: 24, kind: "coil" },
      { x: 5180, y: 416, width: 48, height: 24, kind: "steam" },
      { x: 5580, y: 401, width: 46, height: 24, kind: "coil" },
      { x: 6945, y: 326, width: 46, height: 24, kind: "steam" }
    ],
    windStreams: [
      { x: 2410, y: 205, width: 140, height: 320, dirX: 0.35, dirY: -1, force: 1180, shutterIndex: 1, turbineIndex: 1 },
      { x: 7245, y: 145, width: 140, height: 195, dirX: 0.35, dirY: -1, force: 1180, shutterIndex: 4, turbineIndex: 2 }
    ],
    stroboscopes: [
      { x: 265, y: 690, linkedGearIndices: [2, 3] },
      { x: 2275, y: 560, linkedGearIndices: [7, 8] },
      { x: 5305, y: 440, linkedGearIndices: [9, 10] }
    ],
    passengerDocks: [
      { x: 235, y: 690, count: 4, replenishInterval: 6.5 },
      { x: 2095, y: 560, count: 4, replenishInterval: 6.5 },
      { x: 2235, y: 560, count: 4, replenishInterval: 6.5 },
      { x: 5105, y: 440, count: 4, replenishInterval: 6.5 },
      { x: 7760, y: 310, count: 4, replenishInterval: 7.0 },
      { x: 7930, y: 310, count: 4, replenishInterval: 7.0 }
    ],
    checkpoints: [
      { x: 2090, y: 560 },
      { x: 5100, y: 440 }
    ],
    orbs: [
      [400, 560],
      [765, 520],
      [1110, 540],
      [1430, 480],
      [1835, 445],
      [2480, 260],
      [2870, 415],
      [3290, 385],
      [3830, 380],
      [4250, 345],
      [4655, 340],
      [5600, 330],
      [6220, 265],
      [6645, 245],
      [6965, 255],
      [7530, 205]
    ],
    signs: [
      { x: 180, y: 690, text: "Zenith Finale: Fast gears, tight freeze, frequent lulls!" }
    ],
    beacon: { x: 8300, y: 223 }
  }
];
