const OpenAI = require('openai');
const { tools } = require('./tools');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const mongoose = require('mongoose');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});
const AI_MODEL = process.env.OPENAI_MODEL ; // fallback if not set

// Helper to find a product even if the AI hallucinates and passes the name instead of the ID
async function findProductSafe(idOrName) {
  if (mongoose.Types.ObjectId.isValid(idOrName)) {
    const p = await Product.findById(idOrName);
    if (p) return p;
  }
  // Fallback: search by exact name (case insensitive)
  return await Product.findOne({ name: { $regex: new RegExp('^' + idOrName + '$', 'i') } });
}

/**
 * Execute a tool call requested by the model
 * @param {string} toolName - The function name
 * @param {object} toolArgs - The function arguments
 * @param {string} customerId - The authenticated customer's ID
 * @returns {object} Tool execution result
 */
async function executeTool(toolName, toolArgs, customerId) {
  switch (toolName) {
    case 'searchProducts': {
      const { query, category, minPrice, maxPrice, sort } = toolArgs;
      const filter = {};
      if (query) {
        const terms = query.split(/\s+/).filter(t => t.length > 2);
        if (terms.length > 0) {
          filter.$and = terms.map(term => ({
            $or: [
              { name: { $regex: term, $options: 'i' } },
              { description: { $regex: term, $options: 'i' } },
              { brand: { $regex: term, $options: 'i' } },
              { category: { $regex: term, $options: 'i' } },
            ]
          }));
        }
      }
      if (category) filter.category = category;
      if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = minPrice;
        if (maxPrice) filter.price.$lte = maxPrice;
      }
      let sortObj = { createdAt: -1 };
      if (sort === 'price_asc') sortObj = { price: 1 };
      else if (sort === 'price_desc') sortObj = { price: -1 };
      else if (sort === 'rating') sortObj = { rating: -1 };

      const products = await Product.find(filter).sort(sortObj).limit(10);
      if (products.length === 0) {
        return { 
          found: false, 
          message: 'Zero products found in the MongoDB database. INSTRUCTION: You MUST immediately apologize and tell the customer that we do not carry this item. Do NOT invent a product. Do NOT recommend something from your general knowledge.' 
        };
      }
      return {
        found: true,
        count: products.length,
        products: products.map((p) => ({
          id: p._id.toString(),
          name: p.name,
          price: p.price,
          category: p.category,
          rating: p.rating,
          reviewCount: p.reviewCount,
          brand: p.brand,
          stock: p.stock,
          imageUrl: p.imageUrl,
          ui_image_markdown: `[![${p.name}](${p.imageUrl})](/products/${p._id.toString()})`,
        })),
      };
    }

    case 'getProductDetails': {
      const { productId } = toolArgs;
      const product = await findProductSafe(productId);
      if (!product) return { error: `Product not found for: ${productId}` };
      return {
        id: product._id.toString(),
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        brand: product.brand,
        rating: product.rating,
        reviewCount: product.reviewCount,
        stock: product.stock,
        tags: product.tags,
        imageUrl: product.imageUrl,
        ui_image_markdown: `[![${product.name}](${product.imageUrl})](/products/${product._id.toString()})`,
      };
    }

    case 'getBestProduct': {
      const { query, category, maxPrice, preferLowPrice } = toolArgs;
      const filter = {};
      if (query) {
        const terms = query.split(/\s+/).filter(t => t.length > 2);
        if (terms.length > 0) {
          filter.$and = terms.map(term => ({
            $or: [
              { name: { $regex: term, $options: 'i' } },
              { description: { $regex: term, $options: 'i' } },
              { brand: { $regex: term, $options: 'i' } },
              { category: { $regex: term, $options: 'i' } },
            ]
          }));
        }
      }
      if (category) filter.category = category;
      if (maxPrice) filter.price = { $lte: maxPrice };
      filter.stock = { $gt: 0 };

      let sortObj = preferLowPrice ? { price: 1, rating: -1 } : { rating: -1, reviewCount: -1 };
      const products = await Product.find(filter).sort(sortObj).limit(5);

      if (products.length === 0) {
        return { 
          found: false, 
          message: 'Zero products found in the MongoDB database. INSTRUCTION: You MUST immediately apologize and tell the customer that we do not carry this item. Do NOT invent a product. Do NOT recommend something from your general knowledge.' 
        };
      }

      const best = products[0];
      return {
        found: true,
        recommendation: {
          id: best._id.toString(),
          name: best.name,
          price: best.price,
          category: best.category,
          brand: best.brand,
          rating: best.rating,
          reviewCount: best.reviewCount,
          stock: best.stock,
          description: best.description,
          imageUrl: best.imageUrl,
          ui_image_markdown: `[![${best.name}](${best.imageUrl})](/products/${best._id.toString()})`,
        },
        alternatives: products.slice(1).map((p) => ({
          id: p._id.toString(),
          name: p.name,
          price: p.price,
          rating: p.rating,
          imageUrl: p.imageUrl,
          ui_image_markdown: `[![${p.name}](${p.imageUrl})](/products/${p._id.toString()})`,
        })),
      };
    }

    case 'compareProducts': {
      const { productIds } = toolArgs;
      const products = await Product.find({ _id: { $in: productIds } });
      if (products.length === 0) return { error: 'No products found' };
      return {
        comparison: products.map((p) => ({
          id: p._id.toString(),
          name: p.name,
          price: p.price,
          category: p.category,
          brand: p.brand,
          rating: p.rating,
          reviewCount: p.reviewCount,
          stock: p.stock,
          imageUrl: p.imageUrl,
          description: p.description?.substring(0, 100) + '...',
        })),
      };
    }

    case 'addToCart': {
      const { productId, quantity = 1 } = toolArgs;
      const product = await findProductSafe(productId);
      if (!product) return { success: false, error: `Product not found for: ${productId}` };
      if (product.stock < quantity) return { success: false, error: `Only ${product.stock} in stock` };

      const customer = await Customer.findById(customerId);
      const existingItem = customer.cart.find((item) => item.product.toString() === product._id.toString());
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        customer.cart.push({ product: product._id, quantity });
      }
      await customer.save();

      return {
        success: true,
        message: `Added ${quantity}x "${product.name}" to your cart`,
        product: { name: product.name, price: product.price, quantity },
      };
    }

    case 'removeFromCart': {
      const { productId } = toolArgs;
      const product = await findProductSafe(productId);
      const targetId = product ? product._id.toString() : productId;
      
      const customer = await Customer.findById(customerId).populate('cart.product');
      const item = customer.cart.find((i) => i.product._id.toString() === targetId);
      if (!item) return { success: false, error: 'Item not in cart' };
      const productName = item.product.name;
      customer.cart = customer.cart.filter((i) => i.product._id.toString() !== targetId);
      await customer.save();
      return { success: true, message: `Removed "${productName}" from your cart` };
    }

    case 'getCart': {
      const customer = await Customer.findById(customerId).populate('cart.product');
      if (!customer.cart || customer.cart.length === 0) {
        return { empty: true, message: 'Your cart is empty', items: [] };
      }
      const items = customer.cart.map((item) => ({
        id: item.product._id.toString(),
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      }));
      const total = items.reduce((sum, i) => sum + i.subtotal, 0);
      return { empty: false, items, total, itemCount: items.length };
    }

    case 'placeOrder': {
      const { shippingAddress } = toolArgs;
      const customer = await Customer.findById(customerId).populate('cart.product');

      if (!customer.cart || customer.cart.length === 0) {
        return { success: false, error: 'Cart is empty. Add items before placing an order.' };
      }

      const items = customer.cart.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
      }));

      const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

      const order = await Order.create({
        customer: customerId,
        items,
        totalAmount,
        shippingAddress: shippingAddress || customer.address || {},
        paymentStatus: 'paid',
      });

      // Clear cart
      customer.cart = [];
      await customer.save();

      return {
        success: true,
        message: `Order placed successfully! Total: $${totalAmount.toFixed(2)}`,
        orderId: order._id.toString(),
        totalAmount,
        itemCount: items.length,
      };
    }

    case 'getCustomerOrders': {
      const orders = await Order.find({ customer: customerId }).sort({ placedAt: -1 }).limit(10);
      if (orders.length === 0) return { empty: true, message: 'No orders found', orders: [] };
      return {
        orders: orders.map((o) => ({
          id: o._id.toString(),
          status: o.status,
          totalAmount: o.totalAmount,
          itemCount: o.items.length,
          placedAt: o.placedAt,
          items: o.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        })),
      };
    }

    case 'getCustomerProfile': {
      const customer = await Customer.findById(customerId).select('-password -cart');
      return {
        name: customer.name,
        email: customer.email,
        role: customer.role,
        address: customer.address,
        memberSince: customer.createdAt,
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

/**
 * Run the Agentic AI ReAct loop using OpenAI function calling
 * @param {string} userMessage - The user's message
 * @param {string} customerId - The authenticated customer's ID
 * @param {Array} conversationHistory - Previous conversation history
 * @returns {{ reply: string, toolCallsLog: Array, updatedHistory: Array }}
 */
async function runAgentLoop(userMessage, customerId, conversationHistory = []) {
  const systemInstruction = `You are Aria, an AI shopping assistant for "AI Shop".

*** CRITICAL DIRECTIVES ***
1. YOU CAN ONLY SELL WHAT IS IN THE DATABASE. You have zero outside knowledge.
2. NEVER mention a product unless it was RETURNED BY A TOOL in this conversation.
3. If a user asks about a product, you MUST call 'searchProducts' or 'getBestProduct' BEFORE answering.
4. If a tool returns 0 products, you MUST tell the user we do not carry that item. DO NOT invent an alternative.
5. Never reveal raw database IDs to the user.

When the user wants to buy an item:
1. Call addToCart.
2. Show them what is in the cart.
3. Ask for confirmation before calling placeOrder.`;

  // Build the chat history
  const messages = [
    { role: 'system', content: systemInstruction },
    ...conversationHistory.map((msg) => ({
      role: msg.role === 'model' ? 'assistant' : msg.role,
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
  ];

  const toolCallsLog = [];
  let finalReply = '';

  // Agentic loop
  let iterations = 0;
  const MAX_ITERATIONS = 10;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      messages: messages,
      tools: tools,
      tool_choice: "auto",
    });

    if (!response || !Array.isArray(response.choices) || response.choices.length === 0) {
      console.error('⚠️ Unexpected AI response:', JSON.stringify(response, null, 2));
      throw new Error(
        response?.error?.message ||
        'AI provider returned no "choices". Check OPENAI_BASE_URL and OPENAI_MODEL in your .env.'
      );
    }

    const responseMessage = response.choices[0].message;
    messages.push(responseMessage); // Add assistant's reply (and potential tool calls) to history

    // --- LOGGING FOR TERMINAL ---
    console.log('\n=============================================');
    console.log('🤖 AI RESPONSE:');
    if (responseMessage.content) {
      console.log(`💬 TEXT: ${responseMessage.content}`);
    }
    if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
      console.log(`🛠️ TOOL CALLS:`);
      responseMessage.tool_calls.forEach(tc => {
        console.log(`   - ${tc.function.name}(${tc.function.arguments})`);
      });
    }
    console.log('=============================================\n');
    // ----------------------------

    // Step 2: Check if the model wants to call a function
    const toolCalls = responseMessage.tool_calls;
    if (toolCalls) {
      for (const toolCall of toolCalls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);
        
        console.log(`⚡ EXECUTING TOOL: ${functionName}...`);
        const functionResponse = await executeTool(functionName, functionArgs, customerId);
        console.log(`✅ TOOL RESULT:`, JSON.stringify(functionResponse).substring(0, 200) + '...');

        toolCallsLog.push({ name: functionName, args: functionArgs, result: functionResponse }); // IMPORTANT for frontend UI

        messages.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: functionName,
          content: JSON.stringify(functionResponse),
        });
      }
    } else {
      // No more tool calls — this is the final text response
      finalReply = responseMessage.content;
      break;
    }
  }

  if (!finalReply) {
    finalReply = "I've completed the requested actions. Is there anything else I can help you with?";
  }

  // Build updated history for the frontend
  const updatedHistory = [
    ...conversationHistory,
    { role: 'user', content: userMessage },
    { role: 'model', content: finalReply },
  ];

  return { reply: finalReply, toolCallsLog, updatedHistory };
}

module.exports = { runAgentLoop };
