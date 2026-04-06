# MMITS Trip Planner Prototype Setup

This workspace now contains:

- `mobile/` - React Native app using Expo (JavaScript)
- `backend/` - Node.js + Express API with MongoDB support

## 1. Backend Setup

Open a terminal in `backend/`:

```powershell
cd backend
copy .env.example .env
```

Edit `.env`:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/mmits_trip_planner
```

Start backend:

```powershell
npm install
npm start
```

Health check endpoint:

- `GET http://localhost:4000/api/health`

If `MONGODB_URI` is missing or MongoDB is unavailable, backend still runs in in-memory mode for demo.

## 2. Mobile Setup (Expo)

Open another terminal in `mobile/`:

```powershell
cd mobile
npm install
npx expo start
```

Then open in Expo Go.

For Android emulator, default `http://10.0.2.2:4000` works.

If you test on a physical device, update `API_BASE_URL` in `mobile/App.js` to your computer LAN IP and port 4000.

Alternative (recommended): create `mobile/.env` and set `EXPO_PUBLIC_API_BASE_URL=http://<YOUR_LAN_IP>:4000`.

## 3. Current Prototype Features

- Trip planning input (origin, destination, departure time, priority)
- Route recommendation and alternatives
- Advisories per route (congestion and risk notes)
- Save selected trip
- View saved trips

## 4. API Endpoints

- `POST /api/plan-trip`
- `GET /api/saved-trips`
- `POST /api/saved-trips`
- `GET /api/health`

## 5. Build APK (when ready)

From `mobile/`:

```powershell
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

This creates a downloadable Android build artifact.

## 6. Suggested Next Step

Connect real challenge datasets (`.shp` and tabular data) to replace the current sample route logic in backend.
