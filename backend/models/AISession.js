const mongoose = require('mongoose');

const aiSessionSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    conversationHistory: [
      {
        role: { type: String, enum: ['user', 'model', 'tool'] },
        content: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('AISession', aiSessionSchema);
