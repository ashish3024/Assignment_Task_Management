const Task = require('../models/task.model');
const { asyncHandler } = require('../middleware/error.middleware');
const { encrypt, decrypt } = require('../utils/encryption');

// @desc    Get all tasks for current user (with pagination, filter, search)
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, search, sortBy = 'createdAt', order = 'desc' } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  // Build query - ALWAYS filter by user (authorization)
  const query = { user: req.user._id };

  if (status) {
    query.status = status;
  }

  if (search) {
    // Case-insensitive title search
    query.title = { $regex: search.trim(), $options: 'i' };
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const sortOptions = { [sortBy]: sortOrder };

  const [tasks, totalCount] = await Promise.all([
    Task.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean(),
    Task.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalCount / limitNum);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        limit: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    },
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  res.status(200).json({ success: true, data: task });
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status } = req.body;

  const task = await Task.create({
    title,
    description,
    status: status || 'todo',
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status } = req.body;

  // Find task belonging to current user only
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  // Update only provided fields
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;

  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  res.status(200).json({ success: true, message: 'Task deleted successfully.' });
});

// @desc    Get task statistics
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = asyncHandler(async (req, res) => {
  const stats = await Task.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const result = { todo: 0, 'in-progress': 0, completed: 0, total: 0 };
  stats.forEach((s) => {
    result[s._id] = s.count;
    result.total += s.count;
  });

  res.status(200).json({ success: true, data: result });
});

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats };
