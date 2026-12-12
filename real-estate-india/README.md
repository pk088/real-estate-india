# Bhoomi — property marketplace for India (MERN)

Buyers search plots, land, agricultural land, flats and row houses by state, city and locality, on a list or a map.
Sellers upload photos, price and location. **Buyers never contact sellers directly**: every enquiry goes to the admin,
who calls both sides and earns a commission (a percentage of the sale price, paid by the seller) when the deal closes.

## What is in the box

| Area | Details |
| --- | --- |
| Roles | Buyer, Seller, Admin (JWT login). Admin accounts are created by the seed script only. |
| Property types | Plot, land, agricultural land (area units: sq ft, sq m, guntha, acre, hectare; survey number; land zone), flat and row house (BHK, bathrooms, floor, furnishing) |
| Search | State, city, locality, free text, type, price range (in lakh), area range (sq ft), bedrooms, sort, "near a place within N km", list and map views, pagination |
| Maps | OpenStreetMap tiles with Leaflet; Nominatim place search; sellers pin the exact spot |
| Photos | Up to 8 per listing, uploaded to Cloudinary (falls back to `server/uploads` when Cloudinary is not configured) |
| Review | New and edited listings are `pending` until the admin approves them and sets a commission % |
| Enquiries | Buyer sends an enquiry with a mobile number. Seller phone and email are never returned by public endpoints. Admin sees both sides, adds notes and moves the enquiry through new, contacted, visit scheduled and closed |
| Commission | Admin records a deal (final sale price and commission %). The property becomes `sold`, other open enquiries on it close, and commission is tracked as pending or received. Payment is collected offline. |
| Favourites | Buyers save properties and see them on the Saved page |
| External listings | Pluggable provider (`server/services/providers`). A `mock` provider with sample data is on by default, and a `rapidapi` template is included |

## Run it locally

You need Node 18 or newer and MongoDB (local, or a free Atlas cluster).

```bash
# 1. API
cd server
cp .env.example .env        # then edit: MONGO_URI, JWT_SECRET, optional Cloudinary keys
npm install
npm run seed                # creates the admin, a demo seller, a demo buyer and 8 sample listings
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

Seeded accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Admin@12345` (change in `.env` before seeding) |
| Seller | `seller@example.com` | `Seller@123` |
| Buyer | `buyer@example.com` | `Buyer@123` |

Try the full flow: log in as the buyer, open a property and send an enquiry. Log in as the admin, open Enquiries,
choose Close deal, and watch the property move to sold and the commission appear under Deals and commission.
Then register a new seller, list a property, and approve it from the admin Listings tab.

## Configuration (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `MONGO_URI`, `JWT_SECRET` | Required |
| `CLOUDINARY_*` | Photo storage. Leave empty to save photos in `server/uploads` while developing. |
| `DEFAULT_COMMISSION_PERCENT` | Starting commission for new listings. The admin can change it per listing at approval, and again when closing a deal. |
| `EXTERNAL_PROVIDER` | `none`, `mock` or `rapidapi` |
| `CLIENT_URL` | Allowed CORS origin(s), comma separated |

## Connecting a real external listings API

India has no free official property listings API, and most commercial ones are paid or partner-only.
Pick a provider, then open `server/services/providers/rapidapi.js` and adapt two functions:

1. `buildUrl()` maps our filters (city, state, locality, price) to the provider's query parameters.
2. `normalize()` maps one provider record to our listing shape (title, type, price, area, location, photos).

Then set `RAPIDAPI_KEY`, `RAPIDAPI_HOST`, `RAPIDAPI_SEARCH_URL` and `EXTERNAL_PROVIDER=rapidapi`.
Partner results appear in their own section under local results. A partner listing keeps the same enquiry flow, so the admin
handles it too. Check the provider's terms before showing their data or photos.

## Project layout

```
server/
  server.js, seed.js
  models/       User, Property, Enquiry, Deal
  routes/       auth, properties (public), seller, favourites, enquiries, admin
  services/     imageStorage (Cloudinary / local), externalProvider + providers/
  middleware/   auth (JWT, roles), upload (multer), error
  utils/        propertyQuery (search filters), propertyInput (listing validation)
client/src/
  pages/        Home, Search, PropertyDetail, Login, Register, Favourites, MyEnquiries,
                SellerDashboard, PropertyForm, AdminDashboard, admin/*
  components/   Navbar, PropertyCard, MapView, LocationPicker, FavouriteButton, ...
```

## Before you go live

- Set a long random `JWT_SECRET`, change the seeded passwords, and serve both apps over HTTPS.
- Nominatim (place search) is free but limited to light use. For heavy traffic, use a paid geocoder or host your own.
- Listing photos use public URLs. That is normal for property sites, but do not accept ID documents through this form.
- Collecting commission online (for example Razorpay) is not built. Deals and commission are tracked, and payment is handled offline.
- Add legal pages (terms, privacy policy, commission terms for sellers) and think about listing verification (ownership documents) before real launch.
- No automated tests are included yet.
