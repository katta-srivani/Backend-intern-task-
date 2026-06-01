const bcrypt = require('bcryptjs');
const { env } = require('../config/env');
const { User } = require('../models/user.model');
const { ApiError } = require('../utils/apiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'user', adminKey } = req.validated.body;

  if (role === 'admin' && adminKey !== env.adminRegistrationKey) {
    throw new ApiError(403, 'Invalid admin registration key');
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role });
  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token,
    user: publicUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'User account is inactive');
  }

  res.json({
    success: true,
    message: 'Login successful',
    token: signToken(user),
    user: publicUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

module.exports = { register, login, me };

