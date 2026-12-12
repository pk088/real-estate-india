const mongoose = require('mongoose');

const TYPES = ['plot', 'land', 'agri_land', 'flat', 'row_house'];
const UNITS = ['sqft', 'sqm', 'guntha', 'acre', 'hectare'];
const UNIT_TO_SQFT = { sqft: 1, sqm: 10.7639, guntha: 1089, acre: 43560, hectare: 107639 };
const LAND_ZONES = ['residential', 'commercial', 'agricultural', 'industrial', 'na'];
const FURNISHING = ['unfurnished', 'semi', 'furnished'];

const propertySchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 4000 },
    type: { type: String, enum: TYPES, required: true },
    price: { type: Number, required: true, min: 1 },
    areaValue: { type: Number, required: true, min: 0 },
    areaUnit: { type: String, enum: UNITS, default: 'sqft' },
    areaSqft: { type: Number, index: true },

    // Flats and row houses
    bedrooms: Number,
    bathrooms: Number,
    floor: String,
    furnishing: { type: String, enum: FURNISHING },

    // Plots, land and agricultural land
    surveyNumber: String,
    landZone: { type: String, enum: LAND_ZONES },

    state: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    pincode: { type: String, trim: true },
    location: {
      type: { type: String, enum: ['Point'], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },

    photos: [{ url: String, publicId: String, _id: false }],

    status: { type: String, enum: ['pending', 'approved', 'rejected', 'sold'], default: 'pending', index: true },
    rejectionReason: String,
    commissionPercent: { type: Number, default: () => Number(process.env.DEFAULT_COMMISSION_PERCENT || 2), min: 0, max: 50 },
  },
  { timestamps: true }
);

propertySchema.index({ location: '2dsphere' });
propertySchema.index({ status: 1, state: 1, city: 1, type: 1, price: 1 });

propertySchema.pre('validate', function () {
  if (this.areaValue && this.areaUnit) {
    this.areaSqft = Math.round(this.areaValue * UNIT_TO_SQFT[this.areaUnit]);
  }
});

module.exports = mongoose.model('Property', propertySchema);
module.exports.TYPES = TYPES;
module.exports.UNITS = UNITS;
module.exports.LAND_ZONES = LAND_ZONES;
module.exports.FURNISHING = FURNISHING;
