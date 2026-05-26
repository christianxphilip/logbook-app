import express from 'express';
import ChecklistTemplate from '../models/ChecklistTemplate.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/checklist-templates
// @desc    Get all checklist templates
// @access  Public (needed for log entry)
router.get('/', async (req, res) => {
  try {
    const { type, category } = req.query;
    
    const query = { active: true };
    if (type) {
      query.type = type;
    }
    if (category) {
      query.category = category;
    }
    
    const templates = await ChecklistTemplate.find(query).sort({ type: 1, category: 1, order: 1 });
    
    res.json({
      success: true,
      data: templates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/checklist-templates
// @desc    Create a new checklist template
// @access  Protected (Admin only)
router.post('/', protect, async (req, res) => {
  try {
    const { type, category, task, order } = req.body;
    
    const template = new ChecklistTemplate({
      type,
      category: category || 'shared',
      task,
      order: order || 0
    });
    
    await template.save();
    
    res.status(201).json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/checklist-templates/:id
// @desc    Update a checklist template
// @access  Protected (Admin only)
router.put('/:id', protect, async (req, res) => {
  try {
    const { task, category, order, active } = req.body;
    
    const template = await ChecklistTemplate.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }
    
    if (task !== undefined) template.task = task;
    if (category !== undefined) template.category = category;
    if (order !== undefined) template.order = order;
    if (active !== undefined) template.active = active;
    template.updatedAt = Date.now();
    
    await template.save();
    
    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @route   DELETE /api/checklist-templates/:id
// @desc    Delete a checklist template
// @access  Protected (Admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const template = await ChecklistTemplate.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }
    
    await template.deleteOne();
    
    res.json({
      success: true,
      message: 'Template deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/checklist-templates/reorder
// @desc    Reorder checklist templates
// @access  Protected (Admin only)
router.post('/reorder', protect, async (req, res) => {
  try {
    const { items } = req.body; // Array of { id, order }
    
    const updatePromises = items.map(item =>
      ChecklistTemplate.findByIdAndUpdate(
        item.id,
        { order: item.order, updatedAt: Date.now() },
        { new: true }
      )
    );
    
    await Promise.all(updatePromises);
    
    res.json({
      success: true,
      message: 'Templates reordered successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;

