import express from 'express';
import { body, validationResult } from 'express-validator';
import Task from '../models/Task';
import Employee from '../models/Employee';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all tasks
router.get('/', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status as string;
    const priority = req.query.priority as string;
    const assignedTo = req.query.assignedTo as string;

    // Build filter
    const filter: any = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email position')
      .populate('assignedBy', 'name email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Task.countDocuments(filter);

    res.json({
      tasks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get task by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email position')
      .populate('assignedBy', 'name email');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create task
router.post('/', [
  authenticate,
  authorize(['admin', 'manager']),
  body('title').trim().isLength({ min: 2, max: 200 }),
  body('description').trim().isLength({ min: 5, max: 1000 }),
  body('assignedTo').isMongoId(),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']),
  body('dueDate').isISO8601().toDate()
], async (req: AuthRequest, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, assignedTo, priority, dueDate } = req.body;

    // Check if assigned employee exists
    const employee = await Employee.findById(assignedTo);
    if (!employee) {
      return res.status(400).json({ message: 'Assigned employee not found' });
    }

    const task = new Task({
      title,
      description,
      assignedTo,
      assignedBy: req.user!._id,
      priority,
      dueDate
    });

    await task.save();
    await task.populate('assignedTo', 'name email position');
    await task.populate('assignedBy', 'name email');

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task
router.put('/:id', [
  authenticate,
  authorize(['admin', 'manager']),
  body('title').optional().trim().isLength({ min: 2, max: 200 }),
  body('description').optional().trim().isLength({ min: 5, max: 1000 }),
  body('assignedTo').optional().isMongoId(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed', 'cancelled']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('dueDate').optional().isISO8601().toDate()
], async (req: AuthRequest, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // If assignedTo is being updated, check if employee exists
    if (req.body.assignedTo) {
      const employee = await Employee.findById(req.body.assignedTo);
      if (!employee) {
        return res.status(400).json({ message: 'Assigned employee not found' });
      }
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email position')
     .populate('assignedBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task status (employees can update their own tasks)
router.patch('/:id/status', [
  authenticate,
  body('status').isIn(['pending', 'in_progress', 'completed', 'cancelled'])
], async (req: AuthRequest, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is assigned to this task or is admin/manager
    const employee = await Employee.findOne({ userId: req.user!._id });
    const isAssigned = employee && task.assignedTo.toString() === employee._id.toString();
    const canUpdate = isAssigned || ['admin', 'manager'].includes(req.user!.role);

    if (!canUpdate) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    task.status = req.body.status;
    if (req.body.status === 'completed') {
      task.completedAt = new Date();
    }
    await task.save();

    await task.populate('assignedTo', 'name email position');
    await task.populate('assignedBy', 'name email');

    res.json({
      message: 'Task status updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete task
router.delete('/:id', [
  authenticate,
  authorize(['admin'])
], async (req: AuthRequest, res: express.Response) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
