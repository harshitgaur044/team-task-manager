const Task = require('../models/Task');
const Project = require('../models/Project');

// Helper: check user's access to a project and return role
const getProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;

  const isOwner = project.owner.toString() === userId.toString();
  const memberEntry = project.members.find(
    (m) => m.user.toString() === userId.toString()
  );

  if (!isOwner && !memberEntry) return null;

  return {
    project,
    isOwner,
    role: isOwner ? 'Admin' : memberEntry.role
  };
};

// @desc    Get all tasks for a project
// @route   GET /api/tasks/:projectId
const getTasks = async (req, res) => {
  try {
    const access = await getProjectAccess(req.params.projectId, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a task (Admin only)
// @route   POST /api/tasks/:projectId
const createTask = async (req, res) => {
  try {
    const access = await getProjectAccess(req.params.projectId, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });

    if (access.role !== 'Admin') {
      return res.status(403).json({ message: 'Only Admins can create tasks' });
    }

    const { title, description, assignedTo, priority, dueDate, status } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title is required' });

    const task = await Task.create({
      title,
      description: description || '',
      project: req.params.projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      status: status || 'todo'
    });

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:projectId/:taskId
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const access = await getProjectAccess(task.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });

    let updateData = {};

    if (access.role === 'Admin') {
      // Admin can update everything
      updateData = req.body;
    } else {
      // Members can only update the status of their assigned task
      if (task.assignedTo && task.assignedTo.toString() === req.user._id.toString()) {
        if (req.body.status) updateData.status = req.body.status;
      } else {
        return res.status(403).json({ message: 'Members can only update status of their own assigned tasks' });
      }
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.taskId,
      updateData,
      { new: true }
    )
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a task (Admin only)
// @route   DELETE /api/tasks/:projectId/:taskId
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const access = await getProjectAccess(task.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });

    if (access.role !== 'Admin') {
      return res.status(403).json({ message: 'Only Admins can delete tasks' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard stats and recent tasks
// @route   GET /api/tasks/dashboard
const getDashboardTasks = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    });

    const projectIds = projects.map((p) => p._id);

    const allTasks = await Task.find({ project: { $in: projectIds } })
      .populate('project', 'name')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    const now = new Date();

    const stats = {
      total: allTasks.length,
      todo: allTasks.filter((t) => t.status === 'todo').length,
      inprogress: allTasks.filter((t) => t.status === 'inprogress').length,
      done: allTasks.filter((t) => t.status === 'done').length,
      overdue: allTasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done'
      ).length,
      totalProjects: projects.length
    };

    res.json({ tasks: allTasks.slice(0, 8), stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getDashboardTasks };
