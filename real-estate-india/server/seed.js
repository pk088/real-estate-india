// Creates an admin, a demo seller, a demo buyer and a few approved listings.
// Safe to run more than once: existing users are kept, listings are added only if none exist.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Property = require('./models/Property');

const photo = (seed) => ({ url: `https://picsum.photos/seed/${seed}/1000/700`, publicId: `seed:${seed}` });

const SAMPLES = [
  { title: '2 BHK apartment in Baner, close to Balewadi High Street', type: 'flat', price: 8900000, areaValue: 920, bedrooms: 2, bathrooms: 2, floor: '6 of 14', furnishing: 'semi', state: 'Maharashtra', city: 'Pune', area: 'Baner', pincode: '411045', lng: 73.7868, lat: 18.559 },
  { title: 'NA residential plot in Hinjewadi Phase 3', type: 'plot', price: 4200000, areaValue: 2000, surveyNumber: '84/2', landZone: 'residential', state: 'Maharashtra', city: 'Pune', area: 'Hinjewadi', pincode: '411057', lng: 73.7389, lat: 18.5913 },
  { title: 'Farm land with well and road access near Mulshi', type: 'agri_land', price: 6500000, areaValue: 3, areaUnit: 'acre', surveyNumber: '211/A', landZone: 'agricultural', state: 'Maharashtra', city: 'Pune', area: 'Mulshi', pincode: '412108', lng: 73.5167, lat: 18.5167 },
  { title: '3 BHK row house in a gated society, Nashik Road', type: 'row_house', price: 12500000, areaValue: 1650, bedrooms: 3, bathrooms: 3, floor: 'G+1', furnishing: 'unfurnished', state: 'Maharashtra', city: 'Nashik', area: 'Nashik Road', pincode: '422101', lng: 73.8, lat: 19.95 },
  { title: '2 BHK flat in Dharampeth, Nagpur', type: 'flat', price: 6400000, areaValue: 1010, bedrooms: 2, bathrooms: 2, floor: '3 of 7', furnishing: 'furnished', state: 'Maharashtra', city: 'Nagpur', area: 'Dharampeth', pincode: '440010', lng: 79.0882, lat: 21.1458 },
  { title: 'Commercial-zone land on Tonk Road', type: 'land', price: 18500000, areaValue: 4500, surveyNumber: '12/7', landZone: 'commercial', state: 'Rajasthan', city: 'Jaipur', area: 'Tonk Road', pincode: '302018', lng: 75.7873, lat: 26.8524 },
  { title: '3 BHK flat in Indiranagar with parking', type: 'flat', price: 21500000, areaValue: 1450, bedrooms: 3, bathrooms: 3, floor: '4 of 9', furnishing: 'semi', state: 'Karnataka', city: 'Bengaluru', area: 'Indiranagar', pincode: '560038', lng: 77.6408, lat: 12.9784 },
  { title: 'Agricultural land with mango trees, Devgad', type: 'agri_land', price: 9800000, areaValue: 5, areaUnit: 'acre', surveyNumber: '45/1', landZone: 'agricultural', state: 'Maharashtra', city: 'Sindhudurg', area: 'Devgad', pincode: '416613', lng: 73.3868, lat: 16.3777 },
];

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = await User.create(data);
    console.log(`Created ${data.role}: ${data.email}`);
  }
  return user;
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await upsertUser({
    name: process.env.ADMIN_NAME || 'Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    phone: '9000000000',
    role: 'admin',
  });
  const seller = await upsertUser({ name: 'Demo Seller', email: 'seller@example.com', password: 'Seller@123', phone: '9111111111', role: 'seller' });
  await upsertUser({ name: 'Demo Buyer', email: 'buyer@example.com', password: 'Buyer@123', phone: '9222222222', role: 'buyer' });

  if ((await Property.countDocuments()) === 0) {
    await Property.insertMany(
      SAMPLES.map((s, i) => ({
        title: s.title,
        description: 'Demo listing created by the seed script.',
        type: s.type,
        price: s.price,
        areaValue: s.areaValue,
        areaUnit: s.areaUnit || 'sqft',
        areaSqft: Math.round(s.areaValue * ({ sqft: 1, acre: 43560 }[s.areaUnit || 'sqft'])),
        bedrooms: s.bedrooms,
        bathrooms: s.bathrooms,
        floor: s.floor,
        furnishing: s.furnishing,
        surveyNumber: s.surveyNumber,
        landZone: s.landZone,
        state: s.state,
        city: s.city,
        area: s.area,
        pincode: s.pincode,
        location: { type: 'Point', coordinates: [s.lng, s.lat] },
        photos: [photo(`re${i}a`), photo(`re${i}b`)],
        seller: seller._id,
        status: 'approved',
      }))
    );
    console.log(`Added ${SAMPLES.length} sample listings`);
  }

  console.log('Seed finished');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
