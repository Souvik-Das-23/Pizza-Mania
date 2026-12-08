export type PizzaId =
  | 'margherita'
  | 'diavola'
  | 'tartufo'
  | 'burrata'
  | 'pistacchio'
  | 'quattro';

export type CrustId = 'neapolitan' | 'sourdough' | 'charcoal';

export type ExtraToppingId =
  | 'extraPepperoni'
  | 'extraBasil'
  | 'burrataCrown'
  | 'truffleDrizzle'
  | 'extraOlives';

export interface CrustOption {
  id: CrustId;
  name: string;
  subtitle: string;
  priceDelta: number;
  baseColor: string;
  bakeColor: string;
  charIntensity: number;
}

export interface ExtraToppingOption {
  id: ExtraToppingId;
  name: string;
  price: number;
  badgeColor: string;
}

export interface PizzaToppingsConfig {
  pepperoni: number;
  basil: number;
  mozzarella: number;
  mushroom: number;
  olive: number;
  cherryTomato: number;
  onion: number;
  prosciutto: number;
  arugula: number;
  pistachio: number;
  parmigiano: number;
  burrataCenter: boolean;
  drizzleColor?: string;
}

export interface PizzaSpec {
  id: PizzaId;
  name: string;
  italianSubtitle: string;
  price: number;
  calories: string;
  bakeTime: string;
  ovenTemp: string;
  heatLevel: 0 | 1 | 2 | 3;
  description: string;
  ingredients: string[];
  accentColor: string;
  sauceColor: string;
  sauceRoughness: number;
  cheeseColor: string;
  cheeseIntensity: number;
  toppings: PizzaToppingsConfig;
}

export const CRUST_OPTIONS: CrustOption[] = [
  {
    id: 'neapolitan',
    name: 'Neapolitan 00',
    subtitle: 'Airy blistered cornicione, 48h ferment',
    priceDelta: 0,
    baseColor: '#ede0c8',
    bakeColor: '#d99e58',
    charIntensity: 0.72,
  },
  {
    id: 'sourdough',
    name: '72h Sourdough',
    subtitle: 'Deep nutty tang, crisp golden crust',
    priceDelta: 2,
    baseColor: '#e2cba5',
    bakeColor: '#c9843b',
    charIntensity: 0.88,
  },
  {
    id: 'charcoal',
    name: 'Activated Charcoal',
    subtitle: 'Obsidian volcanic dough, ultra-light crumb',
    priceDelta: 3,
    baseColor: '#363434',
    bakeColor: '#252323',
    charIntensity: 0.45,
  },
];

export const EXTRA_TOPPINGS: ExtraToppingOption[] = [
  { id: 'burrataCrown', name: 'Pugliese Burrata', price: 4, badgeColor: '#f7f1e3' },
  { id: 'extraPepperoni', name: 'Cupped Pepperoni', price: 3, badgeColor: '#c83220' },
  { id: 'extraBasil', name: 'Sweet Basil', price: 1.5, badgeColor: '#4e8a45' },
  { id: 'truffleDrizzle', name: 'Black Truffle Oil', price: 3.5, badgeColor: '#463322' },
  { id: 'extraOlives', name: 'Kalamata Olives', price: 2, badgeColor: '#2b1e28' },
];

