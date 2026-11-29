import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getDb } from './client.js';
import { runMigrations } from './migrate.js';
import { hashPassword } from '../middleware/auth.js';

interface CatalogSeed {
  canonical: string;
  en: string;
  hi: string;
  category: string;
  unit: string;
  packSize: number;
  basePrice: number;
  brand: string;
  aliases: string[];
  gst: number;
}

export const CATALOG_PRODUCTS: CatalogSeed[] = [
  { canonical: 'wheat flour', en: 'Aashirvaad Shudh Chakki Atta', hi: 'आशीर्वाद आटा', category: 'Flours & Grains', unit: 'kg', packSize: 1, basePrice: 46, brand: 'Aashirvaad', aliases: ['aata', 'atta', 'gehu aata', 'wheat flour'], gst: 0 },
  { canonical: 'gram flour (besan)', en: 'Fortune Chana Besan', hi: 'बेसन', category: 'Flours & Grains', unit: 'g', packSize: 500, basePrice: 54, brand: 'Fortune', aliases: ['besan', 'gram flour'], gst: 0 },
  { canonical: 'refined flour (maida)', en: 'Rajdhani Maida', hi: 'मैदा', category: 'Flours & Grains', unit: 'g', packSize: 500, basePrice: 32, brand: 'Rajdhani', aliases: ['maida', 'refined flour'], gst: 0 },
  { canonical: 'semolina (suji)', en: 'Rajdhani Bombay Suji', hi: 'सूजी / रवा', category: 'Flours & Grains', unit: 'g', packSize: 500, basePrice: 36, brand: 'Rajdhani', aliases: ['suji', 'sooji', 'rava', 'semolina'], gst: 0 },
  { canonical: 'flattened rice (poha)', en: 'Tata Sampann Thick Poha', hi: 'पोहा', category: 'Flours & Grains', unit: 'g', packSize: 500, basePrice: 44, brand: 'Tata', aliases: ['poha', 'chiwda', 'flattened rice'], gst: 0 },
  { canonical: 'basmati rice', en: 'India Gate Basmati Rice', hi: 'बासमती चावल', category: 'Flours & Grains', unit: 'kg', packSize: 1, basePrice: 92, brand: 'India Gate', aliases: ['chawal', 'rice', 'basmati'], gst: 0 },
  { canonical: 'toor dal', en: 'Tata Sampann Toor Dal', hi: 'तूर / अरहर दाल', category: 'Pulses & Lentils', unit: 'kg', packSize: 1, basePrice: 158, brand: 'Tata', aliases: ['toor dal', 'arhar dal', 'dal', 'daal'], gst: 0 },
  { canonical: 'moong dal', en: 'Tata Sampann Yellow Moong Dal', hi: 'मूंग दाल', category: 'Pulses & Lentils', unit: 'g', packSize: 500, basePrice: 74, brand: 'Tata', aliases: ['moong dal', 'mung dal'], gst: 0 },
  { canonical: 'masoor dal', en: 'Organic Masoor Dal', hi: 'मसूर दाल', category: 'Pulses & Lentils', unit: 'g', packSize: 500, basePrice: 68, brand: 'Natureland', aliases: ['masoor dal'], gst: 0 },
  { canonical: 'chana dal', en: 'Fortune Chana Dal', hi: 'चना दाल', category: 'Pulses & Lentils', unit: 'g', packSize: 500, basePrice: 62, brand: 'Fortune', aliases: ['chana dal'], gst: 0 },
  { canonical: 'rajma', en: 'Kashmiri Red Rajma', hi: 'राजमा', category: 'Pulses & Lentils', unit: 'g', packSize: 500, basePrice: 88, brand: 'Tata', aliases: ['rajma', 'kidney beans'], gst: 0 },
  { canonical: 'kabuli chana', en: 'Kabuli Chana', hi: 'काबुली चना / छोले', category: 'Pulses & Lentils', unit: 'g', packSize: 500, basePrice: 82, brand: 'Tata', aliases: ['chole', 'kabuli chana', 'chickpeas'], gst: 0 },
  { canonical: 'cooking oil', en: 'Fortune Sunlite Refined Oil', hi: 'खाना पकाने का तेल', category: 'Oils & Ghee', unit: 'litre', packSize: 1, basePrice: 145, brand: 'Fortune', aliases: ['tel', 'cooking oil', 'refined oil', 'sunflower oil'], gst: 5 },
  { canonical: 'mustard oil', en: 'Dhara Kachi Ghani Mustard Oil', hi: 'सरसों का तेल', category: 'Oils & Ghee', unit: 'litre', packSize: 1, basePrice: 162, brand: 'Dhara', aliases: ['sarso tel', 'mustard oil', 'tel'], gst: 5 },
  { canonical: 'ghee', en: 'Amul Pure Cow Ghee', hi: 'देसी घी', category: 'Oils & Ghee', unit: 'ml', packSize: 500, basePrice: 315, brand: 'Amul', aliases: ['ghee', 'desi ghee'], gst: 12 },
  { canonical: 'sugar', en: 'Uttam Sulphurless Sugar', hi: 'चीनी', category: 'Essentials', unit: 'g', packSize: 500, basePrice: 26, brand: 'Uttam', aliases: ['cheeni', 'chini', 'shakkar', 'sugar'], gst: 0 },
  { canonical: 'jaggery', en: 'Organic Kolhapuri Jaggery', hi: 'गुड़', category: 'Essentials', unit: 'g', packSize: 500, basePrice: 48, brand: 'Patanjali', aliases: ['gud', 'jaggery'], gst: 0 },
  { canonical: 'salt', en: 'Tata Iodized Salt', hi: 'टाटा नमक', category: 'Essentials', unit: 'packet', packSize: 1, basePrice: 28, brand: 'Tata', aliases: ['namak', 'salt', 'tata namak'], gst: 0 },
  { canonical: 'eggs', en: 'Farm Fresh White Eggs', hi: 'अंडे', category: 'Dairy & Eggs', unit: 'piece', packSize: 1, basePrice: 8, brand: 'FarmFresh', aliases: ['ande', 'anda', 'egg', 'eggs'], gst: 0 },
  { canonical: 'milk', en: 'Amul Taaza Toned Milk', hi: 'अमूल दूध', category: 'Dairy & Eggs', unit: 'litre', packSize: 1, basePrice: 56, brand: 'Amul', aliases: ['doodh', 'milk'], gst: 0 },
  { canonical: 'curd', en: 'Mother Dairy Classic Dahi', hi: 'दही', category: 'Dairy & Eggs', unit: 'packet', packSize: 1, basePrice: 35, brand: 'Mother Dairy', aliases: ['dahi', 'curd'], gst: 0 },
  { canonical: 'paneer', en: 'Amul Malai Paneer', hi: 'पनीर', category: 'Dairy & Eggs', unit: 'g', packSize: 200, basePrice: 92, brand: 'Amul', aliases: ['paneer', 'cottage cheese'], gst: 5 },
  { canonical: 'butter', en: 'Amul Pasteurised Butter', hi: 'अमूल मक्खन', category: 'Dairy & Eggs', unit: 'g', packSize: 100, basePrice: 58, brand: 'Amul', aliases: ['makkhan', 'butter'], gst: 12 },
  { canonical: 'turmeric powder', en: 'MDH Haldi Powder', hi: 'हल्दी पाउडर', category: 'Spices', unit: 'g', packSize: 100, basePrice: 34, brand: 'MDH', aliases: ['haldi', 'turmeric powder', 'turmeric'], gst: 5 },
  { canonical: 'red chilli powder', en: 'Everest Tikhalal Chilli Powder', hi: 'लाल मिर्च पाउडर', category: 'Spices', unit: 'g', packSize: 100, basePrice: 44, brand: 'Everest', aliases: ['lal mirch', 'mirch', 'red chilli powder'], gst: 5 },
  { canonical: 'coriander powder', en: 'Catch Dhania Powder', hi: 'धनिया पाउडर', category: 'Spices', unit: 'g', packSize: 100, basePrice: 32, brand: 'Catch', aliases: ['dhaniya', 'dhania', 'coriander powder'], gst: 5 },
  { canonical: 'cumin seeds', en: 'Tata Sampann Whole Jeera', hi: 'जीरा', category: 'Spices', unit: 'g', packSize: 100, basePrice: 64, brand: 'Tata', aliases: ['jeera', 'cumin seeds'], gst: 5 },
  { canonical: 'garam masala', en: 'MDH Garam Masala', hi: 'गरम मसाला', category: 'Spices', unit: 'packet', packSize: 1, basePrice: 48, brand: 'MDH', aliases: ['garam masala'], gst: 5 },
  { canonical: 'tea leaves', en: 'Brooke Bond Red Label Tea', hi: 'चाय पत्ती', category: 'Beverages', unit: 'g', packSize: 250, basePrice: 132, brand: 'Red Label', aliases: ['chai patti', 'chai', 'tea leaves', 'tea'], gst: 5 },
  { canonical: 'instant coffee', en: 'Nescafe Classic Coffee', hi: 'कॉफी', category: 'Beverages', unit: 'g', packSize: 50, basePrice: 175, brand: 'Nescafe', aliases: ['coffee', 'instant coffee'], gst: 18 },
  { canonical: 'biscuits', en: 'Parle-G Gold Biscuits', hi: 'पारले-जी बिस्कुट', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 10, brand: 'Parle-G', aliases: ['biscuit', 'biscuits', 'biskut', 'parle-g'], gst: 18 },
  { canonical: 'butter biscuits', en: 'Britannia Good Day Cashew', hi: 'गुड डे बिस्कुट', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 25, brand: 'Britannia', aliases: ['good day', 'biscuits'], gst: 18 },
  { canonical: 'instant noodles', en: 'Maggi 2-Minute Masala Noodles', hi: 'मैगी नूडल्स', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 14, brand: 'Maggi', aliases: ['maggi', 'noodles', 'instant noodles'], gst: 12 },
  { canonical: 'bread', en: 'Britannia Whole Wheat Bread', hi: 'ब्रेड', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 45, brand: 'Britannia', aliases: ['bread', 'brown bread', 'pav'], gst: 0 },
  { canonical: 'namkeen', en: 'Haldiram Aloo Bhujia', hi: 'नमकीन / भुजिया', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 55, brand: 'Haldiram', aliases: ['namkeen', 'bhujia', 'bhujiya'], gst: 12 },
  { canonical: 'soya chunks', en: 'Nutrela Soya Chunks', hi: 'सोया बड़ी', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 52, brand: 'Nutrela', aliases: ['soya chunks', 'nutrela', 'soya'], gst: 12 },
  { canonical: 'tomato ketchup', en: 'Kissan Fresh Tomato Ketchup', hi: 'टमाटर केचप', category: 'Condiments', unit: 'bottle', packSize: 1, basePrice: 125, brand: 'Kissan', aliases: ['tomato ketchup', 'sauce', 'ketchup'], gst: 12 },
  { canonical: 'mixed fruit jam', en: 'Kissan Mixed Fruit Jam', hi: 'जैम', category: 'Condiments', unit: 'bottle', packSize: 1, basePrice: 145, brand: 'Kissan', aliases: ['jam', 'fruit jam'], gst: 12 },
  { canonical: 'potato', en: 'Fresh Pahadi Potato', hi: 'आलू', category: 'Fruits & Vegetables', unit: 'kg', packSize: 1, basePrice: 34, brand: 'Local Farm', aliases: ['aloo', 'alu', 'potato'], gst: 0 },
  { canonical: 'onion', en: 'Fresh Nashik Red Onion', hi: 'प्याज', category: 'Fruits & Vegetables', unit: 'kg', packSize: 1, basePrice: 42, brand: 'Local Farm', aliases: ['pyaz', 'pyaaz', 'onion'], gst: 0 },
  { canonical: 'tomato', en: 'Fresh Hybrid Tomato', hi: 'टमाटर', category: 'Fruits & Vegetables', unit: 'kg', packSize: 1, basePrice: 48, brand: 'Local Farm', aliases: ['tamatar', 'tomato'], gst: 0 },
  { canonical: 'ginger', en: 'Fresh Ginger (Adrak)', hi: 'अदरक', category: 'Fruits & Vegetables', unit: 'g', packSize: 250, basePrice: 38, brand: 'Local Farm', aliases: ['adrak', 'ginger'], gst: 0 },
  { canonical: 'garlic', en: 'Fresh Garlic (Lehsun)', hi: 'लहसुन', category: 'Fruits & Vegetables', unit: 'g', packSize: 250, basePrice: 45, brand: 'Local Farm', aliases: ['lehsun', 'lahsun', 'garlic'], gst: 0 },
  { canonical: 'banana', en: 'Fresh Robusta Banana', hi: 'केला', category: 'Fruits & Vegetables', unit: 'dozen', packSize: 1, basePrice: 60, brand: 'Local Farm', aliases: ['kela', 'banana'], gst: 0 },
  { canonical: 'apple', en: 'Shimla Royal Apple', hi: 'सेब', category: 'Fruits & Vegetables', unit: 'kg', packSize: 1, basePrice: 165, brand: 'Local Farm', aliases: ['seb', 'apple'], gst: 0 },
  { canonical: 'bath soap', en: 'Dettol Original Bath Soap', hi: 'नहाने का साबुन', category: 'Personal & Home Care', unit: 'piece', packSize: 1, basePrice: 38, brand: 'Dettol', aliases: ['sabun', 'soap', 'bath soap'], gst: 18 },
  { canonical: 'detergent powder', en: 'Surf Excel Easy Wash', hi: 'सर्फ पाउडर', category: 'Personal & Home Care', unit: 'kg', packSize: 1, basePrice: 132, brand: 'Surf Excel', aliases: ['detergent', 'surf', 'detergent powder', 'washing powder'], gst: 18 },
  { canonical: 'dishwash bar', en: 'Vim Dishwash Bar', hi: 'बर्तन साबुन (विम)', category: 'Personal & Home Care', unit: 'piece', packSize: 1, basePrice: 20, brand: 'Vim', aliases: ['dishwash', 'vim', 'bartan sabun'], gst: 18 },
  { canonical: 'toothpaste', en: 'Colgate Strong Teeth Paste', hi: 'कोलगेट टूथपेस्ट', category: 'Personal & Home Care', unit: 'piece', packSize: 1, basePrice: 68, brand: 'Colgate', aliases: ['toothpaste', 'colgate', 'paste'], gst: 18 },
  { canonical: 'shampoo', en: 'Clinic Plus Strong Shampoo', hi: 'शैम्पू', category: 'Personal & Home Care', unit: 'bottle', packSize: 1, basePrice: 115, brand: 'Clinic Plus', aliases: ['shampoo'], gst: 18 },
  { canonical: 'incense sticks', en: 'Mangaldeep Sandal Agarbatti', hi: 'अगरबत्ती', category: 'Pooja & Misc', unit: 'packet', packSize: 1, basePrice: 25, brand: 'Mangaldeep', aliases: ['agarbatti', 'incense sticks'], gst: 5 },
  { canonical: 'matchbox', en: 'Ship Safety Matchbox (Pack of 5)', hi: 'माचिस', category: 'Pooja & Misc', unit: 'packet', packSize: 1, basePrice: 15, brand: 'Ship', aliases: ['matchbox', 'machis'], gst: 12 },
  { canonical: 'papad (ghar ka papad)', en: 'Shanta Ben Moong Papad', hi: 'घर का मूंग पापड़', category: 'Snacks & Bakery', unit: 'packet', packSize: 1, basePrice: 60, brand: 'Griha Udyog', aliases: ['papad', 'papads', 'ghar ka papad', 'moong papad'], gst: 5 },
];

