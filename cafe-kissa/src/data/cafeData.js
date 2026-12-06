export const CAFE_META = {
  brand: 'KISSA SORA',
  kanji: '喫茶 空',
  district: 'Nakagyo-ku, Kyoto',
  coordinates: '35.0116° N, 135.7681° E',
  hours: '07:30 — 21:00 DAILY',
  address: '412 Yanaginobanba-dori, Kyoto 604-8122',
};

export const INLINE_IMAGES = {
  dripperPill: {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=480&q=80',
    alt: 'Hand pour-over coffee extraction into glass vessel',
  },
  matchaPill: {
    src: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=480&q=80',
    alt: 'Ceremonial Kyoto matcha froth in stoneware chawan',
  },
};

export const MARQUEE_ROW_A = [
  'LOT 042 · UJI SAMIDORI · 1ST HARVEST',
  '93.0°C · 620 MICRONS · 1:15.5 RATIO',
  'ETHIOPIA WORKA SAKARO · 2,140M',
  'BERGAMOT · WHITE PEACH · JASMINE',
  'CEREMONIAL CHASEN WHISK · 76°C',
  '19.8% EXTRACTION YIELD · 1.38% TDS',
];

export const MARQUEE_ROW_B = [
  'FLUTED SHIGARAKI STONEWARE',
  'SMALL-BATCH DRUM ROAST · KYOTO',
  'BLACK SESAME & YUZU SHOKUPAN',
  'COLD DRIP TOWER · 14-HOUR STEEP',
  'COLOMBIA EL PARAISO GESHA · 1,950M',
  'ROASTED HOJICHA TONIC · CLARIFIED',
];

// Mathematically verified 12-col gapless Bento Grid (Row1-2: 14+5+5=24, Row3: 4+8=12)
export const BENTO_CARDS = [
  {
    id: 'uji-ceremony',
    spanClass: 'lg:col-span-7 lg:row-span-2 min-h-[380px] lg:min-h-[540px]',
    tag: 'First Harvest · Uji',
    title: 'Shade-Grown Samidori Whisked to Micro-Foam',
    subtitle: 'Stone-milled in 40g hourly batches and steeped at 76°C for dense umami sweetness without astringency.',
    metric: '76.0°C / 18s WHISK',
    image: 'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=1200&q=82',
    alt: 'Matcha green tea preparation in handmade ceramic bowl',
    tone: 'dark',
  },
  {
    id: 'roast-curve',
    spanClass: 'lg:col-span-5 lg:row-span-1 min-h-[255px]',
    tag: 'Roast Telemetry',
    title: 'Infrared Drum Profiling',
    subtitle: 'First crack monitored to 0.2°C resolution for translucent floral clarity.',
    metric: '198.4°C DROP',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=960&q=82',
    alt: 'Freshly roasted specialty coffee beans cooling tray',
    tone: 'light',
  },
  {
    id: 'water-chemistry',
    spanClass: 'lg:col-span-5 lg:row-span-1 min-h-[255px]',
    tag: 'Mineral Balance',
    title: 'Kyoto Soft Well Water',
    subtitle: 'Remineralized to 42 ppm GH and 24 ppm KH for crisp citrus separation.',
    metric: '42 PPM GH',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=960&q=82',
    alt: 'Pour-over coffee carafe beside warm minimalist counter',
    tone: 'matcha',
  },
  {
    id: 'slow-drip',
    spanClass: 'lg:col-span-4 lg:row-span-1 min-h-[260px]',
    tag: '14h Cold Steep',
    title: 'Kyoto Tower Extraction',
    subtitle: 'One ice drop every 2.2 seconds through dark amber Ethiopian naturals.',
    metric: '14H / 4°C',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=82',
    alt: 'Iced cold brew coffee served in tall glass',
    tone: 'light',
  },
  {
    id: 'tasting-flight',
    spanClass: 'lg:col-span-8 lg:row-span-1 min-h-[260px]',
    tag: 'Counter Omakase',
    title: 'Three-Temperature Sensory Tasting Flight',
    subtitle: 'Experience one single-estate lot across hot pour-over, chilled clarity shot, and aerated espresso tonic paired with black sesame wagashi.',
    metric: '3 EXPRESSIONS / 45 MIN',
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimalist Kyoto-inspired coffee counter interior',
    tone: 'dark',
  },
];

export const RITUAL_STAGES = [
  {
    id: 'roast',
    step: 'I',
    label: 'Light Nordic-Kyoto Roast',
    caption: 'High-altitude dense cherries develop caramel sweetness in 9m 18s without scorching delicate floral aromatics.',
    spec: 'DEV RATIO 14.2%',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=82',
    alt: 'Specialty espresso and coffee craft ritual',
  },
  {
    id: 'grind',
    step: 'II',
    label: '98mm Flat-Burr Alignment',
    caption: 'Zero-retention single dosing calibrated in 10-micron steps for unimodal particle distribution and zero muddy fines.',
    spec: '620 MICRON TARGET',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=82',
    alt: 'Precision barista coffee cup presentation',
  },
  {
    id: 'bloom',
    step: 'III',
    label: '45-Second CO2 Degas Bloom',
    caption: 'Spiral saturation in our fluted Shigaraki dripper evacuates trapped roast gas before main pulse pours begin.',
    spec: '3X DOSE WATER',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=82',
    alt: 'Gooseneck kettle pouring hot water onto blooming coffee bed',
  },
  {
    id: 'whisk',
    step: 'IV',
    label: '80-Prong Bamboo Chasen',
    caption: 'Rapid wrist oscillation suspends stone-ground Samidori tea leaves into a luminous jade emulsion.',
    spec: '76°C CEREMONIAL',
    image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=82',
    alt: 'Velvety ceremonial matcha bowl',
  },
];

