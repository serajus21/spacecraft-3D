/** Every word of the interface that is not in worlds.ts or settings.ts, so that Bangla can one day stand beside it. */
export const WORDS = {
  title: 'Spacecraft-3D',
  begin: 'Press any key',
  doors: { continue: 'Continue', voyage: 'Voyage', worlds: 'Worlds', ship: 'Ship', vehicles: 'Vehicles',
    logbook: 'Logbook', settings: 'Settings' },
  tools: { back: 'Back', readings: 'Readings', explain: 'Explain this', fullScreen: 'Full screen' },

  home: ['What is real here?', 'Nothing yet but the names. The worlds are painted from imagination, the stars are scattered by rule, and the worlds follow one another far more quickly than any voyage could bring them. This is an overture.',
    'The true sky, with measured maps and real stars, comes in Stage 2.'],
  worldsNote: 'The picture is imagined for now. Measured maps come in Stage 2.',
  ship: { name: 'Insaloft Spravel',
    readings: [['Ring', '42 m across'], ['Turning', '4 times a minute'], ['Weight in the ring', '0.38 of Earth’s']],
    why: ['Her shape', 'You walk on the inside of the ring. Along the middle you float.',
      'Four long tanks lie behind the ring, and the engine stands as far from the crew as the ship allows. The swept wings are radiators: in space, heat can leave only as light.',
      'She is our own invention. You may go aboard in Stage 3.'] },
  voyage: { name: 'Voyage', note: 'The map of the solar system opens in Stage 2, and the first voyage sets sail in Stage 4.' },
  logbook: { name: 'Logbook', note: 'No photographs yet. The camera arrives in Stage 2.' },

  voyages: { name: 'Continue', where: 'Where you left off', anew: 'Begin anew', sure: 'Press again to begin anew',
    toFile: 'Save to a file', fromFile: 'Open a file', saved: 'The file is in your downloads.',
    opened: 'Opened.', failed: 'That file could not be opened.', fileName: 'spacecraft-3d-save.json' },
  pause: { name: 'Paused', resume: 'Resume', voyages: 'Saves', settings: 'Settings', home: 'First screen' },

  yard: {
    why: ['Why do I not slow down?', 'On Earth, a push must be kept up, because the ground and the air push back. Here nothing does. Once moving, you move for ever, until something pushes the other way.',
      'a = F / m', 'The engine gives you acceleration, not speed. To stop, you must push for as long again. Hold “steady” and the small thrusters will do it for you.'],
    whyFloating: ['Why did I not fall behind?', 'You left the craft with the very speed it had, so you and it go on side by side, as if both were still. This is why no braking is needed for a spacewalk.',
      'v = v₀ + ω × r', 'If the craft was spinning, you carry away the speed of its hatch as well.'],
    honest: 'A training yard. Earth’s size and distance are true; its pull is not yet at work, and you can pass through things.',
    you: 'You are', in: { cube: 'In the cube', sled: 'On the sled' }, floating: 'Floating free',
    speed: 'Speed', ring: 'To the ring', engine: 'Engine', sun: 'To the Sun', off: 'Off' },

  settings: { name: 'Settings', later: 'Dimmed choices are remembered. They take effect when their stage is built.',
    press: 'Press a key', restore: 'Restore the first keys', mouse: 'Look', mouseKey: 'Mouse', escape: 'Pause, back' },
  keys: { ahead: 'Nose down, forward', back: 'Nose up, back', left: 'Left', right: 'Right', rollLeft: 'Roll left',
    rollRight: 'Roll right', more: 'More engine, stronger', less: 'Less engine, down', steady: 'Hold steady',
    use: 'Board, leave', view: 'Change view', readings: 'Readings', explain: 'Explain this', pause: 'Pause' },

  noGraphics: 'This browser could not start WebGL 2, which draws the moving view. You are seeing a still picture.',
  noYard: 'Without WebGL 2 there is nothing to fly through. Please try another browser.',
} as const;
