
# 🛒 AI Shopping Agent (Aria)

🟢 **Live Demo:** [https://ai-shopping-agent-s4pi.vercel.app/](https://ai-shopping-agent-s4pi.vercel.app/)

A cutting-edge, full-stack e-commerce platform featuring an integrated **Agentic AI Shopping Assistant**. The assistant, Aria, acts as a personalized shopping concierge that interacts with a live MongoDB database to help users find products, compare items, and manage their shopping carts directly through natural conversation.

## ✨ Features

- **🧠 Agentic RAG Pipeline:** Powered by Llama 3.1 (via NVIDIA NIM), Aria uses function calling (ReAct) to intelligently query the product database in real-time. No hallucinations—Aria is strictly locked to your actual inventory.
- **⚡ Dynamic UI Injection:** Instead of relying on raw markdown, the React frontend intercepts AI tool calls to render beautiful, native, horizontally-scrolling product cards right inside the chat bubble.
- **🛍️ Complete E-commerce Flow:** Features user authentication (JWT), a live shopping cart, order history, and product browsing.
- **🛡️ Fault Tolerant:** Includes advanced prompt engineering and fuzzy keyword searching to prevent the LLM from hallucinating products or failing on complex queries.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB
- **AI Model:** Llama 3.1 8B Instruct (via NVIDIA NIM / OpenAI SDK format)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (or local MongoDB)
- NVIDIA NIM API Key (or OpenAI API Key)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd "YOUR_REPO_NAME"
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory and add your keys:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/shopping_db
JWT_SECRET=your_super_secret_jwt_key
OPENAI_BASE_URL=https://integrate.api.nvidia.com/v1
OPENAI_MODEL=meta/llama-3.1-8b-instruct
OPENAI_API_KEY=your_nvidia_nim_api_key
```

Run the backend server:
```bash
npm run dev
```

*(Optional) Seed the database with sample products:*
```bash
node seed.js
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```

Run the frontend development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is open-source and available under the MIT License.