export const CULTIVARS = [
  {
    id: 'ethiopia-worka',
    name: 'Ethiopia Worka Sakaro',
    origin: 'Gedeb, Yirgacheffe · 2,140m',
    process: 'Washed Heirloom',
    liquidColor: '#6E3417',
    bedColor: '#3B2214',
    defaultGrind: 610,
    defaultTemp: 93,
    defaultRatio: 15.5,
    idealGrind: 610,
    idealTemp: 93,
    idealRatio: 15.5,
    price: 9.5,
    baseNotes: ['Bergamot', 'White Peach', 'Jasmine Blossom'],
    profile: { acidity: 86, sweetness: 82, body: 58, umami: 40 },
  },
  {
    id: 'uji-samidori',
    name: 'Uji Samidori First Harvest',
    origin: 'Uji, Kyoto Prefecture · 180m',
    process: '28-Day Shade Stone-Milled',
    liquidColor: '#4D6B53',
    bedColor: '#34523A',
    defaultGrind: 340,
    defaultTemp: 76,
    defaultRatio: 13.0,
    idealGrind: 340,
    idealTemp: 76,
    idealRatio: 13.0,
    price: 11.0,
    baseNotes: ['Sweet Kelp', 'Pistachio Cream', 'Young Bamboo'],
    profile: { acidity: 34, sweetness: 88, body: 84, umami: 96 },
  },
  {
    id: 'colombia-gesha',
    name: 'Colombia El Paraiso Gesha',
    origin: 'Cauca, Colombia · 1,950m',
    process: 'Thermal Shock Double Anaerobic',
    liquidColor: '#8B451D',
    bedColor: '#472816',
    defaultGrind: 650,
    defaultTemp: 91,
    defaultRatio: 16.0,
    idealGrind: 650,
    idealTemp: 91,
    idealRatio: 16.0,
    price: 13.5,
    baseNotes: ['Mandarin Zest', 'Oolong Tea', 'Hibiscus Honey'],
    profile: { acidity: 90, sweetness: 87, body: 64, umami: 48 },
  },
  {
    id: 'sumatra-miso',
    name: 'Sumatra Kinto Dark Roast',
    origin: 'Aceh Gayo, Indonesia · 1,550m',
    process: 'Wet-Hulled Slow Caramel',
    liquidColor: '#2B160B',
    bedColor: '#1E110A',
    defaultGrind: 720,
    defaultTemp: 88,
    defaultRatio: 14.0,
    idealGrind: 720,
    idealTemp: 88,
    idealRatio: 14.0,
    price: 8.5,
    baseNotes: ['Dark Cacao', 'Roasted Cedar', 'Smoked Maple'],
    profile: { acidity: 42, sweetness: 76, body: 94, umami: 72 },
  },
];

export function computeBrewTelemetry(cultivar, grind, temp, ratio) {
  const grindDelta = (cultivar.idealGrind - grind) / 140; // finer grind increases extraction
  const tempDelta = (temp - cultivar.idealTemp) / 8; // hotter water increases extraction
  const ratioDelta = (ratio - cultivar.idealRatio) / 4; // wider ratio raises yield, lowers TDS

  const rawYield = 20.1 + grindDelta * 1.9 + tempDelta * 1.4 + ratioDelta * 1.2;
  const extractionYield = Math.max(15.2, Math.min(24.8, Number(rawYield.toFixed(1))));

  const rawTds = 1.42 + grindDelta * 0.14 + tempDelta * 0.08 - ratioDelta * 0.19;
  const tds = Math.max(1.05, Math.min(1.85, Number(rawTds.toFixed(2))));

  const brewSeconds = Math.round(
    145 + (cultivar.idealGrind - grind) * 0.16 + (ratio - 14) * 7
  );
  const clampedSeconds = Math.max(85, Math.min(240, brewSeconds));

  const acidity = Math.max(
    18,
    Math.min(98, Math.round(cultivar.profile.acidity - grindDelta * 14 + tempDelta * 9))
  );
  const sweetness = Math.max(
    22,
    Math.min(98, Math.round(cultivar.profile.sweetness - Math.abs(grindDelta) * 16 - Math.abs(tempDelta) * 10))
  );
  const body = Math.max(
    20,
    Math.min(98, Math.round(cultivar.profile.body + grindDelta * 10 - ratioDelta * 18))
  );
  const umami = Math.max(
    18,
    Math.min(98, Math.round(cultivar.profile.umami + (temp <= 82 ? 8 : -tempDelta * 8)))
  );

  let verdict = 'Balanced Sweet Spot';
  if (extractionYield < 18.2) {
    verdict = 'Bright & Under-Extracted (Try Finer Grind)';
  } else if (extractionYield > 22.0) {
    verdict = 'Dense & Dry Finish (Try Coarser Grind)';
  } else if (tds > 1.55) {
    verdict = 'Syrupy Concentration';
  }

  return {
    extractionYield,
    tds,
    brewSeconds: clampedSeconds,
    verdict,
    radar: { acidity, sweetness, body, umami },
  };
}

