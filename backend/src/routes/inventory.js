import express from 'express';
import InventoryItem from '../models/InventoryItem.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/inventory
 * @desc    Get active inventory items
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        const items = await InventoryItem.find({ active: true }).sort({ name: 1 });
        res.json({
            success: true,
            data: items
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * @route   GET /api/inventory/admin
 * @desc    Get all inventory items for admin
 * @access  Private
 */
router.get('/admin', protect, async (req, res) => {
    try {
        const items = await InventoryItem.find().sort({ active: -1, name: 1 });
        res.json({
            success: true,
            data: items
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * @route   POST /api/inventory
 * @desc    Create a new inventory item
 * @access  Private
 */
router.post('/', protect, async (req, res) => {
    try {
        const { name, unit } = req.body;

        // Check if item already exists
        const itemExists = await InventoryItem.findOne({ name });
        if (itemExists) {
            return res.status(400).json({
                success: false,
                message: 'Item already exists'
            });
        }

        const item = await InventoryItem.create({
            name,
            unit
        });

        res.status(201).json({
            success: true,
            data: item
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * @route   PUT /api/inventory/:id
 * @desc    Update an inventory item
 * @access  Private
 */
router.put('/:id', protect, async (req, res) => {
    try {
        const { name, unit, active } = req.body;

        const item = await InventoryItem.findById(req.params.id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        if (name !== undefined) item.name = name;
        if (unit !== undefined) item.unit = unit;
        if (active !== undefined) item.active = active;

        await item.save();

        res.json({
            success: true,
            data: item
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * @route   DELETE /api/inventory/:id
 * @desc    Delete/Deactivate an inventory item
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
    try {
        const item = await InventoryItem.findById(req.params.id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        // Instead of deleting, just deactivate to preserve history
        item.active = false;
        await item.save();

        res.json({
            success: true,
            message: 'Item deactivated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
