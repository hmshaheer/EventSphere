const mongoose = require('mongoose');

const boothSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', default: null }, // which expo this booth belongs to
  boothNumber: { type: String, required: true, unique: true },
  size: { type: String, required: true },
  price: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['available', 'pending', 'assigned'], 
    default: 'available' 
  },
  applicants: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' // Jin companies ne apply kiya hai
  }],
  assignedTo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    default: null // Jis company ko final assign ho gaya
  }
}, { timestamps: true });

module.exports = mongoose.model('Booth', boothSchema);