const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 8)
    return res.status(400).json({ message: 'Name, email and an 8+ character password are required' });

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim()))
    return res.status(400).json({ message: 'Enter a valid email address' });
  
  if (await User.findOne({ email: String(email).toLowerCase().trim() }))
    return res.status(409).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ message: 'Invalid email or password' });

  res.json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
});


router.get('/me', require('../middleware/auth'), async (req, res) => {
  const user = await User.findById(req.userId).select('name email');
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ id: user._id, name: user.name, email: user.email });
});

module.exports = router;