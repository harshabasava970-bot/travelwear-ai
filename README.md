# ✈️ TravelWear AI – Smart Weather Based Outfit Planner

An AI-powered full-stack web application that helps travelers choose the right clothing based on real-time weather conditions at their destination.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🌤 **Real-Time Weather** | Current weather + 5-day forecast for any city (OpenWeatherMap) |
| 👗 **Smart Outfit Planner** | AI clothing recommendations based on temperature, humidity, UV, rain |
| 🎒 **Packing Assistant** | Auto-generated packing checklists + PDF download |
| 💬 **AI Chatbot** | GPT-powered travel fashion assistant with rule-based fallback |
| 👗 **Virtual Try-On** | 3D avatar with outfit visualization (Three.js) |
| ⚠️ **Safety Alerts** | Storm, heat wave, snowfall, and wind warnings |
| 💰 **Budget Filtering** | Budget / Mid-range / Luxury outfit suggestions |
| 🔐 **Authentication** | JWT-based login/register with saved outfits & travel history |
| 🌙 **Dark/Light Mode** | Persistent theme toggle |
| 📱 **Mobile Responsive** | Fully responsive Tailwind CSS design |

---

## 🛠 Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS v4
- Three.js + @react-three/fiber + @react-three/drei (3D avatar)
- React Router v6
- Axios
- Framer Motion
- Lucide React icons
- React Hot Toast

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer + Sharp (image upload & processing)
- PDFKit (packing list PDF generation)
- OpenAI SDK (chatbot)
- Helmet + express-rate-limit (security)

**APIs**
- [OpenWeatherMap](https://openweathermap.org/api) – weather data
- [OpenAI GPT-3.5](https://platform.openai.com) – chatbot (optional)

---

## 📁 Project Structure

```
travelwear-ai/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                # JWT authentication middleware
│   │   └── upload.js              # Multer file upload middleware
│   ├── models/
│   │   ├── User.js                # User schema (auth, history, outfits)
│   │   └── ClothingRecommendation.js  # Recommendation schema
│   ├── routes/
│   │   ├── auth.js                # POST /register, /login, GET /me
│   │   ├── weather.js             # GET /current, /forecast, /alerts
│   │   ├── clothing.js            # POST /recommend, GET /history
│   │   ├── chatbot.js             # POST /message, GET /suggestions
│   │   ├── packing.js             # POST /generate, /download-pdf
│   │   ├── upload.js              # POST /photo, DELETE /photo/:filename
│   │   └── user.js                # Profile, travel history, saved outfits
│   ├── uploads/                   # Uploaded user images (auto-created)
│   ├── server.js                  # Express app entry point
│   ├── .env                       # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── Navbar.jsx
│   │   │       └── Footer.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Global auth state
│   │   │   └── ThemeContext.jsx   # Dark/light mode
│   │   ├── pages/
│   │   │   ├── HomePage.jsx       # Landing page
│   │   │   ├── WeatherPage.jsx    # Weather search + forecast
│   │   │   ├── OutfitPage.jsx     # Outfit recommendations
│   │   │   ├── PackingPage.jsx    # Packing checklist
│   │   │   ├── ChatbotPage.jsx    # AI chat interface
│   │   │   ├── TryOnPage.jsx      # 3D virtual try-on
│   │   │   ├── DashboardPage.jsx  # User dashboard
│   │   │   ├── ProfilePage.jsx    # Profile settings
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/
│   │   │   ├── api.js             # Axios instance with auth interceptor
│   │   │   └── weatherService.js  # Weather API helpers
│   │   ├── App.jsx                # Routes + providers
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── package.json                   # Root scripts (concurrently)
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- OpenWeatherMap API key (free)
- OpenAI API key (optional – chatbot works without it)

### 1. Clone & Install

```bash
# Install all dependencies (root + backend + frontend)
npm run install:all
```

Or install manually:
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/travelwear_ai
JWT_SECRET=your_strong_secret_here
OPENWEATHER_API_KEY=your_key_from_openweathermap.org
OPENAI_API_KEY=your_openai_key_here   # optional
FRONTEND_URL=http://localhost:5173
```

**Get your OpenWeatherMap API key:**
1. Go to [openweathermap.org](https://openweathermap.org/api)
2. Sign up for free
3. Go to API Keys section
4. Copy your key into `.env`

### 3. Start Development Servers

```bash
# From root – starts both backend (port 5000) and frontend (port 5173)
npm run dev
```

Or start separately:
```bash
# Backend
cd backend && npm run dev

# Frontend (new terminal)
cd frontend && npm run dev
```

### 4. Open the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Weather
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/weather/current?city=Goa` | Current weather |
| GET | `/api/weather/forecast?city=Goa` | 5-day forecast |
| GET | `/api/weather/alerts?city=Goa` | Safety alerts |

### Clothing
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/clothing/recommend` | Get outfit recommendations |
| GET | `/api/clothing/history` | Recommendation history |

### Chatbot
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chatbot/message` | Send message to AI |
| GET | `/api/chatbot/suggestions` | Get suggested questions |

### Packing
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/packing/generate` | Generate packing list |
| POST | `/api/packing/download-pdf` | Download as PDF |

### Upload
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload/photo` | Upload user photo |
| DELETE | `/api/upload/photo/:filename` | Delete photo |

### User
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/profile` | Get profile |
| PUT | `/api/user/profile` | Update profile |
| POST | `/api/user/save-outfit` | Save outfit |
| GET | `/api/user/saved-outfits` | Get saved outfits |
| POST | `/api/user/travel-history` | Add travel history |
| GET | `/api/user/travel-history` | Get travel history |

---

## 🚀 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables in your hosting dashboard
2. Set `NODE_ENV=production`
3. Deploy the `backend/` folder

### Frontend (Vercel / Netlify)
1. Build: `cd frontend && npm run build`
2. Deploy the `frontend/dist/` folder
3. Set `VITE_API_URL` if backend is on a different domain

### MongoDB Atlas
1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get connection string
3. Update `MONGODB_URI` in environment variables

---

## 🔒 Security Features

- JWT authentication with 7-day expiry
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100 req/15min per IP)
- Helmet.js security headers
- File upload validation (type + size)
- Path traversal prevention
- CORS configuration

---

## 📱 Mobile Support

The app is fully responsive with:
- Mobile-first Tailwind CSS design
- Collapsible navigation menu
- Touch-friendly UI components
- Optimized image loading

---

## 🎨 Customization

**Add new destinations to travel type detection** – edit `inferTravelType()` in `backend/routes/weather.js`

**Add new outfit rules** – edit `getClothingRecommendation()` in `backend/routes/clothing.js`

**Add new chatbot responses** – edit `getRuleBasedResponse()` in `backend/routes/chatbot.js`

**Change color theme** – edit CSS variables in `frontend/src/index.css`
