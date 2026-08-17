// OpenAI Function Declarations for the AI Shopping Agent
const tools = [
  {
    type: "function",
    function: {
      name: 'searchProducts',
      description: 'Search for products in the store by name, category, or price range. Returns a list of matching products with their IDs, names, prices, and ratings.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Extremely short 1-2 word keyword to search (e.g. "laptop" or "yoga"). Do NOT pass long phrases or sentences.' },
          category: {
            type: 'string',
            description: 'Filter by category: Electronics, Clothing, Books, Home & Garden, or Sports',
          },
          minPrice: { type: 'number', description: 'Minimum price filter in USD' },
          maxPrice: { type: 'number', description: 'Maximum price filter in USD' },
          sort: {
            type: 'string',
            description: 'Sort order: price_asc (cheapest first), price_desc (most expensive first), rating (highest rated first)',
          },
        },
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'getProductDetails',
      description: 'Get full details of a specific product by its ID, including description, stock, brand, and reviews.',
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string', description: 'The MongoDB product ID' },
        },
        required: ['productId'],
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'getBestProduct',
      description: 'Find the single best product matching the given criteria. Considers rating, price, and relevance to pick the top recommendation.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Extremely short 1-2 word keyword to find (e.g. "laptop" or "shoes"). Do NOT pass long phrases.' },
          category: { type: 'string', description: 'Optional category filter' },
          maxPrice: { type: 'number', description: 'Maximum budget in USD' },
          preferLowPrice: { type: 'boolean', description: 'If true, prefer cheaper options when ratings are similar' },
        },
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'compareProducts',
      description: 'Compare multiple products side by side by their IDs. Returns a structured comparison of name, price, rating, and key features.',
      parameters: {
        type: 'object',
        properties: {
          productIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of 2-5 product IDs to compare',
          },
        },
        required: ['productIds'],
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'addToCart',
      description: "Add a specific product to the customer's shopping cart.",
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string', description: 'The product ID to add to cart' },
          quantity: { type: 'number', description: 'Number of units to add (default: 1)' },
        },
        required: ['productId'],
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'removeFromCart',
      description: "Remove a specific product from the customer's shopping cart.",
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string', description: 'The product ID to remove from cart' },
        },
        required: ['productId'],
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'getCart',
      description: "View the current contents of the customer's shopping cart, including items, quantities, and total price.",
      parameters: {
        type: 'object',
        properties: {},
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'placeOrder',
      description: "Place an order with the current cart items. This will checkout and create an order. Use only when the customer explicitly confirms they want to buy.",
      parameters: {
        type: 'object',
        properties: {
          shippingAddress: {
            type: 'object',
            description: 'Optional shipping address. If not provided, uses the customer profile address.',
            properties: {
              street: { type: 'string' },
              city: { type: 'string' },
              state: { type: 'string' },
              zip: { type: 'string' },
              country: { type: 'string' },
            },
          },
        },
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'getCustomerOrders',
      description: "Get the order history for the current customer, including past orders, their items, and statuses.",
      parameters: {
        type: 'object',
        properties: {},
      },
    }
  },
  {
    type: "function",
    function: {
      name: 'getCustomerProfile',
      description: 'Get profile information for the current customer including name, email, and saved address.',
      parameters: {
        type: 'object',
        properties: {},
      },
    }
  }
];

module.exports = { tools };
