const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const Task = require('../models/Task');

router.use(auth);

// only members can reach a workspace
router.param('id', async (req, res, next, id) => {
  const workspace = mongoose.isValidObjectId(id)
    ? await Workspace.findOne({ _id: id, members: req.userId }) : null;
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
  req.workspace = workspace;
  next();
});

const ownerOnly = (req, res, next) =>
  req.workspace.owner.equals(req.userId) ? next()
    : res.status(403).json({ message: 'Only the workspace owner can do this' });

router.post('/', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Name is required' });
  const workspace = await Workspace.create({ name, owner: req.userId, members: [req.userId] });
  res.status(201).json(workspace);
});

router.get('/', async (req, res) => {
  res.json(await Workspace.find({ members: req.userId }).populate('members', 'name email'));
});

router.get('/:id', async (req, res) => {
  res.json(await req.workspace.populate('members', 'name email'));
});

router.patch('/:id', ownerOnly, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Name is required' });
  req.workspace.name = name;
  res.json(await req.workspace.save());
});

router.post('/:id/members', ownerOnly, async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').toLowerCase().trim() });
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (req.workspace.members.some((m) => m.equals(user._id)))
    return res.status(409).json({ message: 'Already a member' });
  req.workspace.members.push(user._id);
  res.json(await req.workspace.save());
});

router.delete('/:id/members/:userId', ownerOnly, async (req, res) => {
  const { userId } = req.params;
  if (req.workspace.owner.equals(userId))
    return res.status(400).json({ message: 'The owner cannot be removed' });
  if (!req.workspace.members.some((m) => m.equals(userId)))
    return res.status(404).json({ message: 'Member not found' });
  req.workspace.members.pull(userId);
  await req.workspace.save();
  await Task.updateMany({ workspace: req.workspace._id, assignee: userId }, { assignee: null });
  res.json({ message: 'Member removed' });
});

module.exports = router;