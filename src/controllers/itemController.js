const Item = require('../models/Item');

/**
 * Item Controller - Handles all CRUD operations
 */
const itemController = {
  /**
   * @route   GET /api/items
   * @desc    Get all items with pagination
   * @access  Public
   */
  getAllItems: async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 10, 
        search = '',
        category,
        isAvailable,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      // Build filter
      const filter = {};
      
      // Search filter
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }
      
      // Category filter
      if (category) {
        filter.category = category;
      }
      
      // Availability filter
      if (isAvailable !== undefined) {
        filter.isAvailable = isAvailable === 'true';
      }

      // Build sort
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Execute query
      const [items, total] = await Promise.all([
        Item.find(filter)
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        Item.countDocuments(filter),
      ]);

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / parseInt(limit));
      const hasNext = parseInt(page) < totalPages;
      const hasPrev = parseInt(page) > 1;

      res.status(200).json({
        status: 'success',
        message: 'Items retrieved successfully',
        data: { items },
        meta: {
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages,
            hasNext,
            hasPrev,
          },
        },
      });
    } catch (error) {
      console.error('Error getting items:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve items',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * @route   GET /api/items/:id
   * @desc    Get single item by ID
   * @access  Public
   */
  getItemById: async (req, res) => {
    try {
      const item = await Item.findById(req.params.id);

      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found',
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Item retrieved successfully',
        data: { item },
      });
    } catch (error) {
      console.error('Error getting item:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve item',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * @route   POST /api/items
   * @desc    Create a new item
   * @access  Public
   */
  createItem: async (req, res) => {
    try {
      const { name, description, price, category, isAvailable } = req.body;

      // Validate required fields
      if (!name || name.trim().length < 2) {
        return res.status(400).json({
          status: 'error',
          message: 'Item name is required and must be at least 2 characters',
        });
      }

      // Create item
      const item = await Item.create({
        name: name.trim(),
        description: description?.trim() || '',
        price: price || 0,
        category: category?.trim() || 'General',
        isAvailable: isAvailable !== undefined ? isAvailable : true,
      });

      res.status(201).json({
        status: 'success',
        message: 'Item created successfully',
        data: { item },
      });
    } catch (error) {
      console.error('Error creating item:', error);
      
      // Handle duplicate key error
      if (error.code === 11000) {
        return res.status(400).json({
          status: 'error',
          message: 'Item with this name already exists',
        });
      }

      res.status(500).json({
        status: 'error',
        message: 'Failed to create item',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * @route   PUT /api/items/:id
   * @desc    Update an existing item
   * @access  Public
   */
  updateItem: async (req, res) => {
    try {
      const { name, description, price, category, isAvailable } = req.body;

      // Validate if name is being updated
      if (name && name.trim().length < 2) {
        return res.status(400).json({
          status: 'error',
          message: 'Item name must be at least 2 characters',
        });
      }

      const item = await Item.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            ...(name && { name: name.trim() }),
            ...(description !== undefined && { description: description.trim() }),
            ...(price !== undefined && { price }),
            ...(category !== undefined && { category: category.trim() }),
            ...(isAvailable !== undefined && { isAvailable }),
          },
        },
        { new: true, runValidators: true }
      );

      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found',
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Item updated successfully',
        data: { item },
      });
    } catch (error) {
      console.error('Error updating item:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update item',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * @route   DELETE /api/items/:id
   * @desc    Delete an item
   * @access  Public
   */
  deleteItem: async (req, res) => {
    try {
      const item = await Item.findByIdAndDelete(req.params.id);

      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found',
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Item deleted successfully',
        data: null,
      });
    } catch (error) {
      console.error('Error deleting item:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to delete item',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * @route   PATCH /api/items/:id/toggle
   * @desc    Toggle item availability
   * @access  Public
   */
  toggleItemAvailability: async (req, res) => {
    try {
      const item = await Item.findById(req.params.id);

      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found',
        });
      }

      item.isAvailable = !item.isAvailable;
      await item.save();

      res.status(200).json({
        status: 'success',
        message: `Item ${item.isAvailable ? 'activated' : 'deactivated'} successfully`,
        data: { item },
      });
    } catch (error) {
      console.error('Error toggling item:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to toggle item availability',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },
};

module.exports = itemController;