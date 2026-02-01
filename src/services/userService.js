const User = require('../models/User');
const { ApiError } = require('../middlewares/errorHandler');

/**
 * User Service - Contains all business logic for user operations
 */
class UserService {
  /**
   * Create a new user
   */
  static async createUser(userData) {
    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new ApiError(400, 'User with this email already exists');
    }

    // Create user
    const user = await User.create(userData);
    
    // Remove password from response
    const userObject = user.toObject();
    delete userObject.password;
    
    return userObject;
  }

  /**
   * Get all users with pagination, filtering, and sorting
   */
  static async getUsers(query = {}) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search = '',
      role,
      isActive,
    } = query;

    // Build filter
    const filter = {};
    
    // Search filter
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Role filter
    if (role) {
      filter.role = role;
    }
    
    // Active status filter
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(filter),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNext = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    };
  }

  /**
   * Get single user by ID
   */
  static async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    
    return user;
  }

  /**
   * Update user by ID
   */
  static async updateUser(userId, updateData) {
    // Check if email is being updated and if it already exists
    if (updateData.email) {
      const existingUser = await User.findOne({ 
        email: updateData.email, 
        _id: { $ne: userId } 
      });
      
      if (existingUser) {
        throw new ApiError(400, 'Email already in use by another user');
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { 
        new: true,
        runValidators: true,
      }
    ).select('-password');

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  /**
   * Delete user by ID
   */
  static async deleteUser(userId) {
    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return { message: 'User deleted successfully' };
  }

  /**
   * Soft delete user (mark as inactive)
   */
  static async softDeleteUser(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { isActive: false } },
      { new: true }
    ).select('-password');

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return { message: 'User deactivated successfully' };
  }
}

module.exports = UserService;