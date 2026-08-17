require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Customer = require('./models/Customer');

const MONGODB_URI = process.env.MONGODB_URI ;

const products = [
  // Electronics
  {
    name: 'ProBook Laptop 15',
    description: 'A powerful 15-inch laptop with Intel Core i7 processor, 16GB RAM, and 512GB SSD. Perfect for professionals and students who need reliable performance for demanding tasks.',
    price: 899.99,
    category: 'Electronics',
    brand: 'TechPro',
    stock: 45,
    rating: 4.7,
    reviewCount: 328,
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop',
    tags: ['laptop', 'computer', 'work', 'i7'],
  },
  {
    name: 'SoundMax Wireless Headphones',
    description: 'Premium noise-cancelling wireless headphones with 40-hour battery life and exceptional audio quality. Features comfortable over-ear cushions and foldable design for travel.',
    price: 149.99,
    category: 'Electronics',
    brand: 'SoundMax',
    stock: 120,
    rating: 4.5,
    reviewCount: 512,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
    tags: ['audio', 'wireless', 'headphones', 'music'],
  },
  {
    name: 'UltraPhone X12',
    description: 'Latest-generation smartphone with a 6.7-inch AMOLED display, triple camera system (108MP+12MP+5MP), 5G connectivity, and 5000mAh battery. Runs the newest Android version.',
    price: 699.99,
    category: 'Electronics',
    brand: 'UltraTech',
    stock: 78,
    rating: 4.6,
    reviewCount: 891,
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop',
    tags: ['phone', 'smartphone', '5G', 'android'],
  },
  {
    name: 'SmartFit Watch Pro',
    description: 'Advanced smartwatch with health monitoring, GPS tracking, sleep analysis, and 7-day battery life. Water-resistant up to 50m and compatible with both iOS and Android.',
    price: 299.99,
    category: 'Electronics',
    brand: 'SmartFit',
    stock: 60,
    rating: 4.4,
    reviewCount: 267,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
    tags: ['watch', 'fitness', 'smartwatch', 'health'],
  },
  {
    name: 'BoomBox Mini Speaker',
    description: 'Compact yet powerful Bluetooth speaker with 360-degree sound, 24-hour battery life, and waterproof design. Perfect for outdoor adventures or home use.',
    price: 79.99,
    category: 'Electronics',
    brand: 'BoomBox',
    stock: 200,
    rating: 4.3,
    reviewCount: 445,
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop',
    tags: ['speaker', 'bluetooth', 'portable', 'music'],
  },
  // Clothing
  {
    name: 'AeroRun Running Shoes',
    description: 'Lightweight and breathable running shoes with advanced cushioning technology and anti-slip soles. Designed for both road and trail running with a comfortable fit.',
    price: 89.99,
    category: 'Clothing',
    brand: 'AeroSport',
    stock: 150,
    rating: 4.6,
    reviewCount: 634,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop',
    tags: ['shoes', 'running', 'sports', 'footwear'],
  },
  {
    name: 'Classic Denim Jacket',
    description: 'Timeless denim jacket crafted from premium 100% cotton. Features a relaxed fit, chest pockets, and traditional button closure. Available in classic blue wash.',
    price: 129.99,
    category: 'Clothing',
    brand: 'UrbanStyle',
    stock: 85,
    rating: 4.4,
    reviewCount: 189,
    imageUrl: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=400&h=300&fit=crop',
    tags: ['jacket', 'denim', 'fashion', 'casual'],
  },
  {
    name: 'DriFit Sports T-Shirt',
    description: 'High-performance moisture-wicking t-shirt made from recycled materials. Keeps you cool and dry during intense workouts with its breathable mesh fabric.',
    price: 29.99,
    category: 'Clothing',
    brand: 'ActiveWear',
    stock: 300,
    rating: 4.2,
    reviewCount: 823,
    imageUrl: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&h=300&fit=crop',
    tags: ['shirt', 'sports', 'workout', 'gym'],
  },
  {
    name: 'FlexFit Yoga Pants',
    description: 'Ultra-comfortable yoga pants with four-way stretch fabric. High-waist design provides support and coverage during any yoga or fitness activity. Machine washable.',
    price: 59.99,
    category: 'Clothing',
    brand: 'ZenWear',
    stock: 110,
    rating: 4.7,
    reviewCount: 412,
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=300&fit=crop',
    tags: ['yoga', 'pants', 'fitness', 'flexible'],
  },
  // Books
  {
    name: 'JavaScript: The Definitive Guide',
    description: 'Comprehensive reference covering all aspects of modern JavaScript including ES2023 features, async programming, and browser APIs. Essential for web developers at all levels.',
    price: 39.99,
    category: 'Books',
    brand: 'CodePress',
    stock: 200,
    rating: 4.8,
    reviewCount: 1203,
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
    tags: ['javascript', 'programming', 'web', 'coding'],
  },
  {
    name: 'AI & Machine Learning Mastery',
    description: 'Hands-on guide to machine learning with Python, covering neural networks, deep learning, and real-world AI applications. Includes 50+ practical exercises.',
    price: 49.99,
    category: 'Books',
    brand: 'DataScience',
    stock: 175,
    rating: 4.9,
    reviewCount: 867,
    imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=300&fit=crop',
    tags: ['AI', 'machine learning', 'python', 'data science'],
  },
  {
    name: 'The Art of Cooking',
    description: 'A masterclass in culinary techniques from professional chefs. Features 300+ recipes ranging from simple weeknight meals to elegant dinner party dishes with stunning photography.',
    price: 34.99,
    category: 'Books',
    brand: 'CulinaryArts',
    stock: 90,
    rating: 4.5,
    reviewCount: 534,
    imageUrl: 'https://images.unsplash.com/photo-1589156229687-496a31ad1d1f?w=400&h=300&fit=crop',
    tags: ['cooking', 'recipes', 'food', 'culinary'],
  },
  {
    name: 'Mindful Living: A Self-Help Journey',
    description: 'A practical guide to mindfulness, stress reduction, and building positive habits. Based on scientific research and real-life case studies to help you achieve mental wellness.',
    price: 24.99,
    category: 'Books',
    brand: 'WellnessPress',
    stock: 140,
    rating: 4.3,
    reviewCount: 756,
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop',
    tags: ['mindfulness', 'self-help', 'wellness', 'habits'],
  },
  // Home & Garden
  {
    name: 'BrewMaster Coffee Maker',
    description: 'Programmable 12-cup coffee maker with built-in grinder, thermal carafe, and customizable brew strength. Wake up to fresh coffee with the 24-hour programmable timer.',
    price: 79.99,
    category: 'Home & Garden',
    brand: 'BrewMaster',
    stock: 65,
    rating: 4.5,
    reviewCount: 389,
    imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=400&h=300&fit=crop',
    tags: ['coffee', 'kitchen', 'appliance', 'morning'],
  },
  {
    name: 'AutoClean Robot Vacuum',
    description: 'Smart robot vacuum with LiDAR navigation, 3000Pa suction power, and automatic obstacle avoidance. Supports Google Home and Alexa voice control with app scheduling.',
    price: 299.99,
    category: 'Home & Garden',
    brand: 'AutoClean',
    stock: 40,
    rating: 4.6,
    reviewCount: 234,
    imageUrl: 'https://images.unsplash.com/photo-1589831377283-33cb1cc6ba5d?w=400&h=300&fit=crop',
    tags: ['vacuum', 'robot', 'cleaning', 'smart home'],
  },
  {
    name: 'GlowDesk LED Lamp',
    description: 'Eye-care LED desk lamp with adjustable color temperature (2700K-6500K), brightness control, USB charging port, and memory function. Reduces eye strain during long work sessions.',
    price: 44.99,
    category: 'Home & Garden',
    brand: 'GlowTech',
    stock: 180,
    rating: 4.4,
    reviewCount: 567,
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=300&fit=crop',
    tags: ['lamp', 'desk', 'LED', 'lighting'],
  },
  {
    name: 'GreenThumb Indoor Plant Kit',
    description: 'Complete indoor gardening kit with 6 herb seed varieties (basil, mint, lavender, rosemary, thyme, chives), organic soil, biodegradable pots, and growing guide.',
    price: 34.99,
    category: 'Home & Garden',
    brand: 'GreenThumb',
    stock: 95,
    rating: 4.2,
    reviewCount: 312,
    imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=300&fit=crop',
    tags: ['plants', 'garden', 'herbs', 'indoor'],
  },
  // Sports
  {
    name: 'ZenMat Premium Yoga Mat',
    description: 'Eco-friendly non-slip yoga mat made from natural tree rubber. Provides excellent cushioning and grip for all yoga styles. Includes carrying strap and alignment lines.',
    price: 45.99,
    category: 'Sports',
    brand: 'ZenSports',
    stock: 160,
    rating: 4.7,
    reviewCount: 789,
    imageUrl: 'https://images.unsplash.com/photo-1601122416805-e0aa62f79693?w=400&h=300&fit=crop',
    tags: ['yoga', 'fitness', 'mat', 'exercise'],
  },
  {
    name: 'FlexBand Resistance Set',
    description: 'Set of 5 resistance bands with varying difficulty levels (10-50 lbs). Includes door anchor, ankle straps, and handles. Perfect for home workouts, physical therapy, and strength training.',
    price: 24.99,
    category: 'Sports',
    brand: 'FlexFit',
    stock: 250,
    rating: 4.5,
    reviewCount: 934,
    imageUrl: 'https://images.unsplash.com/photo-1598136490941-30d885318abd?w=400&h=300&fit=crop',
    tags: ['resistance', 'bands', 'fitness', 'workout'],
  },
  {
    name: 'HydroFlow Water Bottle',
    description: 'Insulated stainless steel water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof lid, and available in multiple colors. 32oz capacity.',
    price: 34.99,
    category: 'Sports',
    brand: 'HydroFlow',
    stock: 300,
    rating: 4.6,
    reviewCount: 1456,
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=300&fit=crop',
    tags: ['water bottle', 'hydration', 'sports', 'insulated'],
  },
];

const customers = [
  {
    name: 'Admin User',
    email: 'admin@shop.com',
    password: 'admin123',
    role: 'admin',
    address: { street: '1 Admin St', city: 'San Francisco', state: 'CA', zip: '94102', country: 'USA' },
  },
  {
    name: 'Test Customer',
    email: 'test@test.com',
    password: 'test123',
    role: 'customer',
    address: { street: '123 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'USA' },
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await Customer.deleteMany({});
    console.log('🗑️  Cleared existing Products and Customers');

    // Insert products
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ Inserted ${createdProducts.length} products`);

    // Insert customers (password hashing is handled by pre-save hook)
    for (const c of customers) {
      await Customer.create(c);
    }
    console.log(`✅ Inserted ${customers.length} customers`);

    console.log('\n🎉 Seed complete!');
    console.log('   Admin login:    admin@shop.com / admin123');
    console.log('   Customer login: test@test.com  / test123');
    console.log('\n📦 Products by category:');
    const categories = [...new Set(products.map((p) => p.category))];
    categories.forEach((cat) => {
      const count = products.filter((p) => p.category === cat).length;
      console.log(`   ${cat}: ${count} products`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
