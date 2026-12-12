const mongoose = require('mongoose');

const STATUSES = ['new', 'contacted', 'visit_scheduled', 'closed_won', 'closed_lost'];

const enquirySchema = new mongoose.Schema(
  {
    // Either a local listing...
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    // ...or a listing from an external provider.
    external: { provider: String, id: String, title: String, url: String },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, trim: true, maxlength: 1000 },
    phone: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: 'new', index: true },
    adminNotes: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
module.exports.STATUSES = STATUSES;
