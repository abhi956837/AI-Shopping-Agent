import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Star, ShoppingCart, ArrowLeft, Package, Minus, Plus } from 'lucide-react';
import api from '../api/axios';
import { setCart } from '../store/cartSlice';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        // Fetch related products in same category
        const relRes = await api.get(`/products?category=${encodeURIComponent(res.data.category)}&limit=4`);
        setRelated((relRes.data.products || relRes.data).filter((p) => p._id !== id).slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = async (redirect = false) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      setAdding(true);
      const res = await api.post('/cart/add', { productId: product._id, quantity });
      dispatch(setCart(res.data.cart));
      if (redirect) { navigate('/checkout'); return; }
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-5 h-5 ${i < Math.floor(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
    ));

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-gray-200 rounded-2xl h-96"></div>
          <div className="space-y-4">
            <div className="bg-gray-200 rounded h-8 w-3/4"></div>
            <div className="bg-gray-200 rounded h-4 w-1/2"></div>
            <div className="bg-gray-200 rounded h-10 w-1/3"></div>
            <div className="bg-gray-200 rounded h-24"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <span className="text-5xl mb-4 block">😕</span>
        <h2 className="text-2xl font-bold text-gray-700">Product not found</h2>
        <button onClick={() => navigate('/products')} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
        {/* Product Image */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 shadow-md">
          <img
            src={product.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(product.name)}/600/500`}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = `https://picsum.photos/seed/${product._id}/600/500`; }}
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <span className="inline-block bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full mb-3 w-fit">
            {product.category}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
          {product.brand && <p className="text-gray-400 text-sm mb-4">by {product.brand}</p>}

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">{renderStars(product.rating || 0)}</div>
            <span className="text-gray-600 text-sm">
              {product.rating?.toFixed(1)} ({product.reviewCount || 0} reviews)
            </span>
          </div>

          {/* Price */}
          <p className="text-4xl font-extrabold text-gray-900 mb-4">${product.price?.toFixed(2)}</p>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            <Package className="w-4 h-4 text-gray-400" />
            {product.stock > 10 ? (
              <span className="text-green-600 text-sm font-medium">In Stock ({product.stock} available)</span>
            ) : product.stock > 0 ? (
              <span className="text-orange-500 text-sm font-medium">Only {product.stock} left!</span>
            ) : (
              <span className="text-red-500 text-sm font-medium">Out of Stock</span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 mb-8 leading-relaxed">{product.description}</p>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {product.tags.map((tag) => (
                <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">#{tag}</span>
              ))}
            </div>
          )}

          {/* Quantity + Add to Cart */}
          {product.stock > 0 && (
            <div className="space-y-3">
              {/* Quantity Selector */}
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 font-medium">Quantity:</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 py-2 font-semibold border-x border-gray-200">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleAddToCart(false)}
                  disabled={adding}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                    added ? 'bg-green-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {adding ? 'Adding...' : added ? '✓ Added to Cart!' : 'Add to Cart'}
                </button>
                <button
                  onClick={() => handleAddToCart(true)}
                  disabled={adding}
                  className="flex-1 bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-xl font-semibold transition-all"
                >
                  Buy Now
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
