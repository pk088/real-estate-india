const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    enquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry' },
    salePrice: { type: Number, required: true, min: 1 },
    commissionPercent: { type: Number, required: true, min: 0, max: 50 },
    commissionAmount: { type: Number, required: true },
    // Commission is paid by the seller and collected offline; the admin marks it received.
    commissionStatus: { type: String, enum: ['pending', 'received'], default: 'pending' },
    receivedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deal', dealSchema);
