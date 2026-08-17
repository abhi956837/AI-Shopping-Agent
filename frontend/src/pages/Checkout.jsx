import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, CreditCard, MapPin } from 'lucide-react';
import api from '../api/axios';
import { useDispatch } from 'react-redux';
import { clearCart } from '../store/cartSlice';

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(null);

  const [address, setAddress] = useState({
    street: '', city: '', state: '', zip: '', country: 'USA',
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await api.get('/cart');
        const items = res.data.cart || [];
        if (items.length === 0) { navigate('/cart'); return; }
        setCartItems(items);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchCart();
  }, []);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const res = await api.post('/orders', { shippingAddress: address });
      dispatch(clearCart());
      setSuccess(res.data.order);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed! 🎉</h2>
        <p className="text-gray-500 mb-2">Your order has been successfully placed.</p>
        <p className="text-sm text-gray-400 mb-8">Order ID: <span className="font-mono font-semibold text-gray-700">{success._id}</span></p>
        <button onClick={() => navigate('/orders')} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
          View My Orders
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse"><div className="h-96 bg-gray-200 rounded-xl"></div></div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Shipping + Payment */}
        <form onSubmit={handlePlaceOrder} className="space-y-8">
          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 mb-5">
              <MapPin className="w-5 h-5 text-blue-600" /> Shipping Address
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Street Address</label>
                <input name="street" value={address.street} onChange={handleChange} required placeholder="123 Main St"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">City</label>
                  <input name="city" value={address.city} onChange={handleChange} required placeholder="New York"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">State</label>
                  <input name="state" value={address.state} onChange={handleChange} required placeholder="NY"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">ZIP Code</label>
                  <input name="zip" value={address.zip} onChange={handleChange} required placeholder="10001"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Country</label>
                  <input name="country" value={address.country} onChange={handleChange} required placeholder="USA"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Mock Payment */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 mb-5">
              <CreditCard className="w-5 h-5 text-blue-600" /> Payment
            </h2>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Card Number</label>
                <input defaultValue="4242 4242 4242 4242" readOnly
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-400 cursor-not-allowed" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Expiry</label>
                  <input defaultValue="12/28" readOnly
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-400 cursor-not-allowed" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">CVV</label>
                  <input defaultValue="***" readOnly
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white text-gray-400 cursor-not-allowed" />
                </div>
              </div>
              <p className="text-xs text-gray-400 text-center">🔒 Demo mode — no real payment processed</p>
            </div>
          </div>

          <button type="submit" disabled={placing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold text-lg transition-colors disabled:opacity-60">
            {placing ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Right: Order Summary */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {cartItems.map((item) => (
                <div key={item.product?._id} className="flex gap-3 items-center">
                  <img src={item.product?.imageUrl || `https://picsum.photos/seed/${item.product?._id}/60/60`}
                    alt={item.product?.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    onError={(e) => { e.target.src = `https://picsum.photos/seed/${item.product?._id}/60/60`; }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.product?.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
