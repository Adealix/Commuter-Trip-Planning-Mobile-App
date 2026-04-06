const crypto = require('crypto');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }

  const [salt, originalHash] = storedHash.split(':');
  const currentHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(originalHash, 'hex'), Buffer.from(currentHash, 'hex'));
}

function issueSessionToken() {
  return crypto.randomBytes(24).toString('hex');
}

function logAuth(level, action, message) {
  const prefix = `[AUTH][${action}]`;
  if (level === 'error') {
    console.error(`${prefix} ${message}`);
    return;
  }

  console.log(`${prefix} ${message}`);
}

function createAuthController({ User, getDbAvailable, inMemoryUsers }) {
  async function registerUser(req, res) {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'firstName, lastName, email, and password are required.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ ok: false, message: 'Password must be at least 6 characters.' });
    }

    const safeEmail = normalizeEmail(email);
    const passwordHash = hashPassword(password);

    try {
      if (getDbAvailable()) {
        const existing = await User.findOne({ email: safeEmail }).lean();
        if (existing) {
          logAuth('info', 'register', `Rejected duplicate email: ${safeEmail}`);
          return res.status(409).json({ ok: false, message: 'Email is already registered.' });
        }

        const created = await User.create({
          firstName: String(firstName).trim(),
          lastName: String(lastName).trim(),
          email: safeEmail,
          passwordHash,
        });

        logAuth('info', 'register', `Created account in MongoDB for ${safeEmail}`);

        return res.status(201).json({
          ok: true,
          message: 'Account created successfully.',
          user: {
            id: created._id,
            firstName: created.firstName,
            lastName: created.lastName,
            email: created.email,
          },
        });
      }

      const existsInMemory = inMemoryUsers.some((item) => item.email === safeEmail);
      if (existsInMemory) {
        logAuth('info', 'register', `Rejected duplicate email (in-memory): ${safeEmail}`);
        return res.status(409).json({ ok: false, message: 'Email is already registered.' });
      }

      const createdUser = {
        id: `user_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: safeEmail,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      inMemoryUsers.push(createdUser);
      logAuth('info', 'register', `Created account in in-memory store for ${safeEmail}`);

      return res.status(201).json({
        ok: true,
        message: 'Account created successfully.',
        user: {
          id: createdUser.id,
          firstName: createdUser.firstName,
          lastName: createdUser.lastName,
          email: createdUser.email,
        },
      });
    } catch (error) {
      logAuth('error', 'register', error.message);
      return res.status(500).json({ ok: false, message: 'Failed to register account.' });
    }
  }

  async function loginUser(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ ok: false, message: 'email and password are required.' });
    }

    const safeEmail = normalizeEmail(email);

    try {
      if (getDbAvailable()) {
        const user = await User.findOne({ email: safeEmail }).select('+passwordHash');
        if (!user) {
          logAuth('info', 'login', `Failed login: account not found for ${safeEmail}`);
          return res.status(401).json({ ok: false, message: 'Invalid email or password.' });
        }

        const isMatch = verifyPassword(password, user.passwordHash);
        if (!isMatch) {
          logAuth('info', 'login', `Failed login: invalid password for ${safeEmail}`);
          return res.status(401).json({ ok: false, message: 'Invalid email or password.' });
        }

        logAuth('info', 'login', `Successful login (MongoDB) for ${safeEmail}`);

        return res.json({
          ok: true,
          message: 'Login successful.',
          token: issueSessionToken(),
          user: {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          },
        });
      }

      const user = inMemoryUsers.find((item) => item.email === safeEmail);
      if (!user) {
        logAuth('info', 'login', `Failed login (in-memory): account not found for ${safeEmail}`);
        return res.status(401).json({ ok: false, message: 'Invalid email or password.' });
      }

      const isMatch = verifyPassword(password, user.passwordHash);
      if (!isMatch) {
        logAuth('info', 'login', `Failed login (in-memory): invalid password for ${safeEmail}`);
        return res.status(401).json({ ok: false, message: 'Invalid email or password.' });
      }

      logAuth('info', 'login', `Successful login (in-memory) for ${safeEmail}`);

      return res.json({
        ok: true,
        message: 'Login successful.',
        token: issueSessionToken(),
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (error) {
      logAuth('error', 'login', error.message);
      return res.status(500).json({ ok: false, message: 'Failed to login.' });
    }
  }

  return {
    registerUser,
    loginUser,
  };
}

module.exports = {
  createAuthController,
};
