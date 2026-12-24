const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const Workspace = require('../models/Workspace');

router.use(auth);

const findWorkspace = (id, userId) =>
  mongoose.isValidObjectId(id) ? Workspace.findOne({ _id: id, members: userId }) : null;

const fields = ['title', 'description', 'assignee', 'dueDate', 'priority', 'status'];
const pick = (body = {}) =>
  Object.fromEntries(fields.filter(f => body[f] !== undefined).map(f => [f, body[f]]));

const isMember = (workspace, id) => !id || workspace.members.some(m => m.equals(id));

router.post('/', async (req, res) => {
  const workspace = await findWorkspace(req.body?.workspace, req.userId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
  const data = pick(req.body);
  if (!isMember(workspace, data.assignee))
    return res.status(400).json({ message: 'Assignee must be a workspace member' });
  res.status(201).json(await Task.create({ ...data, workspace: workspace._id, createdBy: req.userId }));
});

router.get('/', async (req, res) => {
  const workspace = await findWorkspace(req.query.workspace, req.userId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
  res.json(await Task.find({ workspace: workspace._id }).populate('assignee', 'name email'));
});

// update and delete share the same permission check
router.param('id', async (req, res, next, id) => {
  const task = mongoose.isValidObjectId(id) ? await Task.findById(id) : null;
  const workspace = task && await findWorkspace(task.workspace, req.userId);
  if (!workspace) return res.status(404).json({ message: 'Task not found' });
  req.task = task;
  req.workspace = workspace;
  next();
});

router.patch('/:id', async (req, res) => {
  const data = pick(req.body);
  if (!isMember(req.workspace, data.assignee))
    return res.status(400).json({ message: 'Assignee must be a workspace member' });
  req.task.set(data);
  res.json(await req.task.save());
});

router.get('/:id', async (req, res) => {
  res.json(await req.task.populate('assignee createdBy', 'name email'));
});

router.delete('/:id', async (req, res) => {
  const allowed = req.workspace.owner.equals(req.userId) || req.task.createdBy?.equals(req.userId);
  if (!allowed)
    return res.status(403).json({ message: 'Only the creator or workspace owner can delete this task' });
  await req.task.deleteOne();
  res.json({ message: 'Task deleted' });
});

module.exports = router;