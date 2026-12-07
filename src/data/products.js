/**
 * PRODUCT CATALOG
 * ---------------------------------------------------------------
 * Everything the 3D store renders comes from this file. To use real
 * products, edit/replace the entries below. Each product describes:
 *
 *  shape   : 'box' | 'can' | 'sphere' | 'cone' | 'torus' | 'loaf'
 *            (placeholder 3D primitives — swap `ProductMesh` for a GLTF
 *             loader keyed by `product.model` when real models exist)
 *  dims    : [width, height, depth] in metres (bounding box)
 *  colors  : packaging palette used to paint the procedural label
 *  model   : optional URL of a .glb (not used by the placeholder renderer)
 *  image   : optional URL of a product photo (overrides the generated one)
 *
 * Brands are fictional placeholders.
 */

export const CATEGORIES = [
  { id: 'produce', name: 'Fruits & Vegetables', icon: 'Apple', color: '#4ade80', blurb: 'Farm-fresh, picked daily' },
  { id: 'snacks', name: 'Snacks & Chips', icon: 'Cookie', color: '#fbbf24', blurb: 'Crunchy, salty, sweet' },
  { id: 'drinks', name: 'Drinks & Beverages', icon: 'CupSoda', color: '#38bdf8', blurb: 'Sodas, juices & water' },
  { id: 'dairy', name: 'Dairy & Milk', icon: 'Milk', color: '#e0f2fe', blurb: 'Milk, cheese & yogurt' },
  { id: 'bakery', name: 'Bakery', icon: 'Croissant', color: '#f59e0b', blurb: 'Baked fresh every morning' },
  { id: 'frozen', name: 'Frozen Foods', icon: 'Snowflake', color: '#93c5fd', blurb: 'Ice cream, meals & veg' },
  { id: 'household', name: 'Household Essentials', icon: 'SprayCan', color: '#a78bfa', blurb: 'Cleaning & home basics' },
  { id: 'care', name: 'Personal Care', icon: 'Sparkles', color: '#f472b6', blurb: 'Hair, skin & hygiene' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const P = (id, category, name, brand, price, rating, reviews, stock, description, shape, dims, colors, extra = {}) => ({
  id, category, name, brand, price, rating, reviews, stock, description, shape, dims, colors, ...extra,
});

export const PRODUCTS = [
  /* ------------------------------ PRODUCE ------------------------------ */
  P('apple', 'produce', 'Red Apples', 'Orchard Fresh', 3.49, 4.8, 3120, 42, 'Crisp, juicy red apples picked at peak ripeness. Sold per pound.', 'sphere', [0.17, 0.16, 0.17], { a: '#d62828', b: '#8f1010', accent: '#fca5a5', text: '#ffffff' }, { unit: 'per lb' }),
  P('banana', 'produce', 'Bananas', 'Sunny Grove', 1.29, 4.6, 5210, 80, 'Naturally sweet, perfectly ripe bananas. Great for smoothies and snacks.', 'loaf', [0.2, 0.05, 0.05], { a: '#f7d51d', b: '#c9a40a', accent: '#fff3a3', text: '#3b2f00' }, { unit: 'per lb' }),
  P('tomato', 'produce', 'Vine Tomatoes', 'Orchard Fresh', 2.99, 4.5, 1840, 36, 'Sun-ripened vine tomatoes with a rich, tangy flavour.', 'sphere', [0.14, 0.12, 0.14], { a: '#e63b2e', b: '#a3170f', accent: '#fecaca', text: '#ffffff' }, { unit: 'per lb' }),
  P('broccoli', 'produce', 'Fresh Broccoli', 'Green Valley', 2.49, 4.7, 960, 28, 'Tender broccoli crowns, packed with vitamins. Steam, roast or stir-fry.', 'sphere', [0.19, 0.17, 0.19], { a: '#2f9e44', b: '#1b6e2e', accent: '#b2f2bb', text: '#ffffff' }, { unit: 'per head' }),
  P('carrot', 'produce', 'Baby Carrots', 'Green Valley', 1.99, 4.6, 2100, 55, 'Sweet, crunchy carrots — washed, peeled and ready to eat.', 'cone', [0.06, 0.2, 0.06], { a: '#f08c1a', b: '#c2650a', accent: '#ffd8a8', text: '#ffffff' }, { unit: 'per bag', rot: 'lying' }),
  P('orange', 'produce', 'Navel Oranges', 'Sunny Grove', 4.29, 4.8, 2760, 48, 'Seedless, super-juicy navel oranges bursting with vitamin C.', 'sphere', [0.18, 0.17, 0.18], { a: '#fb8c00', b: '#d46a00', accent: '#ffe0b2', text: '#ffffff' }, { unit: 'per lb' }),

  /* ------------------------------ SNACKS ------------------------------- */
  P('chips_classic', 'snacks', 'Classic Potato Chips', 'Crispy Co.', 2.49, 4.8, 12040, 64, 'Crispy, delicious and perfect for every occasion! Lightly salted, thin-cut kettle chips.', 'box', [0.27, 0.38, 0.08], { a: '#ffd23f', b: '#f2a900', accent: '#d62828', text: '#7a1010' }, { label: 'Classic', weight: '8 oz' }),
  P('chips_nacho', 'snacks', 'Nacho Cheese Tortilla Chips', 'Crispy Co.', 3.29, 4.6, 5920, 40, 'Bold cheddar-dusted tortilla chips with a satisfying crunch.', 'box', [0.27, 0.38, 0.08], { a: '#f97316', b: '#c2410c', accent: '#fde047', text: '#ffffff' }, { label: 'Nacho', weight: '9.5 oz' }),
  P('chips_sour', 'snacks', 'Sour Cream & Onion Chips', 'Crispy Co.', 2.79, 4.5, 3300, 52, 'Cool, creamy and zesty — the classic party flavour.', 'box', [0.27, 0.38, 0.08], { a: '#22c55e', b: '#15803d', accent: '#f0fdf4', text: '#ffffff' }, { label: 'Sour Cream', weight: '8 oz' }),
  P('pretzels', 'snacks', 'Salted Pretzel Twists', 'Twist & Shout', 2.99, 4.4, 1480, 33, 'Baked, never fried. Golden pretzel twists with just the right amount of salt.', 'box', [0.24, 0.34, 0.09], { a: '#b45309', b: '#78350f', accent: '#fde68a', text: '#ffffff' }, { label: 'Pretzels', weight: '10 oz' }),
  P('cookies', 'snacks', 'Choco Chunk Cookies', 'Baker Bros', 3.99, 4.9, 8650, 25, 'Soft-baked cookies loaded with dark chocolate chunks.', 'box', [0.25, 0.1, 0.18], { a: '#6b3f1d', b: '#3f2410', accent: '#fbbf24', text: '#fff7ed' }, { label: 'Choco Chunk', weight: '13 oz' }),
  P('peanuts', 'snacks', 'Honey Roasted Peanuts', 'Nutty Farm', 4.49, 4.7, 2250, 30, 'Slow-roasted peanuts with a sweet honey glaze, in a resealable tub.', 'can', [0.12, 0.2, 0.12], { a: '#d97706', b: '#92400e', accent: '#fef3c7', text: '#ffffff' }, { label: 'Honey Roast', weight: '16 oz' }),

  /* ------------------------------ DRINKS ------------------------------- */
  P('cola', 'drinks', 'Fizzo Cola', 'Fizzo', 1.25, 4.7, 9800, 120, 'Ice-cold, classic cola taste. 12 fl oz can.', 'can', [0.085, 0.16, 0.085], { a: '#c1121f', b: '#780000', accent: '#ffffff', text: '#ffffff' }, { label: 'COLA', weight: '12 fl oz' }),
  P('orange_soda', 'drinks', 'Orange Burst Soda', 'Fizzo', 1.25, 4.4, 3100, 96, 'Bright orange flavour with a sparkling finish.', 'can', [0.085, 0.16, 0.085], { a: '#fb923c', b: '#c2410c', accent: '#ffffff', text: '#ffffff' }, { label: 'ORANGE', weight: '12 fl oz' }),
  P('water', 'drinks', 'Sparkling Spring Water', 'Alpine Clear', 1.99, 4.6, 2640, 70, 'Naturally filtered sparkling water. Zero calories, zero sweeteners.', 'can', [0.1, 0.3, 0.1], { a: '#38bdf8', b: '#0369a1', accent: '#e0f2fe', text: '#ffffff' }, { label: 'SPARKLING', weight: '1 L' }),
  P('juice', 'drinks', '100% Apple Juice', 'Orchard Fresh', 3.79, 4.5, 1790, 44, 'Pressed from real apples, with no added sugar. 1.5 L carton.', 'box', [0.1, 0.3, 0.1], { a: '#facc15', b: '#a16207', accent: '#dc2626', text: '#3f2d00' }, { label: 'Apple Juice', weight: '1.5 L' }),
  P('icedtea', 'drinks', 'Lemon Iced Tea', 'Tea Time', 2.19, 4.3, 1320, 58, 'Refreshing black tea with a squeeze of real lemon.', 'can', [0.095, 0.26, 0.095], { a: '#eab308', b: '#854d0e', accent: '#fef9c3', text: '#ffffff' }, { label: 'LEMON TEA', weight: '16.9 oz' }),
  P('energy', 'drinks', 'Volt Energy Drink', 'Volt', 2.49, 4.2, 4410, 85, 'Big energy, zero crash. 16 fl oz can.', 'can', [0.075, 0.2, 0.075], { a: '#16a34a', b: '#052e16', accent: '#a3e635', text: '#ecfccb' }, { label: 'VOLT', weight: '16 fl oz' }),

  /* ------------------------------- DAIRY ------------------------------- */
  P('milk', 'dairy', 'Whole Milk', 'Meadow Farms', 3.59, 4.8, 6020, 60, 'Fresh, creamy whole milk from local family farms. 1 gallon.', 'box', [0.15, 0.3, 0.1], { a: '#f8fafc', b: '#bfdbfe', accent: '#2563eb', text: '#1e3a8a' }, { label: 'Whole Milk', weight: '1 gal' }),
  P('milk_skim', 'dairy', 'Skim Milk', 'Meadow Farms', 3.49, 4.5, 2100, 48, 'Light and refreshing skim milk with all the calcium.', 'box', [0.15, 0.3, 0.1], { a: '#e0f2fe', b: '#7dd3fc', accent: '#0284c7', text: '#0c4a6e' }, { label: 'Skim Milk', weight: '1 gal' }),
  P('yogurt', 'dairy', 'Greek Yogurt', 'Pure Culture', 1.49, 4.7, 4300, 72, 'Thick and creamy strained yogurt with 15 g of protein.', 'can', [0.1, 0.1, 0.1], { a: '#fef3c7', b: '#fcd34d', accent: '#be123c', text: '#7f1d1d' }, { label: 'Greek Yogurt', weight: '5.3 oz' }),
  P('butter', 'dairy', 'Salted Butter', 'Meadow Farms', 4.99, 4.8, 3090, 38, 'Rich, golden churned butter. Perfect for baking and toast.', 'box', [0.12, 0.06, 0.06], { a: '#fde68a', b: '#f59e0b', accent: '#92400e', text: '#78350f' }, { label: 'Butter', weight: '1 lb' }),
  P('cheese', 'dairy', 'Sharp Cheddar Block', 'Cheddar & Co.', 5.49, 4.7, 2780, 30, 'Aged 12 months for a bold, sharp flavour.', 'box', [0.14, 0.05, 0.08], { a: '#fb923c', b: '#ea580c', accent: '#fff7ed', text: '#ffffff' }, { label: 'Sharp Cheddar', weight: '8 oz' }),
  P('eggs', 'dairy', 'Free-Range Eggs', 'Happy Hens', 4.29, 4.9, 7100, 45, 'One dozen large grade A free-range eggs.', 'box', [0.25, 0.07, 0.1], { a: '#d6c7a1', b: '#a8946a', accent: '#16a34a', text: '#3b2f1a' }, { label: 'Free Range', weight: '12 ct' }),

  /* ------------------------------ BAKERY ------------------------------- */
  P('sourdough', 'bakery', 'Sourdough Loaf', 'Hearth & Crumb', 5.49, 4.9, 3300, 18, 'Slow-fermented artisan sourdough with a crackly crust.', 'loaf', [0.38, 0.15, 0.17], { a: '#c98a4b', b: '#8a5224', accent: '#f2d2a3', text: '#ffffff' }, { unit: 'each' }),
  P('baguette', 'bakery', 'French Baguette', 'Hearth & Crumb', 2.99, 4.7, 2250, 24, 'Crisp outside, soft inside. Baked fresh every morning.', 'loaf', [0.62, 0.08, 0.08], { a: '#d9a05b', b: '#9c6a2e', accent: '#f6e0b8', text: '#ffffff' }, { unit: 'each' }),
  P('croissant', 'bakery', 'Butter Croissants', 'Hearth & Crumb', 3.99, 4.8, 4800, 20, 'Flaky, buttery layers. Pack of four.', 'torus', [0.2, 0.07, 0.2], { a: '#e3a857', b: '#b8731f', accent: '#f9deaa', text: '#ffffff' }, { unit: 'pack of 4' }),
  P('donut', 'bakery', 'Glazed Donuts', 'Sugar Rush', 4.49, 4.6, 3950, 26, 'Light, fluffy and dipped in sweet glaze. Half-dozen.', 'torus', [0.14, 0.05, 0.14], { a: '#f4a6c0', b: '#d9658f', accent: '#fff1f5', text: '#ffffff' }, { unit: 'half dozen' }),
  P('muffin', 'bakery', 'Blueberry Muffins', 'Sugar Rush', 4.99, 4.8, 2890, 22, 'Bursting with real blueberries and a sugar-crunch top.', 'can', [0.1, 0.09, 0.1], { a: '#6366f1', b: '#3730a3', accent: '#c7d2fe', text: '#ffffff' }, { unit: 'pack of 4' }),
  P('cake', 'bakery', 'Chocolate Fudge Cake', 'Baker Bros', 12.99, 4.9, 1960, 8, 'Rich triple-layer chocolate cake with silky fudge frosting.', 'can', [0.22, 0.1, 0.22], { a: '#5b3a29', b: '#3b2418', accent: '#fcd34d', text: '#ffffff' }, { unit: 'whole cake' }),

  /* ------------------------------ FROZEN ------------------------------- */
  P('pizza', 'frozen', 'Pepperoni Pizza', 'Stone Oven', 6.99, 4.6, 5200, 34, 'Stone-baked crust, mozzarella and spicy pepperoni.', 'box', [0.32, 0.03, 0.32], { a: '#ef4444', b: '#991b1b', accent: '#fde047', text: '#ffffff' }, { label: 'Pepperoni', weight: '14 oz' }),
  P('icecream', 'frozen', 'Vanilla Bean Ice Cream', 'Scoop Society', 5.99, 4.9, 6700, 40, 'Madagascar vanilla bean ice cream, slow-churned. 1.5 qt tub.', 'can', [0.15, 0.14, 0.15], { a: '#fef3c7', b: '#fcd34d', accent: '#7c2d12', text: '#7c2d12' }, { label: 'Vanilla Bean', weight: '1.5 qt' }),
  P('peas', 'frozen', 'Garden Peas', 'Green Valley', 1.99, 4.4, 1100, 64, 'Frozen within hours of picking to lock in sweetness.', 'box', [0.2, 0.3, 0.06], { a: '#4ade80', b: '#166534', accent: '#ecfccb', text: '#052e16' }, { label: 'Garden Peas', weight: '12 oz' }),
  P('fishsticks', 'frozen', 'Crispy Fish Sticks', 'Harbor Catch', 5.49, 4.3, 1680, 29, 'Wild-caught white fish in a golden, crunchy coating.', 'box', [0.2, 0.28, 0.06], { a: '#0ea5e9', b: '#075985', accent: '#fde68a', text: '#ffffff' }, { label: 'Fish Sticks', weight: '18 oz' }),
  P('berries', 'frozen', 'Mixed Berry Blend', 'Orchard Fresh', 6.49, 4.7, 2310, 31, 'Strawberries, blueberries and raspberries — smoothie-ready.', 'box', [0.2, 0.3, 0.06], { a: '#a21caf', b: '#581c87', accent: '#fbcfe8', text: '#ffffff' }, { label: 'Berry Blend', weight: '16 oz' }),
  P('waffles', 'frozen', 'Homestyle Waffles', 'Sunrise Table', 3.79, 4.5, 2040, 37, 'Fluffy, golden waffles ready in 90 seconds.', 'box', [0.22, 0.24, 0.07], { a: '#f59e0b', b: '#b45309', accent: '#fffbeb', text: '#ffffff' }, { label: 'Waffles', weight: '10 ct' }),

  /* ----------------------------- HOUSEHOLD ----------------------------- */
  P('dishsoap', 'household', 'Lemon Dish Soap', 'SparkClean', 2.99, 4.7, 4100, 80, 'Cuts through grease fast. Gentle on hands, tough on grime.', 'can', [0.09, 0.26, 0.07], { a: '#fde047', b: '#ca8a04', accent: '#16a34a', text: '#422006' }, { label: 'Dish Soap', weight: '24 oz' }),
  P('detergent', 'household', 'Laundry Detergent', 'SparkClean', 12.99, 4.6, 3560, 40, 'Ultra-concentrated detergent for 64 loads, fresh linen scent.', 'box', [0.24, 0.42, 0.14], { a: '#3b82f6', b: '#1d4ed8', accent: '#fb923c', text: '#ffffff' }, { label: 'Laundry', weight: '96 fl oz' }),
  P('papertowel', 'household', 'Paper Towels', 'SoftPly', 8.99, 4.5, 2870, 52, 'Super-absorbent, strong towels. Pack of 6 rolls.', 'can', [0.24, 0.28, 0.24], { a: '#f1f5f9', b: '#cbd5e1', accent: '#0ea5e9', text: '#0c4a6e' }, { label: 'Paper Towels', weight: '6 rolls' }),
  P('tissue', 'household', 'Toilet Paper', 'SoftPly', 9.99, 4.7, 5400, 60, 'Plush, septic-safe 2-ply tissue. 12 mega rolls.', 'box', [0.34, 0.2, 0.2], { a: '#ffffff', b: '#e2e8f0', accent: '#22c55e', text: '#14532d' }, { label: 'Toilet Paper', weight: '12 rolls' }),
  P('glasscleaner', 'household', 'Glass Cleaner', 'SparkClean', 3.49, 4.4, 1220, 44, 'Streak-free shine for windows, mirrors and glass.', 'can', [0.09, 0.3, 0.07], { a: '#7dd3fc', b: '#0369a1', accent: '#ffffff', text: '#082f49' }, { label: 'Glass Cleaner', weight: '26 oz' }),
  P('trashbags', 'household', 'Trash Bags', 'Tough Guy', 7.49, 4.5, 2010, 35, 'Leak-proof 13-gallon drawstring bags. 80 count.', 'box', [0.2, 0.24, 0.08], { a: '#475569', b: '#1e293b', accent: '#f97316', text: '#ffffff' }, { label: 'Trash Bags', weight: '80 ct' }),

  /* --------------------------- PERSONAL CARE --------------------------- */
  P('shampoo', 'care', 'Silk Shampoo', 'Luma', 6.49, 4.6, 3470, 50, 'Nourishing argan-oil shampoo for smooth, shiny hair.', 'can', [0.09, 0.26, 0.06], { a: '#c026d3', b: '#701a75', accent: '#fae8ff', text: '#ffffff' }, { label: 'Silk', weight: '13 fl oz' }),
  P('toothpaste', 'care', 'Whitening Toothpaste', 'BrightSmile', 3.99, 4.7, 6200, 90, 'Fluoride toothpaste with fresh mint and whitening power.', 'box', [0.04, 0.2, 0.05], { a: '#06b6d4', b: '#0e7490', accent: '#ffffff', text: '#ffffff' }, { label: 'Whitening', weight: '4.8 oz' }),
  P('bodywash', 'care', 'Ocean Body Wash', 'Luma', 5.49, 4.5, 2830, 46, 'Refreshing ocean-mineral body wash for all-day freshness.', 'can', [0.09, 0.24, 0.06], { a: '#2dd4bf', b: '#0f766e', accent: '#ffffff', text: '#042f2e' }, { label: 'Ocean', weight: '18 fl oz' }),
  P('handsoap', 'care', 'Hand Soap', 'PureTouch', 2.79, 4.6, 1950, 68, 'Gentle antibacterial hand soap with aloe.', 'can', [0.08, 0.2, 0.07], { a: '#a3e635', b: '#4d7c0f', accent: '#ffffff', text: '#1a2e05' }, { label: 'Hand Soap', weight: '12 fl oz' }),
  P('deodorant', 'care', 'Fresh Deodorant', 'Arctic', 4.29, 4.4, 2100, 57, '48-hour odour protection with a clean, cool scent.', 'can', [0.06, 0.15, 0.04], { a: '#1d4ed8', b: '#172554', accent: '#93c5fd', text: '#ffffff' }, { label: 'Arctic', weight: '2.6 oz' }),
  P('facewash', 'care', 'Gentle Face Wash', 'Luma', 7.99, 4.7, 2410, 36, 'Daily cleanser with hyaluronic acid. Removes dirt without drying.', 'can', [0.07, 0.2, 0.05], { a: '#fda4af', b: '#be123c', accent: '#fff1f2', text: '#ffffff' }, { label: 'Gentle', weight: '6 fl oz' }),
];

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const PRODUCTS_BY_CATEGORY = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, PRODUCTS.filter((p) => p.category === c.id)]),
);

export const DELIVERY_FEE = 2.99;
export const FREE_DELIVERY_OVER = 35;

export const money = (n) => `$${(Math.round(n * 100) / 100).toFixed(2)}`;
