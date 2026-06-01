const { Task } = require('../models/task.model');
const { ApiError } = require('../utils/apiError');
const { asyncHandler } = require('../utils/asyncHandler');

function buildTaskFilter(user, query = {}) {
  const filter = {};

  if (user.role !== 'admin') {
    filter.owner = user.id;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  return filter;
}

async function findAccessibleTask(taskId, user) {
  const filter = { _id: taskId };

  if (user.role !== 'admin') {
    filter.owner = user.id;
  }

  const task = await Task.findOne(filter);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return task;
}

const listTasks = asyncHandler(async (req, res) => {
  const page = req.validated.query?.page || 1;
  const limit = req.validated.query?.limit || 10;
  const skip = (page - 1) * limit;
  const filter = buildTaskFilter(req.user, req.validated.query);

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('owner', 'name email role'),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: tasks,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.validated.body,
    owner: req.user.id,
  });

  res.status(201).json({ success: true, message: 'Task created', data: task });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await findAccessibleTask(req.validated.params.id, req.user);
  res.json({ success: true, data: task });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await findAccessibleTask(req.validated.params.id, req.user);
  Object.assign(task, req.validated.body);
  await task.save();

  res.json({ success: true, message: 'Task updated', data: task });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await findAccessibleTask(req.validated.params.id, req.user);
  await task.deleteOne();

  res.json({ success: true, message: 'Task deleted' });
});

module.exports = { listTasks, createTask, getTask, updateTask, deleteTask };

