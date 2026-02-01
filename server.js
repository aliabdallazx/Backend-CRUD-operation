require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// MongoDB connection
console.log('🔗 Connecting to MongoDB Atlas...');
console.log('Using connection string from .env');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://aliabdalla09zx_db_user:wRPSwZsnpXnNwa4m@netflix-clone-db.ngfhi6n.mongodb.net/mydatabase?retryWrites=true&w=majority';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Atlas Connected Successfully'))
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err.message);
  console.log('⚠️  Using in-memory database instead...');
});

// Item Schema
const itemSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  category: String,
  isAvailable: Boolean,
  createdAt: { type: Date, default: Date.now }
});

let Item;
try {
  Item = mongoose.model('Item');
} catch {
  Item = mongoose.model('Item', itemSchema);
}

// In-memory fallback if MongoDB fails
let memoryItems = [];
let nextId = 1;

// Health Check
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
  res.json({
    status: 'success',
    message: 'Server is running',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Get all items
app.get('/api/items', async (req, res) => {
  try {
    let items;
    if (mongoose.connection.readyState === 1) {
      // Use MongoDB
      items = await Item.find({});
    } else {
      // Use memory
      items = memoryItems;
    }
    
    res.json({
      status: 'success',
      data: { items },
      message: 'Items retrieved successfully'
    });
  } catch (error) {
    console.error('Error getting items:', error);
    res.json({
      status: 'success',
      data: { items: memoryItems },
      message: 'Using in-memory database'
    });
  }
});

// Create item
app.post('/api/items', async (req, res) => {
  try {
    const { name, description, price, category, isAvailable } = req.body;
    
    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Name is required'
      });
    }
    
    const newItem = {
      name,
      description: description || '',
      price: price || 0,
      category: category || 'General',
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      createdAt: new Date()
    };
    
    if (mongoose.connection.readyState === 1) {
      // Save to MongoDB
      const item = new Item(newItem);
      const savedItem = await item.save();
      res.status(201).json({
        status: 'success',
        message: 'Item created in MongoDB',
        data: { item: savedItem }
      });
    } else {
      // Save to memory
      newItem._id = nextId++;
      memoryItems.push(newItem);
      res.status(201).json({
        status: 'success',
        message: 'Item created in memory',
        data: { item: newItem }
      });
    }
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create item: ' + error.message
    });
  }
});

// Get single item
app.get('/api/items/:id', async (req, res) => {
  try {
    let item;
    if (mongoose.connection.readyState === 1) {
      item = await Item.findById(req.params.id);
    } else {
      item = memoryItems.find(i => i._id == req.params.id);
    }
    
    if (!item) {
      return res.status(404).json({
        status: 'error',
        message: 'Item not found'
      });
    }
    
    res.json({
      status: 'success',
      data: { item },
      message: 'Item retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get item'
    });
  }
});

// Update item
app.put('/api/items/:id', async (req, res) => {
  try {
    const { name, description, price, category, isAvailable } = req.body;
    
    if (mongoose.connection.readyState === 1) {
      const item = await Item.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true }
      );
      
      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found'
        });
      }
      
      res.json({
        status: 'success',
        data: { item },
        message: 'Item updated in MongoDB'
      });
    } else {
      const index = memoryItems.findIndex(i => i._id == req.params.id);
      if (index === -1) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found'
        });
      }
      
      memoryItems[index] = { ...memoryItems[index], ...req.body };
      res.json({
        status: 'success',
        data: { item: memoryItems[index] },
        message: 'Item updated in memory'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update item'
    });
  }
});

// Delete item
app.delete('/api/items/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const item = await Item.findByIdAndDelete(req.params.id);
      if (!item) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found'
        });
      }
      
      res.json({
        status: 'success',
        message: 'Item deleted from MongoDB'
      });
    } else {
      const index = memoryItems.findIndex(i => i._id == req.params.id);
      if (index === -1) {
        return res.status(404).json({
          status: 'error',
          message: 'Item not found'
        });
      }
      
      memoryItems.splice(index, 1);
      res.json({
        status: 'success',
        message: 'Item deleted from memory'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete item'
    });
  }
});

// API Documentation
app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to CRUD API',
    endpoints: {
      health: 'GET /api/health',
      items: {
        getAll: 'GET /api/items',
        getSingle: 'GET /api/items/:id',
        create: 'POST /api/items',
        update: 'PUT /api/items/:id',
        delete: 'DELETE /api/items/:id'
      }
    }
  });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/frontend/index.html');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  🚀 Server running on port ${PORT}
  🌐 Open: http://localhost:${PORT}
  📚 API: http://localhost:${PORT}/api
  🏥 Health: http://localhost:${PORT}/api/health
  `);
});