export const SAMPLE_VOICE_SENTENCES = [
  {
    label: 'Hinglish Weekly Ration',
    language: 'hi-en',
    text: '2 kilo aata, 1 litre tel, paanch sau gram cheeni aur 6 ande chahiye',
  },
  {
    label: 'Hindi Breakfast & Chai',
    language: 'hi',
    text: 'एक लीटर दूध, 2 पैकेट ब्रेड, 250 ग्राम चाय पत्ती और 100 ग्राम मक्खन',
  },
  {
    label: 'Branded Hinglish Quick Order',
    language: 'hi-en',
    text: 'Ek packet Tata namak, aadha kilo toor dal, 2 packet Maggi aur 1 kilo Surf Excel',
  },
  {
    label: 'Budget Mode Example',
    language: 'hi-en',
    text: 'Rs 1500 mein mahine ka rashan',
  },
];

export function seedDatabase(db: DatabaseSync = getDb()): void {
  // Deterministic UUIDs for predictable demo experience (2 buyers, 4 shopkeepers, 1 admin)
  const customerId = '11111111-1111-4111-8111-111111111101';
  const buyer2Id = '11111111-1111-4111-8111-111111111102';
  const shopkeeper1Id = '22222222-2222-4222-8222-222222222201';
  const shopkeeper2Id = '22222222-2222-4222-8222-222222222202';
  const shopkeeper3Id = '22222222-2222-4222-8222-222222222203';
  const shopkeeper4Id = '22222222-2222-4222-8222-222222222204';
  const adminId = '33333333-3333-4333-8333-333333333301';

  const demoPwHash = hashPassword('password123');
  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (id, phone, email, password_hash, name, role, preferred_language) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertUser.run(customerId, '+919876543210', 'priya@voicekirana.in', demoPwHash, 'Priya Verma', 'buyer', 'hi-en');
  insertUser.run(buyer2Id, '+919876500002', 'amit@voicekirana.in', demoPwHash, 'Amit Kulkarni', 'buyer', 'hi');
  insertUser.run(shopkeeper1Id, '+919811111111', 'gupta@voicekirana.in', demoPwHash, 'Ramesh Gupta', 'shopkeeper', 'hi');
  insertUser.run(shopkeeper2Id, '+919822222222', 'bansal@voicekirana.in', demoPwHash, 'Suresh Bansal', 'shopkeeper', 'hi-en');
  insertUser.run(shopkeeper3Id, '+919833333333', 'azad@voicekirana.in', demoPwHash, 'Imran Khan', 'shopkeeper', 'hi-en');
  insertUser.run(shopkeeper4Id, '+919844444444', 'meena@voicekirana.in', demoPwHash, 'Meena Devi', 'shopkeeper', 'hi');
  insertUser.run(adminId, '+919999999999', 'admin@voicekirana.in', demoPwHash, 'Platform Admin', 'admin', 'en');

  // Buyer profiles & default addresses
  const insertAddress = db.prepare(
    'INSERT OR IGNORE INTO addresses (id, user_id, label, address_line, landmark, lat, lng, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, 1)'
  );
  insertAddress.run(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    customerId,
    'Home',
    'B-42, Lajpat Nagar II, New Delhi',
    'Near Central Market Park',
    28.5677,
    77.2433
  );
  insertAddress.run(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    buyer2Id,
    'Home',
    '19, Amar Colony Market, New Delhi',
    'Opposite Mother Dairy Booth',
    28.5621,
    77.2481
  );

  const insertBuyerProfile = db.prepare(
    'INSERT OR IGNORE INTO buyer_profiles (user_id, default_address_line, landmark, lat, lng) VALUES (?, ?, ?, ?, ?)'
  );
  insertBuyerProfile.run(customerId, 'B-42, Lajpat Nagar II, New Delhi', 'Near Central Market Park', 28.5677, 77.2433);
  insertBuyerProfile.run(buyer2Id, '19, Amar Colony Market, New Delhi', 'Opposite Mother Dairy Booth', 28.5621, 77.2481);

  const stores = [
    {
      id: 'ssssssss-ssss-4sss-8sss-sssssssssss1',
      ownerId: shopkeeper1Id,
      name: 'Gupta Kirana & General Store',
      address: 'Shop 14, Block C Market, Lajpat Nagar II',
      phone: '+919811111111',
      lat: 28.5692,
      lng: 77.2451,
      hours: '07:00 - 22:30',
      deliveryAvailable: 1,
      pickupAvailable: 1,
      radiusKm: 3.5,
      fee: 15,
      minOrder: 100,
      langs: '["hi","en","hi-en"]',
      rating: 4.8,
      totalRatings: 214,
      approval: 'approved',
      priceFactor: 1.0,
    },
    {
      id: 'ssssssss-ssss-4sss-8sss-sssssssssss2',
      ownerId: shopkeeper2Id,
      name: 'Bansal Super Kirana Mart',
      address: 'E-9, Amar Colony Main Road, New Delhi',
      phone: '+919822222222',
      lat: 28.5615,
      lng: 77.2495,
      hours: '08:00 - 23:00',
      deliveryAvailable: 1,
      pickupAvailable: 1,
      radiusKm: 4.0,
      fee: 20,
      minOrder: 150,
      langs: '["hi","en","hi-en","pa"]',
      rating: 4.6,
      totalRatings: 162,
      approval: 'approved',
      priceFactor: 0.96, // slightly cheaper!
    },
    {
      id: 'ssssssss-ssss-4sss-8sss-sssssssssss3',
      ownerId: shopkeeper3Id,
      name: 'Azad Fresh Provision Store',
      address: '21, Garhi Main Bazaar, East of Kailash',
      phone: '+919833333333',
      lat: 28.5562,
      lng: 77.2512,
      hours: '06:30 - 22:00',
      deliveryAvailable: 1,
      pickupAvailable: 1,
      radiusKm: 3.0,
      fee: 10,
      minOrder: 80,
      langs: '["hi","ur","en","hi-en"]',
      rating: 4.7,
      totalRatings: 98,
      approval: 'approved',
      priceFactor: 1.03,
    },
    {
      id: 'ssssssss-ssss-4sss-8sss-sssssssssss4',
      ownerId: shopkeeper4Id,
      name: 'Shanti Nagar Fresh Kirana (Pending)',
      address: 'Plot 7, Shanti Market, South Extension',
      phone: '+919844444444',
      lat: 28.5731,
      lng: 77.2241,
      hours: '07:30 - 21:30',
      deliveryAvailable: 1,
      pickupAvailable: 1,
      radiusKm: 2.5,
      fee: 20,
      minOrder: 100,
      langs: '["hi","hi-en"]',
      rating: 4.5,
      totalRatings: 12,
      approval: 'pending',
      priceFactor: 1.0,
    },
  ];

  const insertStore = db.prepare(`
    INSERT OR IGNORE INTO stores (
      id, owner_id, name, address, phone, lat, lng, opening_hours,
      is_open, delivery_available, pickup_available, delivery_radius_km,
      delivery_fee, min_order_amount, languages_json, rating, total_ratings, approval_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of stores) {
    insertStore.run(
      s.id,
      s.ownerId,
      s.name,
      s.address,
      s.phone,
      s.lat,
      s.lng,
      s.hours,
      s.deliveryAvailable,
      s.pickupAvailable,
      s.radiusKm,
      s.fee,
      s.minOrder,
      s.langs,
      s.rating,
      s.totalRatings,
      s.approval
    );

    db.prepare(
      'INSERT OR IGNORE INTO shopkeeper_profiles (user_id, store_id, gst_number, verification_status) VALUES (?, ?, ?, ?)'
    ).run(
      s.ownerId,
      s.id,
      s.approval === 'approved' ? `07AABCU9603R1Z${s.ownerId.slice(-1)}` : null,
      s.approval === 'pending' ? 'pending_verification' : s.approval
    );
  }

  // Insert 52 catalog products
  const insertCatalog = db.prepare(`
    INSERT OR IGNORE INTO products_catalog (
      id, canonical_name, display_name_en, display_name_hi, category,
      default_unit, aliases_json, keywords_text, gst_rate
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const catalogIds = new Map<string, string>();
  CATALOG_PRODUCTS.forEach((p, idx) => {
    const id = `cccccccc-cccc-4ccc-8ccc-${String(idx + 1).padStart(12, '0')}`;
    catalogIds.set(p.canonical, id);
    insertCatalog.run(
      id,
      p.canonical,
      p.en,
      p.hi,
      p.category,
      p.unit,
      JSON.stringify(p.aliases),
      `${p.canonical} ${p.en} ${p.brand} ${p.aliases.join(' ')}`,
      p.gst
    );
  });

  // Populate ~50 products for each of the 3 approved stores (plus alternate brands for out-of-stock testing)
  const existingInvCount = (db.prepare('SELECT COUNT(*) AS cnt FROM store_inventory').get() as { cnt: number }).cnt;
  if (existingInvCount === 0) {
    const insertInv = db.prepare(`
      INSERT INTO store_inventory (
        id, store_id, product_id, sku_name, brand, category, pack_size, unit, price, stock_qty, in_stock, aliases_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stores.slice(0, 3).forEach((store, storeIdx) => {
      CATALOG_PRODUCTS.forEach((p, prodIdx) => {
        const price = Math.max(5, Math.round(p.basePrice * store.priceFactor));
        let stockQty = 25 + ((prodIdx * 7 + storeIdx * 5) % 40);
        let inStock = 1;

        // Intentional realistic stock differences across stores for demoing comparison & alternatives:
        // Store 1 (Gupta): Eggs only 4 left (partial for "6 ande"), Sugar out of stock? No, keep Store 1 mostly full,
        // Store 2 (Bansal): Wheat flour (aata) out of stock (with Rajdhani Chakki Atta alternative!), Sugar cheaper
        // Store 3 (Azad): Cooking oil (Fortune) out of stock (with Dhara Mustard Oil alternative!)
        if (storeIdx === 0 && p.canonical === 'eggs') {
          stockQty = 4; // partial availability when customer asks for 6!
        }
        if (storeIdx === 1 && p.canonical === 'wheat flour') {
          stockQty = 0;
          inStock = 0;
        }
        if (storeIdx === 2 && p.canonical === 'cooking oil') {
          stockQty = 0;
          inStock = 0;
        }

        insertInv.run(
          crypto.randomUUID(),
          store.id,
          catalogIds.get(p.canonical) || null,
          p.en,
          p.brand,
          p.category,
          p.packSize,
          p.unit,
          price,
          stockQty,
          inStock,
          `${p.canonical} ${p.aliases.join(' ')}`
        );
      });

      // Add 2 extra alternative-brand SKUs per store so alternatives are always rich
      insertInv.run(
        crypto.randomUUID(),
        store.id,
        catalogIds.get('wheat flour') || null,
        'Patanjali Whole Wheat Chakki Atta',
        'Patanjali',
        'Flours & Grains',
        1,
        'kg',
        42,
        18,
        1,
        'wheat flour aata atta chakki atta'
      );
      insertInv.run(
        crypto.randomUUID(),
        store.id,
        catalogIds.get('cooking oil') || null,
        'Saffola Gold Blended Oil',
        'Saffola',
        'Oils & Ghee',
        1,
        'litre',
        168,
        15,
        1,
        'cooking oil tel refined oil'
      );
    });
  }

  // Seed one completed historical order so "Repeat Order" and "Demand Insights" work out of the box
  const existingOrders = (db.prepare('SELECT COUNT(*) AS cnt FROM orders').get() as { cnt: number }).cnt;
  if (existingOrders === 0) {
    const pastOrderId = 'oooooooo-oooo-4ooo-8ooo-ooooooooooo1';
    db.prepare(`
      INSERT INTO orders (
        id, order_number, customer_id, store_id, status, fulfillment_type,
        delivery_address, subtotal, tax_amount, delivery_fee, final_total,
        bill_confirmed, payment_status, payment_method, created_at
      ) VALUES (?, 'VK-2610042', ?, ?, 'completed', 'delivery',
        'B-42, Lajpat Nagar II, New Delhi', 362, 9.05, 15, 386.05,
        1, 'paid', 'upi', datetime('now', '-2 days'))
    `).run(pastOrderId, customerId, stores[0].id);

    const insertPastItem = db.prepare(`
      INSERT INTO order_items (id, order_id, item_name, requested_qty, confirmed_qty, unit, unit_price, line_total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `);
    insertPastItem.run(crypto.randomUUID(), pastOrderId, 'Aashirvaad Shudh Chakki Atta', 2, 2, 'kg', 46, 92);
    insertPastItem.run(crypto.randomUUID(), pastOrderId, 'Fortune Sunlite Refined Oil', 1, 1, 'litre', 145, 145);
    insertPastItem.run(crypto.randomUUID(), pastOrderId, 'Tata Iodized Salt', 1, 1, 'packet', 28, 28);
    insertPastItem.run(crypto.randomUUID(), pastOrderId, 'Farm Fresh White Eggs', 6, 6, 'piece', 8, 48);
    insertPastItem.run(crypto.randomUUID(), pastOrderId, 'Uttam Sulphurless Sugar', 1, 1, 'g', 49, 49);

    const insertDemand = db.prepare(`
      INSERT INTO demand_events (id, store_id, product_name_normalized, was_out_of_stock, quantity, created_at)
      VALUES (?, ?, ?, ?, ?, datetime('now', '-1 days'))
    `);
    insertDemand.run(crypto.randomUUID(), stores[0].id, 'wheat flour', 0, 2);
    insertDemand.run(crypto.randomUUID(), stores[0].id, 'cooking oil', 0, 1);
    insertDemand.run(crypto.randomUUID(), stores[0].id, 'amul ice cream', 1, 1);
    insertDemand.run(crypto.randomUUID(), stores[0].id, 'amul ice cream', 1, 2);
    insertDemand.run(crypto.randomUUID(), stores[0].id, 'brown rice', 1, 1);

    // Seed Demo Customer Udhaar
    const insertCustomerUdhaar = db.prepare(`
      INSERT OR REPLACE INTO customer_udhaar (id, store_id, customer_id, balance, credit_limit, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertCustomerUdhaar.run('uuuuuuuu-uuuu-4uuu-8uuu-uuuuuuuuuu01', stores[0].id, customerId, 450.0, 5000.0, 'Regular neighborhood customer');
    insertCustomerUdhaar.run('uuuuuuuu-uuuu-4uuu-8uuu-uuuuuuuuuu02', stores[0].id, buyer2Id, 820.0, 5000.0, 'Monthly ration credit');

    // Seed Demo Suppliers for Gupta Kirana
    const insertSupplier = db.prepare(`
      INSERT OR REPLACE INTO suppliers (id, store_id, supplier_code, name, phone, contact_person, category, balance)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const sup1Id = 'sssssupp-1111-4sss-8sss-ssssssssss01';
    const sup2Id = 'sssssupp-2222-4sss-8sss-ssssssssss02';
    const sup3Id = 'sssssupp-3333-4sss-8sss-ssssssssss03';
    insertSupplier.run(sup1Id, stores[0].id, 'SUP-101', 'Amul Dairy & Ice Cream Agency', '+919871100101', 'Manoj Sharma', 'Dairy & Cold Storage', 3200.0);
    insertSupplier.run(sup2Id, stores[0].id, 'SUP-102', 'Aashirvaad & ITC Staples Hub', '+919871100102', 'Rajesh Khandelwal', 'Flours & Grains Wholesaler', 5800.0);
    insertSupplier.run(sup3Id, stores[0].id, 'SUP-103', 'Fortune Oil & Spices Depot', '+919871100103', 'Satish Verma', 'Edible Oils & Condiments', 1500.0);

    const insertUdhaarTx = db.prepare(`
      INSERT OR REPLACE INTO udhaar_transactions (id, store_id, party_type, party_id, type, amount, balance_before, balance_after, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUdhaarTx.run(crypto.randomUUID(), stores[0].id, 'customer', customerId, 'credit_added', 450.0, 0.0, 450.0, 'Pending grocery credit from previous week');
    insertUdhaarTx.run(crypto.randomUUID(), stores[0].id, 'customer', buyer2Id, 'credit_added', 820.0, 0.0, 820.0, 'Monthly ration partial balance');
    insertUdhaarTx.run(crypto.randomUUID(), stores[0].id, 'supplier', sup1Id, 'supply_received', 3200.0, 0.0, 3200.0, 'Delivered 120 Milk packets & Paneer on credit');
    insertUdhaarTx.run(crypto.randomUUID(), stores[0].id, 'supplier', sup2Id, 'supply_received', 5800.0, 0.0, 5800.0, 'Delivered 25 bags Aashirvaad Atta on credit');
    insertUdhaarTx.run(crypto.randomUUID(), stores[0].id, 'supplier', sup3Id, 'supply_received', 1500.0, 0.0, 1500.0, 'Delivered 2 tins Fortune Sunflower oil on credit');
  }

  // Seed Griha Udyog (Home Papad Makers & Listings)
  seedGrihaUdyog(db);
  // Seed DeadStock Inventory & Supplier Lots
  seedDeadStockAndSupplierLots(db);
  // Seed Festive Seasons & High-Margin Sweets
  seedFestiveSeasons(db);
}

export function seedGrihaUdyog(db: DatabaseSync = getDb()): void {
  try {
    const makerCount = (db.prepare('SELECT COUNT(*) AS cnt FROM griha_udyog_makers').get() as { cnt: number }).cnt;
    if (makerCount > 0) return;
  } catch {
    return;
  }

  const insertMaker = db.prepare(`
    INSERT OR REPLACE INTO griha_udyog_makers (
      id, name, contact_person, phone, address, locality, story, years_active, avatar_emoji, rating, total_orders, total_earnings
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertListing = db.prepare(`
    INSERT OR REPLACE INTO papad_listings (
      id, maker_id, title, variety, description, ingredients, pack_weight_g, retail_price, wholesale_price, min_wholesale_qty, stock_qty, badge
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Maker 1: Shanta Ben
  const m1Id = 'griha-maker-001-shanta-ben-papad';
  insertMaker.run(
    m1Id,
    'Shanta Ben Griha Udyog (शान्ता बेन)',
    'Shanta Ben Patel',
    '+919811223301',
    'House 44, Gali 2, Amar Colony, New Delhi',
    'Amar Colony, Lajpat Nagar',
    'Low-income mother supporting her family for 14 years. Handcrafts pure Moong Dal & Hing papads using traditional rooftop sun-drying without machines.',
    14,
    '👵',
    4.9,
    184,
    34200.0
  );

  insertListing.run(
    'papad-list-001',
    m1Id,
    'Traditional Gujarati Moong Dal Papad',
    'moong',
    'Thin, crispy handmade sun-dried moong dal papad with authentic Asafoetida (Hing) & crushed black pepper.',
    'Moong dal flour, Urad dal flour, Asafoetida, Black Pepper, Salt, Edible Vegetable Oil',
    200,
    60,
    42,
    20,
    150,
    '100% Homemade · Traditional Sun-Dried'
  );

  insertListing.run(
    'papad-list-002',
    m1Id,
    'Spicy Urad Kali Mirch Special Papad',
    'urad_kali_mirch',
    'Crisp and peppery rolled papads made strictly using hand rolling pin (belan). Perfect for roasting or frying.',
    'Urad dal, Coarsely crushed Black Pepper, Cumin, Rock Salt, Hing',
    200,
    65,
    45,
    20,
    120,
    'Hand-Rolled · Zero Preservatives'
  );

  // Maker 2: Sunita Devi
  const m2Id = 'griha-maker-002-sunita-devi';
  insertMaker.run(
    m2Id,
    'Sunita Devi Homemade Papads (सुनीता देवी)',
    'Sunita Devi',
    '+919811223302',
    'Quarter 12, Block C, Lajpat Nagar II, New Delhi',
    'Lajpat Nagar II',
    'Mother of 3 children. Started her cottage venture to finance her children’s schooling. Renowned in the neighbourhood for spicy Rajasthani Bikaneri chana masala and garlic papad.',
    8,
    '🧕',
    4.8,
    142,
    26800.0
  );

  insertListing.run(
    'papad-list-003',
    m2Id,
    'Bikaneri Chana Masala Papad',
    'chana_masala',
    'Authentic Rajasthani recipe with roasted spices and pungent Hing. Crunchy and flavorful.',
    'Chana dal flour, Moong dal, Ajwain, Red chilli flakes, Cumin seeds, Sea salt',
    250,
    70,
    48,
    20,
    100,
    'Authentic Bikaneri Recipe'
  );

  insertListing.run(
    'papad-list-004',
    m2Id,
    'Desi Lahsun (Garlic) Masala Papad',
    'garlic_masala',
    'Freshly ground desi garlic blended into slow-kneaded dough. Unmatched aroma and zest.',
    'Urad flour, Fresh Garlic paste, Red chilli, Hing, Cumin, Salt',
    200,
    65,
    44,
    20,
    90,
    'Fresh Desi Lahsun · Handcrafted'
  );

  // Maker 3: Radhika Bachat Gat
  const m3Id = 'griha-maker-003-radhika-shg';
  insertMaker.run(
    m3Id,
    'Radhika Mahila Bachat Gat (महिला बचत गट)',
    'Radhika Sharma & 5 Homemakers',
    '+919811223303',
    'Gali 7, Kotla Mubarakpur, New Delhi',
    'Kotla Mubarakpur',
    'Self-help collective of 6 neighborhood women working cooperatively for financial independence and dignity. Specializing in traditional steamed and sun-dried Rice Khichiya papads.',
    5,
    '👩‍🍳',
    5.0,
    96,
    19500.0
  );

  insertListing.run(
    'papad-list-005',
    m3Id,
    'Rajasthani Chawal Khichiya Papad (खिचिया)',
    'rice_khichiya',
    'Steam-cooked rice dough spiced with green chillies, cumin and papad khar, sun-dried into large puffy crisps.',
    'Rice flour, Green chillies, Cumin, Papad Khar, Sesame seeds, Salt',
    300,
    75,
    52,
    15,
    110,
    'Heritage Khichiya · High Puff'
  );

  insertListing.run(
    'papad-list-006',
    m3Id,
    'Methi & Jeera Crispy Papad',
    'methi',
    'Digestive and wholesome papad infused with fresh fenugreek leaves (methi) and whole roasted jeera.',
    'Moong & Urad flour, Dried Kasuri Methi, Roasted Cumin, Black Salt',
    200,
    60,
    40,
    20,
    80,
    'Digestive & Crunchy'
  );
}

export function seedDeadStockAndSupplierLots(db: DatabaseSync = getDb()): void {
  try {
    const lotCount = (db.prepare('SELECT COUNT(*) AS cnt FROM supplier_stock_lots').get() as { cnt: number }).cnt;
    if (lotCount > 0) return;

    const guptaStoreId = 'ssssssss-ssss-4sss-8sss-sssssssssss1';
    const store = db.prepare('SELECT id FROM stores WHERE id = ?').get(guptaStoreId);
    if (!store) return;

    // Fetch suppliers for Gupta Kirana
    const suppliers = db.prepare('SELECT id, name FROM suppliers WHERE store_id = ?').all(guptaStoreId) as Array<{ id: string; name: string }>;
    const supMap = new Map(suppliers.map(s => [s.name, s.id]));

    const sup1Id = supMap.get('Amul Dairy & Ice Cream Agency') || suppliers[0]?.id || null;
    const sup2Id = supMap.get('Aashirvaad & ITC Staples Hub') || suppliers[1]?.id || null;
    const sup3Id = supMap.get('Fortune Oil & Spices Depot') || suppliers[2]?.id || null;

    // Update store inventory items with supplier info and realistic stock arrival dates
    const updateInv = db.prepare(`
      UPDATE store_inventory 
      SET supplier_name = ?, supplier_id = ?, last_stocked_at = ?, lot_number = ?, purchase_cost = ?
      WHERE store_id = ? AND sku_name = ?
    `);

    // 1. DeadStock items (Received 8-14 days ago, ZERO sales this entire week)
    updateInv.run('Aashirvaad & ITC Staples Hub', sup2Id, "2026-11-18 10:00:00", 'LOT-TEA-102', 105.0, guptaStoreId, 'Brooke Bond Red Label Tea');
    updateInv.run('Fortune Oil & Spices Depot', sup3Id, "2026-11-16 11:30:00", 'LOT-JAM-301', 110.0, guptaStoreId, 'Kissan Mixed Fruit Jam');
    updateInv.run('Fortune Oil & Spices Depot', sup3Id, "2026-11-15 09:00:00", 'LOT-JAG-402', 36.0, guptaStoreId, 'Organic Kolhapuri Jaggery');
    updateInv.run('Local Produce Mandi', null, "2026-11-19 08:00:00", 'LOT-APL-881', 125.0, guptaStoreId, 'Shimla Royal Apple');
    updateInv.run('Fortune Oil & Spices Depot', sup3Id, "2026-11-17 14:00:00", 'LOT-SPICE-22', 24.0, guptaStoreId, 'Catch Dhania Powder');
    updateInv.run('Aashirvaad & ITC Staples Hub', sup2Id, "2026-11-14 16:00:00", 'LOT-POOJA-09', 18.0, guptaStoreId, 'Mangaldeep Sandal Agarbatti');
    updateInv.run('Aashirvaad & ITC Staples Hub', sup2Id, "2026-11-15 12:00:00", 'LOT-COFF-55', 135.0, guptaStoreId, 'Nescafe Classic Coffee');
    updateInv.run('Aashirvaad & ITC Staples Hub', sup2Id, "2026-11-16 15:00:00", 'LOT-SOAP-73', 28.0, guptaStoreId, 'Dettol Original Bath Soap');

    // 2. Active fast moving items (Stocked recently, selling rapidly)
    updateInv.run('Aashirvaad & ITC Staples Hub', sup2Id, "2026-11-26 10:00:00", 'LOT-ATTA-991', 38.0, guptaStoreId, 'Aashirvaad Shudh Chakki Atta');
    updateInv.run('Fortune Oil & Spices Depot', sup3Id, "2026-11-25 11:00:00", 'LOT-OIL-812', 122.0, guptaStoreId, 'Fortune Sunlite Refined Oil');
    updateInv.run('Amul Dairy & Ice Cream Agency', sup1Id, "2026-11-27 07:30:00", 'LOT-GHEE-451', 265.0, guptaStoreId, 'Amul Pure Cow Ghee');
    updateInv.run('Amul Dairy & Ice Cream Agency', sup1Id, "2026-11-28 06:00:00", 'LOT-MILK-109', 48.0, guptaStoreId, 'Amul Taaza Toned Milk');

    // Insert supplier stock lot tracking records
    const insertLot = db.prepare(`
      INSERT OR REPLACE INTO supplier_stock_lots (
        id, store_id, supplier_id, supplier_name, sku_name, lot_number,
        quantity_received, unit, purchase_cost, selling_price, received_at, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertLot.run(
      'lot-dead-001', guptaStoreId, sup2Id, 'Aashirvaad & ITC Staples Hub',
      'Brooke Bond Red Label Tea', 'LOT-TEA-102', 60, 'g', 105.0, 132.0,
      '2026-11-18 10:00:00', 'flagged_deadstock', 'Unsold lot for 11 days. Zero sales in the entire week. Flagged as DeadStock / Do Not Reorder.'
    );

    insertLot.run(
      'lot-dead-002', guptaStoreId, sup3Id, 'Fortune Oil & Spices Depot',
      'Kissan Mixed Fruit Jam', 'LOT-JAM-301', 45, 'bottle', 110.0, 145.0,
      '2026-11-16 11:30:00', 'flagged_deadstock', 'Unsold lot for 13 days. Zero units sold in 7 days. Recommend clearance discount.'
    );

    insertLot.run(
      'lot-dead-003', guptaStoreId, sup3Id, 'Fortune Oil & Spices Depot',
      'Organic Kolhapuri Jaggery', 'LOT-JAG-402', 40, 'g', 36.0, 48.0,
      '2026-11-15 09:00:00', 'flagged_deadstock', 'Unsold lot for 14 days. Zero movement. Flagged: Less Frequently Bought Item.'
    );

    insertLot.run(
      'lot-dead-004', guptaStoreId, null, 'Local Produce Mandi',
      'Shimla Royal Apple', 'LOT-APL-881', 50, 'kg', 125.0, 165.0,
      '2026-11-19 08:00:00', 'flagged_deadstock', 'Perishable stock aging 10 days. Zero sales. High capital locked (₹8,745).'
    );

    insertLot.run(
      'lot-active-005', guptaStoreId, sup2Id, 'Aashirvaad & ITC Staples Hub',
      'Aashirvaad Shudh Chakki Atta', 'LOT-ATTA-991', 25, 'kg', 38.0, 46.0,
      '2026-11-26 10:00:00', 'active', 'Fast moving staple. 2 bags sold this week. Healthy stock turnover.'
    );

    insertLot.run(
      'lot-active-006', guptaStoreId, sup1Id, 'Amul Dairy & Ice Cream Agency',
      'Amul Pure Cow Ghee', 'LOT-GHEE-451', 50, 'ml', 265.0, 315.0,
      '2026-11-27 07:30:00', 'active', 'High demand product. 43 units sold this week. Reorder priority.'
    );
  } catch (err) {
    console.warn('Note: could not seed deadstock supplier lots:', err);
  }
}

export function seedFestiveSeasons(db: DatabaseSync = getDb()): void {
  try {
    const existingFestivals = (db.prepare('SELECT COUNT(*) AS cnt FROM festivals').get() as { cnt: number }).cnt;
    if (existingFestivals > 0) return;

    const insertFestival = db.prepare(`
      INSERT INTO festivals (id, name, name_hi, season, upcoming_month, status, description, banner_tag, emoji, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertFestival.run(
      'diwali',
      'Diwali - Festival of Lights',
      'दीवाली (रोशनी और मिठाइयों का महापर्व)',
      'Autumn / Pre-Winter',
      'Oct - Nov',
      'active',
      'The biggest festive shopping season in India. Peak consumer demand for Kaju Katli, Desi Ghee Ladoos, Soan Papdi, Mitti Diyas, and puja sets.',
      'Peak Festive Month · High Margin (30-42%) Sweets',
      '🪔',
      1
    );

    insertFestival.run(
      'holi',
      'Holi - Festival of Colors',
      'होली (रंग और गुजिया का त्योहार)',
      'Spring',
      'March',
      'upcoming',
      'Joyous festival of spring colors. High consumer demand for Mawa Gujiya, Kesariya Thandai, Organic Herbal Gulal, and festive mathris.',
      'Spring Season Demand · Gujiya & Thandai Specialist',
      '🎨',
      2
    );

    insertFestival.run(
      'christmas',
      'Christmas & New Year Festivities',
      'क्रिसमस और नव वर्ष (विंटर डिलाइट्स)',
      'Winter',
      'December',
      'upcoming',
      'Year-end holiday celebrations. Unmatched sales for rich fruit plum cakes, artisanal butter cookies, and holiday gift hampers.',
      'Winter Bakery Specials · 38-42% Profit Margins',
      '🎄',
      3
    );

    insertFestival.run(
      'makar_sankranti',
      'Makar Sankranti & Lohri',
      'मकर संक्रांति और लोहड़ी (तिल-गुड़ महोत्सव)',
      'Winter',
      'January',
      'upcoming',
      'Traditional harvest festival. Strong local demand for Til-Gud Ladoos, Khasta Gajak, Rewri, and roasted dry peanuts.',
      'Harvest Goodness · Winter Til-Gud Specials',
      '🪁',
      4
    );

    insertFestival.run(
      'raksha_bandhan',
      'Raksha Bandhan',
      'रक्षाबंधन (घेवर और भाई-बहन का स्नेह)',
      'Monsoon',
      'August',
      'upcoming',
      'The supreme sweet-gifting occasion. Explosive demand for authentic Desi Ghee Ghewar, Malai Ghewar, and luxury dry-fruit boxes.',
      'Monsoon Special · Fresh Desi Ghee Ghewar Hub',
      '🎁',
      5
    );

    insertFestival.run(
      'eid',
      'Eid-ul-Fitr',
      'ईद-उल-फ़ित्र (शीर खुरमा और मिठास)',
      'Summer / Spring',
      'April - May',
      'upcoming',
      'Celebration of brotherhood and joy. High volume sales for roasted fine vermicelli (sewaiyan), royal dates, and dry fruit hampers.',
      'Royal Festive Delicacies · Sewaiyan & Dates',
      '🌙',
      6
    );

    const insertItem = db.prepare(`
      INSERT INTO festive_items (
        id, festival_id, name, name_hi, category, description,
        typical_shelf_life_days, shelf_life_warning, wholesale_cost,
        retail_price, market_mrp, expected_margin_pct, expected_demand_spike,
        supplier_name, supplier_min_lot, unit, is_pure_desi_ghee, image_emoji
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // DIWALI ITEMS
    insertItem.run(
      'fest-diwali-001', 'diwali', 'Royal Kaju Katli (Silver Vark 500g)', 'शाही काजू कतली (500g)', 'sweets',
      'Crafted with 100% premium Goa cashews and edible silver leaf. Melt-in-mouth richness with no adulteration.',
      14, 'Moderate shelf life (14 days). Keep in cool dry storage.', 280.0, 440.0, 490.0,
      36.4, '6.2x surge in pre-Diwali week', 'Haldiram & Bikaner Wholesale Depot', 12, 'box', 0, '💎'
    );

    insertItem.run(
      'fest-diwali-002', 'diwali', 'Shudh Desi Ghee Besan & Motichoor Ladoo (800g Box)', 'शुद्ध देसी घी बेसन व मोतीचूर लड्डू (800g)', 'sweets',
      'Slow-roasted premium gram flour and motichoor beads fried in pure cow ghee, garnished with melon seeds and pistachios.',
      12, 'Short-to-medium shelf life (12 days). High turnover item.', 240.0, 399.0, 450.0,
      39.8, '5.8x surge during Dhanteras and Diwali', 'Shree Krishna Sweets & Dairy', 10, 'box', 1, '🪔'
    );

    insertItem.run(
      'fest-diwali-003', 'diwali', 'Bikaji Royal Soan Papdi Festive Gift Box (1kg)', 'शाही सोन पापड़ी फेस्टिव गिफ्ट पैक (1kg)', 'gifts',
      'Crispy flaky layers enriched with almonds, pistachios and cardamom. Perfect festive gift.',
      90, 'Long shelf life (90 days). Safe to stock early in bulk.', 175.0, 260.0, 300.0,
      32.7, '4.2x surge in gifting season', 'Bikaji Foods Distributor', 15, 'box', 1, '🎁'
    );

    insertItem.run(
      'fest-diwali-004', 'diwali', 'Haldiram Gulab Jamun Juicy Tin (1kg)', 'हलदीराम गुलाब जामुन टिन (1kg)', 'sweets',
      'Soft khoya dumplings soaked in fragrant cardamom & rose syrup. Ready-to-serve festival dessert.',
      120, 'Long shelf life (4 months unopened). Low inventory spoilage risk.', 160.0, 240.0, 265.0,
      33.3, '4.0x festive volume', 'Haldiram & Bikaner Wholesale Depot', 12, 'can', 0, '🍯'
    );

    insertItem.run(
      'fest-diwali-005', 'diwali', 'Handcrafted Terracotta Mitti Ke Diye (Pack of 24)', 'हस्तनिर्मित मिट्टी के दीये (24 पीस)', 'puja_items',
      'Eco-friendly traditional clay oil lamps hand-molded by local potters. Essential for Diwali illuminations.',
      365, 'Non-perishable. High peak sales during 3 days of Diwali.', 45.0, 75.0, 99.0,
      40.0, '12.0x explosive demand on Choti & Badi Diwali', 'Khadi Gramodyog Artisan Cluster', 20, 'pack', 0, '🪔'
    );

    insertItem.run(
      'fest-diwali-006', 'diwali', 'Shubh Labh Brass Puja Thali & Bhimseni Camphor Kit', 'शुभ लाभ ब्रास पूजा थाली व कपूर किट', 'puja_items',
      'Complete Diwali Lakshmi-Ganesh puja kit with engraved brass thali, pure Bhimseni camphor, roli, and akshat.',
      365, 'Non-perishable. High margin devotional item.', 210.0, 349.0, 399.0,
      39.8, '5.0x pre-Diwali demand spike', 'Vedic Puja Bhandar Supply', 8, 'kit', 0, '✨'
    );

    // HOLI ITEMS
    insertItem.run(
      'fest-holi-001', 'holi', 'Desi Ghee Mawa & Dryfruit Gujiya (500g)', 'देसी घी मावा ड्राईफ्रूट गुजिया (500g)', 'sweets',
      'Golden crisp dumplings stuffed with rich mawa (khoya), roasted dry fruits, chironji and fragrant cardamom.',
      6, '⚠️ High Perishable (6 days max). Order just 2-3 days before Holi to prevent loss.', 230.0, 380.0, 420.0,
      39.5, '9.5x extreme seasonal surge during Holi week', 'Shree Krishna Sweets & Dairy', 10, 'box', 1, '🥟'
    );

    insertItem.run(
      'fest-holi-002', 'holi', 'Kesariya Thandai Syrup & Badam Mix (750ml)', 'केसरिया बादाम ठंडाई सिरप (750ml)', 'beverages',
      'Cooling traditional drink concentrate loaded with saffron, almonds, poppy seeds, fennel and rose petals.',
      180, 'Long shelf life (6 months). Safe to order 2-3 weeks ahead.', 195.0, 310.0, 350.0,
      37.1, '7.0x surge on Holi day and gatherings', 'Guruji Thandai Wholesale Hub', 12, 'bottle', 0, '🥛'
    );

    insertItem.run(
      'fest-holi-003', 'holi', 'Organic Herbal Gulal Set (Skin-Safe 4 Colors 400g)', 'हर्बल ऑर्गेनिक गुलाल सेट (4 रंग 400g)', 'puja_items',
      '100% natural cornstarch and flower petal extracts. Non-toxic, eco-friendly and skin friendly.',
      365, 'Non-perishable. High demand family favorite.', 70.0, 120.0, 150.0,
      41.7, '15.0x spike 48 hours prior to Holi', 'NatureCraft Herbs Supplier', 25, 'pack', 0, '🎨'
    );

    insertItem.run(
      'fest-holi-004', 'holi', 'Crispy Namak Paare & Masala Mathri Tin (1kg)', 'खस्ता नमक पारे व मसाला मठरी (1kg)', 'snacks',
      'Double-fried crispy savoury crackers flavored with ajwain and black pepper. Perfect accompaniment to festive sweets.',
      45, 'Medium shelf life (45 days in sealed tin). Steady festive snacking demand.', 150.0, 235.0, 275.0,
      36.2, '4.5x surge during Holi week', 'Haldiram & Bikaner Wholesale Depot', 10, 'tin', 0, '🥨'
    );

    // CHRISTMAS ITEMS
    insertItem.run(
      'fest-xmas-001', 'christmas', 'Traditional Rich Plum Cake (Eggless & Dryfruit 500g)', 'ट्रेडिशनल रिच प्लम केक (500g)', 'sweets',
      'Slow-baked fruit cake brimming with soaked raisins, glazed cherries, candied peels, walnuts and festive spices.',
      45, 'Medium shelf life (45 days). High holiday demand from Dec 20-31.', 220.0, 375.0, 425.0,
      41.3, '8.0x seasonal surge in late December', 'The Oberoi Bakery & Confectionery Distributors', 10, 'box', 0, '🍰'
    );

    insertItem.run(
      'fest-xmas-002', 'christmas', 'Artisanal Ginger & Butter Cookies Tin (350g)', 'जिंजर व बटर कुकीज फेस्टिव टिन (350g)', 'snacks',
      'European recipe spiced ginger cookies baked with pure butter and cinnamon. Great holiday tea-time snack.',
      60, 'Long shelf life (60 days in sealed tin). High impulse purchase.', 140.0, 225.0, 260.0,
      37.8, '4.0x winter season demand', 'BakeCraft Gourmet Supplies', 12, 'tin', 0, '🍪'
    );

    insertItem.run(
      'fest-xmas-003', 'christmas', 'Festive Belgian Truffle Chocolates (Assorted 300g)', 'बेल्जियन ट्रफल चॉकलेट्स गिफ्ट बॉक्स (300g)', 'gifts',
      'Silky smooth dark and milk chocolate truffles filled with hazelnut praline and salted caramel.',
      120, 'Long shelf life (4 months). Perfect year-end gifting SKU.', 215.0, 345.0, 395.0,
      37.7, '5.5x surge for New Year gifts', 'ChocoDelight Importers', 8, 'box', 0, '🍫'
    );

    // MAKAR SANKRANTI ITEMS
    insertItem.run(
      'fest-sankranti-001', 'makar_sankranti', 'Shudh Desi Ghee Til-Gud Ladoo (500g Box)', 'शुद्ध देसी घी तिल-गुड़ लड्डू (500g)', 'sweets',
      'Toasted white sesame seeds bound with organic Kolhapuri jaggery and pure cow ghee. Traditional winter warmth.',
      25, 'Medium shelf life (25 days). High demand in January.', 160.0, 260.0, 299.0,
      38.5, '7.5x spike around Jan 13-15', 'Kolhapur Jaggery & Sweet Masters', 12, 'box', 1, '🪁'
    );

    insertItem.run(
      'fest-sankranti-002', 'makar_sankranti', 'Morena Khasta Gajak & Peanut Chikki Combo (750g)', 'मुरैना खस्ता गजक व मूंगफली चिक्की कॉम्बो', 'snacks',
      'Legendary Morena recipe layered crisp sesame jaggery wafer and crunchy golden peanut chikki.',
      60, 'Long shelf life (60 days). Winter household staple.', 180.0, 290.0, 330.0,
      37.9, '6.0x surge throughout December-January', 'Morena Gajak Mandi Depot', 15, 'box', 0, '🥜'
    );

    // RAKSHA BANDHAN ITEMS
    insertItem.run(
      'fest-rakhi-001', 'raksha_bandhan', 'Desi Ghee Fresh Malai Ghewar (500g Festive Box)', 'देसी घी फ्रेश मलाई घेवर (500g)', 'sweets',
      'Honeycomb-textured Rajasthani delicacy fried in desi ghee, crowned with condensed saffron malai, pistachios and silver vark.',
      4, '⚠️ Highly Perishable (3-4 days max). Procure on order or 1-2 days before Rakhi.', 240.0, 410.0, 460.0,
      41.5, '11.0x surge on Raksha Bandhan weekend', 'Jaipuria Sweet Crafters', 8, 'box', 1, '🥮'
    );

    insertItem.run(
      'fest-rakhi-002', 'raksha_bandhan', 'Kaju Roll & Roasted Dryfruit Bites Luxury Box (500g)', 'काजू रोल व रोस्टेड ड्राईफ्रूट बाइट्स (500g)', 'gifts',
      'Exotic pistachio-stuffed cashew rolls and dates-almond sugar-free bites in a regal velvet packaging.',
      20, 'Moderate shelf life (20 days). High-margin premium sibling gift.', 310.0, 499.0, 560.0,
      37.9, '5.2x gifting demand', 'Haldiram & Bikaner Wholesale Depot', 10, 'box', 0, '🎁'
    );

    // EID ITEMS
    insertItem.run(
      'fest-eid-001', 'eid', 'Handmade Roasted Fine Vermicelli (Sewaiyan 500g) & Sheer Khurma Mix', 'रोस्टेड बारीक सेवइयां व शीर खुरमा मिक्स', 'sweets',
      'Golden roasted needle-thin vermicelli and dryfruit sheer khurma blend with green cardamom and saffron.',
      90, 'Long shelf life (3 months). Must-have for Chaand Raat and Eid morning.', 95.0, 155.0, 180.0,
      38.7, '9.0x spike during Chaand Raat', 'Old Delhi Spice & Sewaiyan Agency', 20, 'pack', 0, '🌙'
    );

    insertItem.run(
      'fest-eid-002', 'eid', 'Royal Medjool Khajoor / Dates Luxury Tin (500g)', 'रॉयल मेजदूल खजूर लग्जरी टिन (500g)', 'gifts',
      'Plump, naturally sweet jumbo Medjool dates imported fresh. Ideal for breaking fast and celebration.',
      180, 'Long shelf life (6 months). High-value seasonal delicacy.', 280.0, 430.0, 499.0,
      34.9, '6.5x surge in festive month', 'Al-Barakah Premium Dry Fruits', 10, 'tin', 0, '🌴'
    );

    // Seed initial procurement & inventory for Gupta Kirana (ssssssss-ssss-4sss-8sss-sssssssssss1)
    const guptaStoreId = 'ssssssss-ssss-4sss-8sss-sssssssssss1';
    const insertProcurement = db.prepare(`
      INSERT INTO store_festive_procurements (
        id, store_id, festive_item_id, festival_id, quantity_procured,
        cost_per_unit, selling_price, total_cost, projected_profit, status, expiry_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProcurement.run(
      'proc-fest-001', guptaStoreId, 'fest-diwali-001', 'diwali', 15,
      280.0, 440.0, 4200.0, 2400.0, 'in_stock', '2026-12-15'
    );

    insertProcurement.run(
      'proc-fest-002', guptaStoreId, 'fest-diwali-002', 'diwali', 20,
      240.0, 399.0, 4800.0, 3180.0, 'in_stock', '2026-12-12'
    );

    insertProcurement.run(
      'proc-fest-003', guptaStoreId, 'fest-diwali-003', 'diwali', 25,
      175.0, 260.0, 4375.0, 2125.0, 'in_stock', '2027-02-28'
    );

    insertProcurement.run(
      'proc-fest-004', guptaStoreId, 'fest-diwali-005', 'diwali', 30,
      45.0, 75.0, 1350.0, 900.0, 'in_stock', '2027-11-30'
    );

    // Also inject these festive delicacies into store_inventory for Gupta Kirana so they show in normal search / orders
    const insertInventory = db.prepare(`
      INSERT OR REPLACE INTO store_inventory (
        id, store_id, sku_name, category, price, stock_qty, unit, in_stock,
        supplier_name, purchase_cost, lot_number, last_stocked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);

    insertInventory.run(
      'inv-fest-001', guptaStoreId, 'Royal Kaju Katli (Silver Vark 500g)', 'Festive Sweets & Delights',
      440.0, 15, 'box', 1, 'Haldiram & Bikaner Wholesale Depot', 280.0, 'LOT-FEST-KAJU-01'
    );

    insertInventory.run(
      'inv-fest-002', guptaStoreId, 'Shudh Desi Ghee Besan & Motichoor Ladoo (800g Box)', 'Festive Sweets & Delights',
      399.0, 20, 'box', 1, 'Shree Krishna Sweets & Dairy', 240.0, 'LOT-FEST-LADOO-02'
    );

    insertInventory.run(
      'inv-fest-003', guptaStoreId, 'Bikaji Royal Soan Papdi Festive Gift Box (1kg)', 'Festive Sweets & Delights',
      260.0, 25, 'box', 1, 'Bikaji Foods Distributor', 175.0, 'LOT-FEST-SOAN-03'
    );

    insertInventory.run(
      'inv-fest-004', guptaStoreId, 'Handcrafted Terracotta Mitti Ke Diye (Pack of 24)', 'Festive Specials & Puja',
      75.0, 30, 'pack', 1, 'Khadi Gramodyog Artisan Cluster', 45.0, 'LOT-FEST-DIYA-05'
    );

    console.log('Seeded Festive Seasons catalog, Diwali/Holi/Xmas specialties with 30-42% margins.');
  } catch (err) {
    console.warn('Note: could not seed festive seasons:', err);
  }
}

export function seedDatabaseIfEmpty(db: DatabaseSync = getDb()): void {
  const userCount = (db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number }).cnt;
  if (userCount === 0) {
    seedDatabase(db);
  } else {
    seedGrihaUdyog(db);
    seedDeadStockAndSupplierLots(db);
    seedFestiveSeasons(db);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  runMigrations();
  seedDatabase();
  console.log('Seeded Voice Kirana demo database (3 approved stores + 1 pending, ~52 SKUs each, sample order).');
}
