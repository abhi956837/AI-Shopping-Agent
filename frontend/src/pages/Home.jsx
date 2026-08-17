import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Zap, ShoppingBag, Bot, Star, Shield } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const categories = [
  { name: 'Electronics', emoji: '💻', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100' },
  { name: 'Clothing', emoji: '👕', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100' },
  { name: 'Books', emoji: '📚', color: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100' },
  { name: 'Home & Garden', emoji: '🏡', color: 'bg-green-50 border-green-200 hover:bg-green-100' },
  { name: 'Sports', emoji: '⚽', color: 'bg-red-50 border-red-200 hover:bg-red-100' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/products?sort=rating&limit=6');
        setFeatured(res.data.products || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-6">
            <Bot className="w-4 h-4" />
            Powered by NVIDIA & RAG 🧠
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Your AI-Powered
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Shopping Assistant
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Let our AI find the best products for you, compare options, add to cart, and even place orders — all through natural conversation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-semibold text-lg transition-all hover:shadow-lg hover:shadow-blue-500/30"
            >
              Shop Now <ArrowRight className="w-5 h-5" />
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-3.5 rounded-xl font-semibold text-lg transition-all"
              >
                Try AI Assistant <Bot className="w-5 h-5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
              className={`${cat.color} border-2 rounded-xl p-6 flex flex-col items-center gap-3 transition-all hover:shadow-md cursor-pointer`}
            >
              <span className="text-4xl">{cat.emoji}</span>
              <span className="font-semibold text-gray-700 text-sm text-center">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">⭐ Top Rated Products</h2>
          <Link to="/products" className="text-blue-600 hover:text-blue-500 font-medium flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-xl h-72 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.slice(0, 6).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* How AI Shopping Works */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">🤖 How AI Shopping Works</h2>
          <p className="text-blue-200 text-center mb-12 max-w-xl mx-auto">
            Our NVIDIA-powered AI assistant uses RAG to handle the entire shopping process for you
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: '💬', title: 'Tell the AI', desc: 'Say what you need in plain English — "Find me the best laptop under $1000"' },
              { icon: '🔍', title: 'AI Searches', desc: 'The agent searches the catalog, compares products by rating and price' },
              { icon: '🛒', title: 'AI Adds to Cart', desc: 'Selects the best match and automatically adds it to your cart' },
              { icon: '✅', title: 'Order Placed', desc: 'Confirm once and the AI places your order — completely hands-free' },
            ].map((step, i) => (
              <div key={i} className="bg-white/10 backdrop-blur rounded-xl p-6 text-center border border-white/20">
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-blue-200 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { icon: <Shield className="w-8 h-8 text-blue-600" />, title: 'Secure Payments', desc: 'Your data is always protected' },
            { icon: <Star className="w-8 h-8 text-yellow-500" />, title: 'Top Quality', desc: 'Curated products with great ratings' },
            { icon: <ShoppingBag className="w-8 h-8 text-green-600" />, title: 'Fast Delivery', desc: 'Quick shipping on all orders' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-3 p-6 rounded-xl bg-white shadow-sm border border-gray-100">
              {item.icon}
              <h3 className="font-bold text-gray-800">{item.title}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
