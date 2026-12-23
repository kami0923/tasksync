const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Workspace = require('../models/Workspace');
const User = require('../models/User');

router.use(auth);

router.post('/', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Name is required' });
  const workspace = await Workspace.create({ name, owner: req.userId, members: [req.userId] });
  res.status(201).json(workspace);
});

router.get('/', async (req, res) => {
  res.json(await Workspace.find({ members: req.userId }).populate('members', 'name email'));
});

router.post('/:id/members', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ message: 'Invalid workspace ID' });

  const workspace = await Workspace.findOne({ _id: req.params.id, owner: req.userId });
  if (!workspace) return res.status(404).json({ message: 'Workspace not found or you are not the owner' });

  const user = await User.findOne({ email: String(req.body?.email || '').toLowerCase().trim() });
  if (!user) return res.status(404).json({ message: 'User not found' });

  workspace.members.addToSet(user._id);
  await workspace.save();
  res.json(workspace);
});

module.exports = router;