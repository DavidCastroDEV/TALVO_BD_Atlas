import express from 'express';
import { body, validationResult } from 'express-validator';
import Employee from '../models/Employee';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all employees
router.get('/', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const employees = await Employee.find()
      .populate('userId', 'name email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Employee.countDocuments();

    res.json({
      employees,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get employee by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: express.Response) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('userId', 'name email');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({ employee });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create employee
router.post('/', [
  authenticate,
  authorize(['admin', 'manager']),
  body('name').trim().isLength({ min: 2 }),
  body('email').isEmail().normalizeEmail(),
  body('position').trim().isLength({ min: 2 }),
  body('department').isIn(['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 'Engineering']),
  body('salary').isNumeric().isFloat({ min: 0 }),
  body('phone').optional().trim(),
  body('address').optional().trim()
], async (req: AuthRequest, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, position, department, salary, phone, address } = req.body;

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }

    const employee = new Employee({
      name,
      email,
      position,
      department,
      salary,
      phone,
      address
    });

    await employee.save();
    await employee.populate('userId', 'name email');

    res.status(201).json({
      message: 'Employee created successfully',
      employee
    });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update employee
router.put('/:id', [
  authenticate,
  authorize(['admin', 'manager']),
  body('name').optional().trim().isLength({ min: 2 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('position').optional().trim().isLength({ min: 2 }),
  body('department').optional().isIn(['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 'Engineering']),
  body('salary').optional().isNumeric().isFloat({ min: 0 }),
  body('status').optional().isIn(['active', 'inactive', 'on_leave']),
  body('phone').optional().trim(),
  body('address').optional().trim()
], async (req: AuthRequest, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({
      message: 'Employee updated successfully',
      employee
    });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete employee
router.delete('/:id', [
  authenticate,
  authorize(['admin'])
], async (req: AuthRequest, res: express.Response) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
