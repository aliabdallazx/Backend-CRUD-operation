const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');

/**
 * @route   GET /api/items
 * @desc    Get all items
 * @access  Public
 */
router.get('/', itemController.getAllItems);

/**
 * @route   GET /api/items/:id
 * @desc    Get single item
 * @access  Public
 */
router.get('/:id', itemController.getItemById);

/**
 * @route   POST /api/items
 * @desc    Create new item
 * @access  Public
 */
router.post('/', itemController.createItem);

/**
 * @route   PUT /api/items/:id
 * @desc    Update item
 * @access  Public
 */
router.put('/:id', itemController.updateItem);

/**
 * @route   DELETE /api/items/:id
 * @desc    Delete item
 * @access  Public
 */
router.delete('/:id', itemController.deleteItem);

/**
 * @route   PATCH /api/items/:id/toggle
 * @desc    Toggle item availability
 * @access  Public
 */
router.patch('/:id/toggle', itemController.toggleItemAvailability);

module.exports = router;