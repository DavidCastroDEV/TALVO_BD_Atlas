import express from 'express';
import Employee from '../models/Employee';
import Task from '../models/Task';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get dashboard statistics
router.get('/stats', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    // Employee statistics
    const totalEmployees = await Employee.countDocuments();
    const activeEmployees = await Employee.countDocuments({ status: 'active' });
    const inactiveEmployees = await Employee.countDocuments({ status: 'inactive' });
    const onLeaveEmployees = await Employee.countDocuments({ status: 'on_leave' });

    // Task statistics
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'pending' });
    const inProgressTasks = await Task.countDocuments({ status: 'in_progress' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const cancelledTasks = await Task.countDocuments({ status: 'cancelled' });

    // Priority statistics
    const urgentTasks = await Task.countDocuments({ priority: 'urgent' });
    const highTasks = await Task.countDocuments({ priority: 'high' });
    const mediumTasks = await Task.countDocuments({ priority: 'medium' });
    const lowTasks = await Task.countDocuments({ priority: 'low' });

    // Department statistics
    const departmentStats = await Employee.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Recent tasks
    const recentTasks = await Task.find()
      .populate('assignedTo', 'name email position')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Tasks due soon (next 7 days)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const tasksDueSoon = await Task.find({
      dueDate: { $lte: nextWeek, $gte: new Date() },
      status: { $in: ['pending', 'in_progress'] }
    })
      .populate('assignedTo', 'name email position')
      .sort({ dueDate: 1 })
      .limit(5);

    res.json({
      employees: {
        total: totalEmployees,
        active: activeEmployees,
        inactive: inactiveEmployees,
        onLeave: onLeaveEmployees
      },
      tasks: {
        total: totalTasks,
        pending: pendingTasks,
        inProgress: inProgressTasks,
        completed: completedTasks,
        cancelled: cancelledTasks
      },
      priorities: {
        urgent: urgentTasks,
        high: highTasks,
        medium: mediumTasks,
        low: lowTasks
      },
      departments: departmentStats,
      recentTasks,
      tasksDueSoon
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get employee performance data
router.get('/performance', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const performanceData = await Employee.aggregate([
      {
        $lookup: {
          from: 'tasks',
          localField: '_id',
          foreignField: 'assignedTo',
          as: 'tasks'
        }
      },
      {
        $project: {
          name: 1,
          department: 1,
          position: 1,
          totalTasks: { $size: '$tasks' },
          completedTasks: {
            $size: {
              $filter: {
                input: '$tasks',
                cond: { $eq: ['$$this.status', 'completed'] }
              }
            }
          },
          pendingTasks: {
            $size: {
              $filter: {
                input: '$tasks',
                cond: { $eq: ['$$this.status', 'pending'] }
              }
            }
          },
          inProgressTasks: {
            $size: {
              $filter: {
                input: '$tasks',
                cond: { $eq: ['$$this.status', 'in_progress'] }
              }
            }
          }
        }
      },
      {
        $addFields: {
          completionRate: {
            $cond: [
              { $eq: ['$totalTasks', 0] },
              0,
              { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] }
            ]
          }
        }
      },
      {
        $sort: { completionRate: -1 }
      }
    ]);

    res.json({ performanceData });
  } catch (error) {
    console.error('Performance data error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get task trends (last 30 days)
router.get('/trends', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const taskTrends = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          created: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    res.json({ taskTrends });
  } catch (error) {
    console.error('Task trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
