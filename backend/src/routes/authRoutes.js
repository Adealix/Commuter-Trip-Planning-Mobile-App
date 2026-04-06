const express = require('express');
const { createAuthController } = require('../controllers/authController');
const User = require('../models/User');

function buildAuthRoutes({ getDbAvailable, inMemoryUsers }) {
  const router = express.Router();
  const { registerUser, loginUser } = createAuthController({ User, getDbAvailable, inMemoryUsers });

  router.post('/register', registerUser);
  router.post('/login', loginUser);

  return router;
}

module.exports = {
  buildAuthRoutes,
};