export const ORIGINS_ACCORDION = [
  {
    id: 'uji',
    region: 'Uji River Valley',
    country: 'Kyoto, Japan',
    elevation: '180M',
    coordinates: '34.8842° N, 135.8009° E',
    summary: 'Tencha leaves shaded under reed screens for 28 days before slow granite milling at 40 grams per hour.',
    image: 'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=900&q=82',
    alt: 'Ceremonial Uji matcha powder and bamboo whisk',
  },
  {
    id: 'gedeb',
    region: 'Worka Sakaro',
    country: 'Gedeb, Ethiopia',
    elevation: '2,140M',
    coordinates: '5.9181° N, 38.2844° E',
    summary: 'High-elevation washed heirloom micro-lots dried on raised bamboo beds under crisp highland mist.',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=82',
    alt: 'Roasted specialty Ethiopian coffee beans',
  },
  {
    id: 'cauca',
    region: 'El Paraiso Estate',
    country: 'Cauca, Colombia',
    elevation: '1,950M',
    coordinates: '2.6819° N, 76.5333° W',
    summary: 'Anaerobic thermal-shock fermentation preserves delicate stone-fruit esters and silky oolong tea finish.',
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=900&q=82',
    alt: 'Warm specialty pour-over espresso art',
  },
  {
    id: 'aceh',
    region: 'Aceh Gayo Highlands',
    country: 'Sumatra, Indonesia',
    elevation: '1,550M',
    coordinates: '4.6231° N, 96.8492° E',
    summary: 'Volcanic loam cultivars roasted slow into dark cacao and warm hinoki cedar depth.',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=82',
    alt: 'Rich dark coffee crema shot',
  },
];

export const MENU_CATEGORIES = [
  'All',
  'Pour-Over',
  'Ceremonial Matcha',
  'Signature Tonic',
  'Wagashi & Bake',
];

export const MENU_ITEMS = [
  {
    id: 'menu-geisha',
    name: 'El Paraiso Gesha V60',
    category: 'Pour-Over',
    price: 13.5,
    temp: '91°C',
    notes: 'Mandarin zest, jasmine oolong, clover honey',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
    alt: 'Hand poured Gesha filter coffee',
  },
  {
    id: 'menu-worka',
    name: 'Worka Sakaro Filter',
    category: 'Pour-Over',
    price: 9.5,
    temp: '93°C',
    notes: 'Bergamot tea, white peach, crisp lime finish',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    alt: 'Single origin filter coffee cup',
  },
  {
    id: 'menu-koicha',
    name: 'Uji Samidori Usucha',
    category: 'Ceremonial Matcha',
    price: 11.0,
    temp: '76°C',
    notes: 'First-harvest jade micro-foam, toasted pistachio',
    image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80',
    alt: 'Whisked ceremonial Uji matcha',
  },
  {
    id: 'menu-iced-matcha',
    name: 'Yuzu Cloud Matcha Latte',
    category: 'Ceremonial Matcha',
    price: 10.5,
    temp: '4°C',
    notes: 'Oat cream cold foam, Kochi yuzu peel, emerald pour',
    image: 'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=700&q=80',
    alt: 'Iced green matcha specialty latte',
  },
  {
    id: 'menu-hojicha-tonic',
    name: 'Clarified Hojicha Espresso Tonic',
    category: 'Signature Tonic',
    price: 10.0,
    temp: '3°C',
    notes: 'Roasted twig tea infusion, double ristretto, botanical fizz',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80',
    alt: 'Chilled espresso tonic in tall fluted glass',
  },
  {
    id: 'menu-hinoki-cortado',
    name: 'Smoked Hinoki Miso Cortado',
    category: 'Signature Tonic',
    price: 8.75,
    temp: '62°C',
    notes: 'White Kyoto miso caramel, velvety micro-milk, cacao',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80',
    alt: 'Artisan cortado in stoneware cup',
  },
  {
    id: 'menu-kurogoma',
    name: 'Black Sesame Financier',
    category: 'Wagashi & Bake',
    price: 6.5,
    temp: 'WARM',
    notes: 'Browned cultured butter, roasted kurogoma paste',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80',
    alt: 'Artisan baked pastry on ceramic plate',
  },
  {
    id: 'menu-matcha-terrine',
    name: 'Uji Matcha Nama Terrine',
    category: 'Wagashi & Bake',
    price: 8.0,
    temp: 'CHILLED',
    notes: 'Valrhona ivory ganache, bitter ceremonial dusting',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80',
    alt: 'Minimalist plated patisserie dessert',
  },
];
