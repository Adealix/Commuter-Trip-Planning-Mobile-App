const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { buildAuthRoutes } = require('./routes/authRoutes');

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI || '';

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`
    );
  });

  next();
});

const inMemoryTrips = [];
const inMemoryUsers = [];
let dbAvailable = false;

const tripSchema = new mongoose.Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    departureTime: { type: String, default: 'Now' },
    priority: { type: String, enum: ['fastest', 'balanced', 'safer'], default: 'balanced' },
    selectedRoute: {
      name: String,
      etaMinutes: Number,
      congestion: String,
      advisories: [String],
    },
  },
  { timestamps: true }
);

const Trip = mongoose.model('Trip', tripSchema);

function seededNumber(value) {
  let sum = 0;
  for (let i = 0; i < value.length; i += 1) {
    sum += value.charCodeAt(i);
  }
  return sum;
}

function buildRoutes({ from, to, priority }) {
  const seed = seededNumber(`${from}-${to}`);
  const baseEta = 35 + (seed % 35);
  const peakFactor = (seed % 3) * 5;

  const options = [
    {
      id: 'route_a',
      name: 'Route A (Main Corridor)',
      etaMinutes: baseEta + peakFactor,
      congestion: 'High',
      advisories: ['Possible bottleneck near major intersection', 'Watch for coding-restricted zones'],
      tradeoff: 'Fastest distance, highest congestion risk',
    },
    {
      id: 'route_b',
      name: 'Route B (Balanced Inner Roads)',
      etaMinutes: baseEta + 8,
      congestion: 'Medium',
      advisories: ['Moderate traffic flow', 'Occasional roadworks on secondary segments'],
      tradeoff: 'Balanced travel time and reliability',
    },
    {
      id: 'route_c',
      name: 'Route C (Safer Alternate)',
      etaMinutes: baseEta + 15,
      congestion: 'Low',
      advisories: ['Lower crash hotspot exposure', 'Longer but more predictable corridor'],
      tradeoff: 'Longest route, lower disruption risk',
    },
  ];

  let recommended = options[1];
  if (priority === 'fastest') {
    recommended = options[0];
  }
  if (priority === 'safer') {
    recommended = options[2];
  }

  return {
    summary: {
      from,
      to,
      priority,
      recommendationText:
        priority === 'fastest'
          ? 'Leave now and take the fastest corridor, but expect heavier traffic.'
          : priority === 'safer'
            ? 'Take the safer corridor to reduce risk and avoid high-incident roads.'
            : 'Choose the balanced route for better reliability during uncertain traffic.',
    },
    recommended,
    alternatives: options.filter((item) => item.id !== recommended.id),
  };
}

async function connectMongo() {
  if (!mongoUri) {
    console.warn('MONGODB_URI is not set. Running with in-memory storage only.');
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    dbAvailable = true;
    console.log('Connected to MongoDB.');
  } catch (error) {
    dbAvailable = false;
    console.error('MongoDB connection failed, using in-memory storage:', error.message);
  }
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbAvailable,
    mode: dbAvailable ? 'mongodb' : 'in-memory',
  });
});

app.use(
  '/api/auth',
  buildAuthRoutes({
    getDbAvailable: () => dbAvailable,
    inMemoryUsers,
  })
);

app.post('/api/plan-trip', (req, res) => {
  const { from, to, priority = 'balanced' } = req.body;

  if (!from || !to) {
    return res.status(400).json({ message: 'from and to are required.' });
  }

  const payload = buildRoutes({ from, to, priority });
  return res.json(payload);
});

app.get('/api/saved-trips', async (req, res) => {
  try {
    if (dbAvailable) {
      const trips = await Trip.find().sort({ createdAt: -1 }).limit(20).lean();
      return res.json(trips);
    }

    return res.json([...inMemoryTrips].reverse().slice(0, 20));
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch saved trips.' });
  }
});

app.post('/api/saved-trips', async (req, res) => {
  const { from, to, departureTime = 'Now', priority = 'balanced', selectedRoute } = req.body;

  if (!from || !to || !selectedRoute) {
    return res.status(400).json({ message: 'from, to, and selectedRoute are required.' });
  }

  try {
    if (dbAvailable) {
      const created = await Trip.create({ from, to, departureTime, priority, selectedRoute });
      return res.status(201).json(created);
    }

    const item = {
      id: `${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      from,
      to,
      departureTime,
      priority,
      selectedRoute,
      createdAt: new Date().toISOString(),
    };

    inMemoryTrips.push(item);
    return res.status(201).json(item);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save trip.' });
  }
});

connectMongo().finally(() => {
  const server = app.listen(port, () => {
    console.log(`[STARTUP] Backend listening on port ${port}`);
    console.log(`[STARTUP] Health endpoint: http://localhost:${port}/api/health`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[STARTUP] Port ${port} is already in use. Update backend/.env PORT or stop the running process.`);
      return;
    }

    console.error('[STARTUP] Server failed to start:', error.message);
  });
});