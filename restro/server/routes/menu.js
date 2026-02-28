/**
 * S.S Restro - Menu Routes
 * API endpoints for menu management
 */

const express = require('express');
const router = express.Router();

// Import Menu model
let MenuItem;
try {
    MenuItem = require('../models/Menu');
} catch (e) {
    // If MongoDB is not connected, use in-memory fallback
    MenuItem = null;
}

// In-memory fallback data
const fallbackMenu = {
    coffee: [
        { id: 1, name: 'Espresso Supreme', description: 'Rich, bold espresso with notes of chocolate', price: 150, icon: '☕', category: 'coffee', isAvailable: true },
        { id: 2, name: 'Caramel Latte', description: 'Smooth latte with caramel drizzle', price: 220, icon: '🥛', category: 'coffee', isAvailable: true },
        { id: 3, name: 'Cold Brew Classic', description: 'Steeped for 20 hours, served cold', price: 180, icon: '🧊', category: 'coffee', isAvailable: true },
        { id: 4, name: 'Mocha Magic', description: 'Espresso with chocolate and steamed milk', price: 250, icon: '🍫', category: 'coffee', isAvailable: true },
        { id: 5, name: 'Cappuccino Dream', description: 'Perfect balance of espresso and foam', price: 190, icon: '☕', category: 'coffee', isAvailable: true },
        { id: 6, name: 'Hazelnut Coffee', description: 'Espresso with hazelnut flavor', price: 210, icon: '🌰', category: 'coffee', isAvailable: true }
    ],
    tea: [
        { id: 7, name: 'Masala Chai', description: 'Traditional spiced Indian tea', price: 80, icon: '🍵', category: 'tea', isAvailable: true },
        { id: 8, name: 'Green Tea Zen', description: 'Organic green tea with mint', price: 100, icon: '🍃', category: 'tea', isAvailable: true },
        { id: 9, name: 'Earl Grey', description: 'Classic black tea with bergamot', price: 120, icon: '👑', category: 'tea', isAvailable: true },
        { id: 10, name: 'Kahwa', description: 'Kashmiri saffron tea', price: 150, icon: '🌸', category: 'tea', isAvailable: true }
    ],
    pastries: [
        { id: 11, name: 'Croissant', description: 'Buttery French pastry', price: 120, icon: '🥐', category: 'pastries', isAvailable: true },
        { id: 12, name: 'Blueberry Muffin', description: 'Fresh baked with blueberries', price: 100, icon: '🧁', category: 'pastries', isAvailable: true },
        { id: 13, name: 'Cinnamon Roll', description: 'Warm cinnamon with cream cheese', price: 130, icon: '🌀', category: 'pastries', isAvailable: true },
        { id: 14, name: 'Almond Danish', description: 'Flaky pastry with almonds', price: 140, icon: '🥜', category: 'pastries', isAvailable: true }
    ],
    desserts: [
        { id: 15, name: 'Tiramisu', description: 'Classic Italian coffee dessert', price: 250, icon: '🍰', category: 'desserts', isAvailable: true },
        { id: 16, name: 'Cheesecake', description: 'Creamy New York style', price: 220, icon: '🧀', category: 'desserts', isAvailable: true },
        { id: 17, name: 'Chocolate Lava', description: 'Molten chocolate cake', price: 280, icon: '🌋', category: 'desserts', isAvailable: true },
        { id: 18, name: 'Gelato Bowl', description: 'Italian ice cream selection', price: 200, icon: '🍦', category: 'desserts', isAvailable: true }
    ]
};

// Get all menu items
router.get('/', async (req, res) => {
    try {
        if (!MenuItem) {
            // Return fallback data
            const allItems = Object.values(fallbackMenu).flat();
            return res.json(allItems);
        }

        const { category, available, search, featured } = req.query;
        let query = {};

        if (category) {
            query.category = category;
        }
        if (available !== undefined) {
            query.isAvailable = available === 'true';
        }
        if (featured === 'true') {
            query.isFeatured = true;
        }
        if (search) {
            query.$text = { $search: search };
        }

        const menuItems = await MenuItem.find(query).sort({ popularity: -1, name: 1 });
        res.json(menuItems);
    } catch (err) {
        console.error('Error fetching menu:', err);
        res.status(500).json({ error: 'Failed to fetch menu' });
    }
});

// Get menu by category
router.get('/category/:category', async (req, res) => {
    try {
        const { category } = req.params;

        if (!MenuItem) {
            const items = fallbackMenu[category] || [];
            return res.json(items);
        }

        const menuItems = await MenuItem.find({ 
            category, 
            isAvailable: true 
        }).sort({ popularity: -1 });
        
        res.json(menuItems);
    } catch (err) {
        console.error('Error fetching category:', err);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
});

// Get single menu item
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!MenuItem) {
            const allItems = Object.values(fallbackMenu).flat();
            const item = allItems.find(i => i.id === parseInt(id));
            if (!item) {
                return res.status(404).json({ error: 'Item not found' });
            }
            return res.json(item);
        }

        const menuItem = await MenuItem.findById(id);
        if (!menuItem) {
            return res.status(404).json({ error: 'Item not found' });
        }
        res.json(menuItem);
    } catch (err) {
        console.error('Error fetching item:', err);
        res.status(500).json({ error: 'Failed to fetch item' });
    }
});

// Create menu item (admin only)
router.post('/', async (req, res) => {
    try {
        const { name, description, price, category, icon, isAvailable, isFeatured, preparationTime, calories, allergens, dietary } = req.body;

        if (!MenuItem) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const menuItem = new MenuItem({
            name,
            description,
            price,
            category,
            icon,
            isAvailable,
            isFeatured,
            preparationTime,
            calories,
            allergens,
            dietary
        });

        await menuItem.save();
        res.status(201).json(menuItem);
    } catch (err) {
        console.error('Error creating item:', err);
        res.status(500).json({ error: 'Failed to create item' });
    }
});

// Update menu item (admin only)
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (!MenuItem) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const menuItem = await MenuItem.findByIdAndUpdate(
            id,
            { ...updates, updatedAt: new Date() },
            { new: true, runValidators: true }
        );

        if (!menuItem) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json(menuItem);
    } catch (err) {
        console.error('Error updating item:', err);
        res.status(500).json({ error: 'Failed to update item' });
    }
});

// Delete menu item (admin only)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!MenuItem) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const menuItem = await MenuItem.findByIdAndDelete(id);
        if (!menuItem) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json({ message: 'Item deleted successfully' });
    } catch (err) {
        console.error('Error deleting item:', err);
        res.status(500).json({ error: 'Failed to delete item' });
    }
});

module.exports = router;
