const Task = require('../models/Task');

// Helper priority order for manual sorting if needed
const priorityWeight = {
  High: 3,
  Medium: 2,
  Low: 1
};

// @desc    Get user tasks with search, filter, sorting, pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 6 } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 6;
    const skip = (pageNum - 1) * limitNum;

    // Base filter: Only tasks belonging to authenticated user
    const query = { user: req.user._id };

    // Status filter
    if (status && ['Todo', 'In Progress', 'Done'].includes(status)) {
      query.status = status;
    }

    // Priority filter
    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      query.priority = priority;
    }

    // Search filter (by title)
    if (search && search.trim() !== '') {
      query.title = { $regex: search.trim(), $options: 'i' };
    }

    let sortOptions = {};

    if (sortBy === 'dueDate') {
      sortOptions.dueDate = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'priority') {
      // We will sort in MongoDB by priority, but since string values are 'High', 'Medium', 'Low',
      // we can sort with custom aggregation or sort field.
      // High comes first in desc order.
      sortOptions.priority = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    // If sorting by priority, use aggregation pipeline or fetch & sort for perfect priority ranking
    if (sortBy === 'priority') {
      // Run aggregate pipeline with priority rank
      const pipeline = [
        { $match: query },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 }
                ],
                default: 0
              }
            }
          }
        },
        { $sort: { priorityRank: sortOrder === 'asc' ? 1 : -1, createdAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: 'total' }],
            tasks: [{ $skip: skip }, { $limit: limitNum }]
          }
        }
      ];

      const result = await Task.aggregate(pipeline);
      const total = result[0]?.metadata[0]?.total || 0;
      const tasks = result[0]?.tasks || [];

      return res.json({
        success: true,
        count: tasks.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
        tasks
      });
    }

    // Standard query for non-priority sort
    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: tasks.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const task = await Task.create({
      user: req.user._id,
      title,
      description: description || '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate: dueDate ? new Date(dueDate) : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;

    const updatedTask = await task.save();

    res.json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark task as completed (or update status / revert Done)
// @route   PATCH /api/tasks/:id/complete
// @access  Private
const markTaskCompleted = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (req.body && req.body.status && ['Todo', 'In Progress', 'Done'].includes(req.body.status)) {
      task.status = req.body.status;
    } else {
      // Allow Done -> In Progress reversion
      task.status = task.status === 'Done' ? 'In Progress' : 'Done';
    }

    const updatedTask = await task.save();

    res.json({
      success: true,
      message: `Task status changed to ${updatedTask.status}`,
      task: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user task analytics (total, completed, pending, completion percentage)
// @route   GET /api/tasks/analytics
// @access  Private
const getTaskAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [total, completed, todo, inProgress] = await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: 'Done' }),
      Task.countDocuments({ user: userId, status: 'Todo' }),
      Task.countDocuments({ user: userId, status: 'In Progress' })
    ]);

    const pending = todo + inProgress;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({
      success: true,
      analytics: {
        total,
        completed,
        pending,
        todo,
        inProgress,
        completionPercentage
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  markTaskCompleted,
  deleteTask,
  getTaskAnalytics
};
