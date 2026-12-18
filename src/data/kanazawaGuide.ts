export interface KanazawaHighlight {
  id: string;
  indexNum: number;
  title: string;
  category: string;
  durationMinutes: number;
  metaLabel: string;
  imageSrc: string;
  imageAlt: string;
  caption: string;
  imagePosition?: 'center' | 'top';
  description: string;
  walkMinutes: number;
  walkDestination: string;
  tipTimeHour: number;
  tipTimeMin: number;
  tipSummary: string;
}

export interface PaceStop {
  id: 'morning' | 'midday' | 'evening';
  label: string;
  startHour: number;
  startMin: number;
  endHour: number;
  endMin: number;
  stopTitle: string;
  guidance: string;
  distanceMeters: number;
  transitNote: string;
}

export interface HeritageEra {
  year: number;
  title: string;
  detail: string;
}

// Opening hero copy and featured pond photograph
export const HERO_DATA = {
  coordinates: '36°33\'40"N 136°39\'23"E · Ishikawa Prefecture · First-Time Visitors',
  intro:
    'Spared from wartime bombing and heavy tour-bus gridlock, Kanazawa preserves samurai lanes, gilded teahouses, and Japan’s finest strolling garden inside one walkable coastal city.',
  imageSrc: '/src/assets/images/hero_kanazawa_garden_1797578162452.jpg',
  imageAlt:
    'Morning mist drifting over Kasumigaike Pond and the two-legged stone lantern inside Kenroku-en Garden in Kanazawa',
  imageCaption:
    'First light across Kasumigaike Pond and the Kotojitoro stone lantern in Kenroku-en.',
};

// Quick summary figures shown below the hero photograph
export const KANAZAWA_SPECS = [
  {
    id: 'shinkansen',
    target: 150,
    startFrom: 0,
    format: 'hours-mins' as const,
    label: 'Direct Shinkansen from Tokyo',
  },
  {
    id: 'walk',
    target: 30,
    startFrom: 0,
    suffix: ' min',
    label: 'Walkable Historic Core',
  },
  {
    id: 'heritage',
    target: 400,
    startFrom: 0,
    suffix: '+ yrs',
    label: 'Intact Edo Craft Heritage',
  },
  {
    id: 'goldleaf',
    target: 99,
    startFrom: 0,
    suffix: '%',
    label: 'Of Japan’s Gold Leaf Crafted Here',
  },
];

export const MARQUEE_ITEMS = [
  '36°33\'40"N 136°39\'23"E',
  'Kanazawa, Ishikawa',
  'Kenroku-en Garden',
  'Higashi Chaya District',
  'Omicho Coastal Market',
  '99% Kinpaku Gold Leaf',
];

// Primary stops with local photos, walking times, and arrival tips
export const HIGHLIGHTS: KanazawaHighlight[] = [
  {
    id: 'kenroku-en',
    indexNum: 1,
    title: 'Kenroku-en Garden',
    category: 'Strolling Garden',
    durationMinutes: 90,
    metaLabel: 'Opens 07:00',
    imageSrc: '/src/assets/images/highlight_kenrokuen_teahouse_1797578163009.jpg',
    imageAlt:
      'Traditional wooden teahouse pavilion beside a moss-bordered pond and sculpted pines in Kenroku-en Garden',
    caption: 'Cedar teahouse overlooking mossy stone banks and hand-braced pines in Kenroku-en.',
    imagePosition: 'center',
    description:
      'Ranked among Japan’s Three Great Gardens, Kenroku-en rewards slow wandering past stone bridges, plum groves, and seasonal yukitsuri pine ropes. Pause at the lakeside pavilion for whisked matcha before crossing into Kanazawa Castle Park.',
    walkMinutes: 15,
    walkDestination: 'level walk north along the castle moat to Higashi Chaya',
    tipTimeHour: 8,
    tipTimeMin: 0,
    tipSummary:
      'Enter through Katsurazaka Gate before 08:00—early entry opens at 07:00 with quiet pond reflections before tour groups arrive.',
  },
  {
    id: 'higashi-chaya',
    indexNum: 2,
    title: 'Higashi Chaya District',
    category: '1820 Teahouse Quarter',
    durationMinutes: 60,
    metaLabel: 'Best before 09:00',
    imageSrc: '/src/assets/images/highlight_higashi_chaya_1797578164005.jpg',
    imageAlt:
      'Quiet early-morning stone street lined with dark-wood Edo-period machiya teahouses in Higashi Chaya',
    caption: 'Preserved koushi bamboo lattice facades along the main lane of Higashi Chaya.',
    imagePosition: 'center',
    description:
      'Two-story wooden machiya facades preserve the quiet drama of an 1820s geisha quarter. Step inside historic tatami rooms at Shima Teahouse, or watch artisans beat gold leaf to a ten-thousandth of a millimeter.',
    walkMinutes: 14,
    walkDestination: 'riverside stroll across the Asano River to Omicho Market',
    tipTimeHour: 9,
    tipTimeMin: 30,
    tipSummary:
      'Arrive at Shima Teahouse right at 09:30 opening, then cross Asano River Bridge on foot for quieter cedar backstreets.',
  },
  {
    id: 'omicho-market',
    indexNum: 3,
    title: 'Omicho Market',
    category: '170+ Coastal Stalls',
    durationMinutes: 60,
    metaLabel: 'Lunch 11:00–13:30',
    imageSrc: '/src/assets/images/highlight_omicho_market_1797578164076.jpg',
    imageAlt:
      'Fresh sweet shrimp, snow crab, and sashimi arranged on crushed ice at an Omicho Market stall in Kanazawa',
    caption: 'Morning catch from the Sea of Japan displayed on cedar trays at Omicho Market.',
    imagePosition: 'top',
    description:
      'Kanazawa’s covered kitchen has fed the city for over three centuries with cold-water seafood off the Sea of Japan. Pull up a counter stool for sweet amaebi shrimp, seared blackthroat seaperch, and winter snow crab over warm rice.',
    walkMinutes: 12,
    walkDestination: 'walk back to Kanazawa Station East Gate',
    tipTimeHour: 11,
    tipTimeMin: 15,
    tipSummary:
      'Take a counter stool by 11:15 instead of 12:30—sweet amaebi shrimp and grilled nodoguro often sell out shortly after noon.',
  },
];

// Milestones that shaped Kanazawa from castle town to bullet train destination
export const CRAFT_TIMELINE: HeritageEra[] = [
  {
    year: 1583,
    title: 'Maeda Clan Patronage Begins',
    detail:
      'Lord Maeda Toshiie enters Kanazawa Castle, founding a peaceful castle town that channels wealth into gardens, tea ceremony, lacquerware, and silk dyeing rather than warfare.',
  },
  {
    year: 1690,
    title: 'Kenroku-en Takes Shape',
    detail:
      'Generations of Maeda lords expand the outer castle grounds into a spacious strolling landscape engineered around gravity-fed mountain waterways.',
  },
  {
    year: 1820,
    title: 'Higashi Chaya Preserved',
    detail:
      'Designated teahouse lanes with fine cedar latticework establish the architectural streetscape still standing intact today.',
  },
  {
    year: 2015,
    title: 'Hokuriku Shinkansen Arrives',
    detail:
      'High-speed rail links Tokyo directly to Kanazawa’s timber-lattice Tsuzumi-mon Gate in two and a half hours.',
  },
];

export const PRACTICAL_TIP = {
  kicker: '03. First Timer Tip',
  headline: 'Stay one night, and walk the morning loop in reverse',
  summary:
    'Most first-time visitors squeeze Kanazawa into a hurried midday day-trip between Tokyo and Kyoto—arriving right as lunch lines peak. Instead, sleep near Korinbo or Kanazawa Station, start early at Higashi Chaya, and finish at Omicho Market before noon.',
  lockerYen: 600,
  busPassYen: 800,
};

// First timer itinerary pacing grouped by morning, midday, and evening
export const PACE_STOPS: PaceStop[] = [
  {
    id: 'morning',
    label: 'Morning',
    startHour: 8,
    startMin: 0,
    endHour: 10,
    endMin: 45,
    stopTitle: 'Higashi Chaya, then Kenroku-en',
    guidance:
      'Start at Higashi Chaya while the stone lanes are empty and morning light hits the dark cedar shutters. Walk south across the river to enter Kenroku-en before mid-morning tour buses arrive.',
    distanceMeters: 1400,
    transitNote: 'Walk on foot along flat riverside paths',
  },
  {
    id: 'midday',
    label: 'Midday',
    startHour: 11,
    startMin: 30,
    endHour: 13,
    endMin: 15,
    stopTitle: 'Early Lunch at Omicho Market',
    guidance:
      'Arrive at Omicho Market half an hour before noon to claim a counter stool without a 45-minute queue. Order a seasonal kaisendon bowl or grilled nodoguro.',
    distanceMeters: 950,
    transitNote: 'Downhill stroll from Kenroku-en North Gate',
  },
  {
    id: 'evening',
    label: 'Evening',
    startHour: 17,
    startMin: 30,
    endHour: 20,
    endMin: 0,
    stopTitle: 'Nagamachi Samurai Walls & Station',
    guidance:
      'After day-trippers board the late-afternoon trains, stroll the earthen walls of Nagamachi and enjoy unhurried Kanazawa oden near Korinbo before returning to your hotel.',
    distanceMeters: 1600,
    transitNote: 'Kanazawa Loop Bus or evening walk to Station',
  },
];

// Main rail connections into Kanazawa Station
export const ARRIVAL_ROUTES = [
  {
    origin: 'From Tokyo Station',
    route: 'Hokuriku Shinkansen (Kagayaki)',
    minutes: 150,
    note: 'Hourly reserved-seat trains run directly from Tokyo and Ueno to Kanazawa Station with zero transfers.',
  },
  {
    origin: 'From Kyoto or Osaka',
    route: 'Thunderbird Express + Hokuriku Shinkansen',
    minutes: 135,
    note: 'A quick cross-platform transfer at Tsuruga Station connects Kansai seamlessly to Kanazawa.',
  },
];
