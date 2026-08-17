import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { setCart } from '../store/cartSlice';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCartItems(res.data.cart || []);
      dispatch(setCart(res.data.cart || []));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const updateQuantity = async (productId, newQty) => {
    if (newQty < 1) { await removeItem(productId); return; }
    setUpdating((prev) => ({ ...prev, [productId]: true }));
    try {
      const res = await api.put('/cart/update', { productId, quantity: newQty });
      setCartItems(res.data.cart || []);
      dispatch(setCart(res.data.cart || []));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const removeItem = async (productId) => {
    setUpdating((prev) => ({ ...prev, [productId]: true }));
    try {
      const res = await api.delete(`/cart/${productId}`);
      setCartItems(res.data.cart || []);
      dispatch(setCart(res.data.cart || []));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="bg-gray-200 rounded-xl h-24"></div>)}
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some products to get started!</p>
        <Link to="/products" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">🛒 Shopping Cart ({cartItems.length} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.product?._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex gap-4 items-center">
              <img
                src={item.product?.imageUrl || `https://picsum.photos/seed/${item.product?._id}/100/100`}
                alt={item.product?.name}
                className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                onError={(e) => { e.target.src = `https://picsum.photos/seed/${item.product?._id}/100/100`; }}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 text-sm truncate">{item.product?.name}</h3>
                <p className="text-gray-400 text-xs mt-0.5">{item.product?.category}</p>
                <p className="text-blue-600 font-bold mt-1">${item.product?.price?.toFixed(2)}</p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => updateQuantity(item.product?._id, item.quantity - 1)}
                  disabled={updating[item.product?._id]}
                  className="px-2.5 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 py-1.5 font-semibold text-sm border-x border-gray-200 min-w-[36px] text-center">
                  {updating[item.product?._id] ? '...' : item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.product?._id, item.quantity + 1)}
                  disabled={updating[item.product?._id]}
                  className="px-2.5 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Subtotal + Remove */}
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-gray-900">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
                <button
                  onClick={() => removeItem(item.product?._id)}
                  disabled={updating[item.product?._id]}
                  className="text-red-400 hover:text-red-600 transition-colors mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-20">
            <h2 className="font-bold text-gray-800 text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-400">Free shipping on orders over $50</p>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
            <Link to="/products" className="block text-center text-sm text-gray-500 hover:text-gray-700 mt-3 transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
