import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Send, ShoppingCart, Search, Package, Star, Loader2, MessageSquare } from 'lucide-react';
import api from '../api/axios';

const SUGGESTED_PROMPTS = [
  'Find me the best laptop under $1000',
  'What are the top rated products?',
  'Add a yoga mat to my cart',
  'Show my recent orders',
  'Compare the best Airdopes',
  'Buy the cheapest book for me',
];

const TOOL_CONFIG = {
  searchProducts: { icon: '🔍', label: 'Searching products', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  getBestProduct: { icon: '⭐', label: 'Finding best match', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  getProductDetails: { icon: '📋', label: 'Getting product details', color: 'bg-gray-50 text-gray-700 border-gray-200' },
  compareProducts: { icon: '⚖️', label: 'Comparing products', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  addToCart: { icon: '🛒', label: 'Adding to cart', color: 'bg-green-50 text-green-700 border-green-200' },
  removeFromCart: { icon: '🗑️', label: 'Removing from cart', color: 'bg-red-50 text-red-700 border-red-200' },
  getCart: { icon: '🛍️', label: 'Checking cart', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  placeOrder: { icon: '✅', label: 'Placing order', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  getCustomerOrders: { icon: '📦', label: 'Getting order history', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  getCustomerProfile: { icon: '👤', label: 'Getting profile', color: 'bg-pink-50 text-pink-700 border-pink-200' },
};

function ToolCallBadge({ toolName, args }) {
  const config = TOOL_CONFIG[toolName] || { icon: '⚙️', label: toolName, color: 'bg-gray-50 text-gray-700 border-gray-200' };
  const argStr = args ? Object.entries(args).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') : '';

  return (
    <div className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${config.color} mb-1 mr-1`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
      {argStr && <span className="opacity-60 truncate max-w-[120px]">({argStr})</span>}
    </div>
  );
}

function Message({ message }) {
  const isUser = message.role === 'user';
  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[85%] ${isUser ? 'order-last' : 'order-first'}`}>
        {/* Tool calls (AI side only) */}
        {!isUser && message.toolCalls?.length > 0 && (
          <div className="mb-2 flex flex-wrap">
            {message.toolCalls.map((tc, i) => (
              <ToolCallBadge key={i} toolName={tc.name} args={tc.args} />
            ))}
          </div>
        )}

        {/* Message bubble */}
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-md'
              : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-md'
          }`}
        >
          {message.content.split(/(\[!\[.*?\]\(.*?\)\]\(.*?\)|!\[.*?\]\(.*?\))/g).map((part, i) => {
            const linkMatch = part.match(/\[!\[(.*?)\]\((.*?)\)\]\((.*?)\)/);
            if (linkMatch) {
              return (
                <Link key={i} to={linkMatch[3]} className="block hover:opacity-90 transition-opacity" title="Click to view product">
                  <img
                    src={linkMatch[2]}
                    alt={linkMatch[1]}
                    className="w-full max-w-[200px] h-32 object-cover rounded-lg my-2 shadow-sm border border-blue-300"
                  />
                </Link>
              );
            }
            const imgMatch = part.match(/!\[(.*?)\]\((.*?)\)/);
            if (imgMatch) {
              return (
                <img
                  key={i}
                  src={imgMatch[2]}
                  alt={imgMatch[1]}
                  className="w-full max-w-[200px] h-32 object-cover rounded-lg my-2 shadow-sm border border-gray-200"
                />
              );
            }
            return <span key={i}>{part}</span>;
          })}
        </div>

        {/* Native Product UI Cards based on tool results */}
        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (() => {
          // Collect all products from all tool calls in this message
          const allProducts = [];
          message.toolCalls.forEach((tc) => {
            if (tc.name === 'searchProducts' && tc.result?.products) {
              allProducts.push(...tc.result.products);
            } else if (tc.name === 'getBestProduct' && tc.result?.recommendation) {
              allProducts.push(tc.result.recommendation);
              if (tc.result.alternatives) allProducts.push(...tc.result.alternatives);
            } else if (tc.name === 'getProductDetails' && tc.result?.id) {
              allProducts.push(tc.result);
            }
          });

          // Deduplicate by ID
          const uniqueProducts = Array.from(new Map(allProducts.map(p => [p.id, p])).values());

          if (uniqueProducts.length > 0) {
            return (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 snap-x scrollbar-thin scrollbar-thumb-gray-200">
                {uniqueProducts.map(p => (
                  <Link key={p.id} to={`/products/${p.id}`} className="snap-start flex-shrink-0 w-32 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col group">
                    <div className="relative h-24 w-full bg-gray-100 overflow-hidden">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No image</div>
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col flex-grow">
                      <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-snug">{p.name}</p>
                      <p className="text-xs font-bold text-blue-600 mt-auto pt-1">${p.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            );
          }
          return null;
        })()}

        {/* Timestamp */}
        {time && (
          <p className={`text-xs text-gray-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>{time}</p>
        )}
      </div>
    </div>
  );
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! 👋 I'm Aria, your AI shopping assistant . I can search for products, compare options, add items to your cart, and even place orders for you!\n\nWhat can I help you find today?",
      timestamp: new Date().toISOString(),
      toolCalls: [],
    },
  ]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, messages]);

  const sendMessage = async (text) => {
    const userMessage = text || input.trim();
    if (!userMessage || isLoading) return;

    const userMsg = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: userMessage,
        conversationHistory,
      });

      const aiMsg = {
        role: 'assistant',
        content: res.data.reply,
        timestamp: new Date().toISOString(),
        toolCalls: res.data.toolCallsLog || [],
      };

      setMessages((prev) => [...prev, aiMsg]);
      setConversationHistory(res.data.updatedHistory || []);

      if (!isOpen) {
        setUnreadCount((prev) => prev + 1);
      }
    } catch (err) {
      const errMsg = {
        role: 'assistant',
        content: err.response?.data?.message || "I'm having trouble connecting. Please check your connection and try again.",
        timestamp: new Date().toISOString(),
        toolCalls: [],
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! How can I help you today?",
      timestamp: new Date().toISOString(),
      toolCalls: [],
    }]);
    setConversationHistory([]);
  };

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[360px] sm:w-[400px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col"
          style={{ height: '520px' }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">🤖</div>
              <div>
                <p className="font-semibold text-white text-sm">Aria - Shopping Assistant</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                  <span className="text-blue-200 text-xs flex items-center gap-1">Powered by NVIDIA & RAG 🧠</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={clearChat} title="Clear chat"
                className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-xs">
                Clear
              </button>
              <button onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-gray-50">
            {messages.map((msg, idx) => (
              <Message key={idx} message={msg} />
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex justify-start mb-3">
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                  <span className="text-sm text-gray-500">AI is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts (only when just opened or minimal messages) */}
          {messages.length <= 1 && !isLoading && (
            <div className="px-3 py-2 border-t border-gray-100 bg-white">
              <p className="text-xs text-gray-400 mb-2 px-1">Try asking:</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.slice(0, 4).map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-full border border-blue-200 transition-colors max-w-full truncate"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-3 border-t border-gray-100 bg-white rounded-b-2xl">
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me to find, compare, or buy products..."
                rows={1}
                disabled={isLoading}
                className="flex-1 resize-none border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 max-h-24"
                style={{ minHeight: '42px' }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-xl flex items-center justify-center transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1.5 text-center">Enter to send • Shift+Enter for new line</p>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 sm:right-6 z-50 w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full shadow-xl hover:shadow-blue-500/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        title="AI Shopping Assistant"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <span className="text-2xl">🤖</span>
        )}
        {/* Unread Badge */}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>
    </>
  );
}