export const PIZZAS: PizzaSpec[] = [
  {
    id: 'margherita',
    name: 'Margherita Regina',
    italianSubtitle: 'San Marzano DOP · Fior di Latte · Basilico',
    price: 16,
    calories: '780 kcal',
    bakeTime: '85 sec',
    ovenTemp: '485°C',
    heatLevel: 0,
    description:
      'Crushed Mount Vesuvius San Marzano tomatoes, hand-torn fior di latte pearls, garden sweet basil, and cold-pressed Sicilian olive oil.',
    ingredients: ['San Marzano DOP', 'Fior di Latte', 'Fresh Sweet Basil', 'Sicilian EVOO', 'Sea Salt'],
    accentColor: '#D9381E',
    sauceColor: '#b92214',
    sauceRoughness: 0.24,
    cheeseColor: '#f5ead2',
    cheeseIntensity: 0.82,
    toppings: {
      pepperoni: 0,
      basil: 12,
      mozzarella: 18,
      mushroom: 0,
      olive: 0,
      cherryTomato: 6,
      onion: 0,
      prosciutto: 0,
      arugula: 0,
      pistachio: 0,
      parmigiano: 10,
      burrataCenter: false,
      drizzleColor: '#b8962e',
    },
  },
  {
    id: 'diavola',
    name: 'Diavola Piccante',
    italianSubtitle: 'Calabrian Chili · Cupped Pepperoni · Hot Honey',
    price: 19,
    calories: '940 kcal',
    bakeTime: '90 sec',
    ovenTemp: '490°C',
    heatLevel: 3,
    description:
      'Crisped natural-casing pepperoni cups curled in the wood fire, spicy Calabrian chili tomato sauce, smoked provola, and wildflower hot honey.',
    ingredients: ['Cupped Pepperoni', 'Calabrian Chili Sauce', 'Smoked Provola', 'Hot Honey', 'Kalamata Olives'],
    accentColor: '#EF4444',
    sauceColor: '#9e1911',
    sauceRoughness: 0.22,
    cheeseColor: '#f2dfb8',
    cheeseIntensity: 0.88,
    toppings: {
      pepperoni: 22,
      basil: 6,
      mozzarella: 14,
      mushroom: 0,
      olive: 8,
      cherryTomato: 0,
      onion: 6,
      prosciutto: 0,
      arugula: 0,
      pistachio: 0,
      parmigiano: 8,
      burrataCenter: false,
      drizzleColor: '#d97706',
    },
  },
  {
    id: 'tartufo',
    name: 'Tartufo & Funghi',
    italianSubtitle: 'Black Truffle Crema · Roasted Cremini · Parmigiano',
    price: 22,
    calories: '860 kcal',
    bakeTime: '85 sec',
    ovenTemp: '475°C',
    heatLevel: 0,
    description:
      'Velvety Umbrian black truffle cream base layered with wood-roasted cremini mushrooms, melted fior di latte, thyme, and 24-month Parmigiano curls.',
    ingredients: ['Black Truffle Crema', 'Wood-Roasted Cremini', 'Fior di Latte', '24m Parmigiano', 'Fresh Thyme'],
    accentColor: '#D4A373',
    sauceColor: '#6f5a44',
    sauceRoughness: 0.34,
    cheeseColor: '#f4ebd9',
    cheeseIntensity: 0.92,
    toppings: {
      pepperoni: 0,
      basil: 5,
      mozzarella: 16,
      mushroom: 22,
      olive: 0,
      cherryTomato: 0,
      onion: 8,
      prosciutto: 0,
      arugula: 0,
      pistachio: 0,
      parmigiano: 18,
      burrataCenter: false,
      drizzleColor: '#3a2c1d',
    },
  },
  {
    id: 'burrata',
    name: 'Burrata & Crudo',
    italianSubtitle: 'Whole Burrata Crown · Prosciutto di Parma · Arugula',
    price: 24,
    calories: '910 kcal',
    bakeTime: '80 sec',
    ovenTemp: '480°C',
    heatLevel: 0,
    description:
      'Blistered San Marzano canvas crowned post-bake with an entire chilled Pugliese burrata, ribbons of 18-month Prosciutto di Parma, and peppery arugula.',
    ingredients: ['Whole Burrata Crown', 'Prosciutto di Parma', 'San Marzano DOP', 'Wild Arugula', 'Aged Balsamic'],
    accentColor: '#F2A65A',
    sauceColor: '#be2617',
    sauceRoughness: 0.25,
    cheeseColor: '#f7efe0',
    cheeseIntensity: 0.7,
    toppings: {
      pepperoni: 0,
      basil: 6,
      mozzarella: 10,
      mushroom: 0,
      olive: 0,
      cherryTomato: 8,
      onion: 0,
      prosciutto: 14,
      arugula: 16,
      pistachio: 0,
      parmigiano: 12,
      burrataCenter: true,
      drizzleColor: '#2c1810',
    },
  },
  {
    id: 'pistacchio',
    name: 'Pistacchio & Mortadella',
    italianSubtitle: 'Bronte Pistachio Velouté · Mortadella · Stracciatella',
    price: 23,
    calories: '950 kcal',
    bakeTime: '85 sec',
    ovenTemp: '475°C',
    heatLevel: 0,
    description:
      'Sicilian Bronte pistachio crema paired with silky folded mortadella, fresh stracciatella cream, toasted crushed pistachios, and Meyer lemon zest.',
    ingredients: ['Bronte Pistachio Crema', 'Artisan Mortadella', 'Stracciatella', 'Roasted Pistachios', 'Lemon Zest'],
    accentColor: '#84B067',
    sauceColor: '#6f8f4d',
    sauceRoughness: 0.36,
    cheeseColor: '#f8f3e8',
    cheeseIntensity: 0.85,
    toppings: {
      pepperoni: 0,
      basil: 8,
      mozzarella: 14,
      mushroom: 0,
      olive: 0,
      cherryTomato: 0,
      onion: 0,
      prosciutto: 12,
      arugula: 0,
      pistachio: 28,
      parmigiano: 10,
      burrataCenter: false,
      drizzleColor: '#769c46',
    },
  },
  {
    id: 'quattro',
    name: 'Quattro Formaggi Fumè',
    italianSubtitle: 'Smoked Scamorza · Gorgonzola · Parmigiano · Caramelized Onion',
    price: 20,
    calories: '980 kcal',
    bakeTime: '88 sec',
    ovenTemp: '485°C',
    heatLevel: 1,
    description:
      'A molten symphony of smoked scamorza, creamy gorgonzola dolce, fior di latte, and aged Parmigiano balanced with sweet charred red onions and black pepper.',
    ingredients: ['Smoked Scamorza', 'Gorgonzola Dolce', 'Fior di Latte', 'Caramelized Onion', 'Cracked Pepper'],
    accentColor: '#EAB308',
    sauceColor: '#e8d7b7',
    sauceRoughness: 0.28,
    cheeseColor: '#f7e5b4',
    cheeseIntensity: 1.0,
    toppings: {
      pepperoni: 0,
      basil: 6,
      mozzarella: 20,
      mushroom: 6,
      olive: 6,
      cherryTomato: 4,
      onion: 14,
      prosciutto: 0,
      arugula: 0,
      pistachio: 0,
      parmigiano: 22,
      burrataCenter: false,
      drizzleColor: '#c79738',
    },
  },
];

export interface ScrollChapter {
  id: string;
  number: string;
  label: string;
  shortTitle: string;
  range: [number, number];
}

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  { id: 'hero', number: '01', label: 'The Dough', shortTitle: 'Flour & Fold', range: [0, 0.17] },
  { id: 'prep', number: '02', label: 'Sauce & Fior', shortTitle: 'San Marzano', range: [0.17, 0.35] },
  { id: 'oven', number: '03', label: '485°C Inferno', shortTitle: 'Wood-Fired', range: [0.35, 0.54] },
  { id: 'menu', number: '04', label: '3D Menu', shortTitle: 'Interactive 3D', range: [0.54, 0.78] },
  { id: 'serve', number: '05', label: 'Slice & Serve', shortTitle: 'Fresh Cut', range: [0.78, 0.92] },
  { id: 'finale', number: '06', label: 'Table Ready', shortTitle: 'Mangia Bene', range: [0.92, 1.0] },
];
