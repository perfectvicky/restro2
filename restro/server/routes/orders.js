/**
 * S.S Restro - Orders Routes
 * API endpoints for order management
 */

const express = require('express');
const router = express.Router();

let Order;
let MenuItem;

try {
    Order = require('../models/Order');
    MenuItem = require('../models/Menu');
} catch (e) {
    Order = null;
    MenuItem = null;
}

// Get all orders
router.get('/', async (req, res) => {
    try {
        if (!Order) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const { status, userId, date } = req.query;
        let query = {};

        if (status) {
            query.status = status;
        }
        if (userId) {
            query.user = userId;
        }
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            query.createdAt = { $gte: startOfDay, $lte: endOfDay };
        }

        const orders = await Order.find(query)
            .populate('user', 'name email')
            .sort({ createdAt: -1 });
        
        res.json(orders);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get single order
router.get('/:orderNumber', async (req, res) => {
    try {
        const { orderNumber } = req.params;

        if (!Order) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const order = await Order.findOne({ orderNumber })
            .populate('user', 'name email phone');

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json(order);
    } catch (err) {
        console.error('Error fetching order:', err);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Import email service
const emailService = require('../emailService');

// Create new order
router.post('/', async (req, res) => {
    try {
        const { customerName, customerPhone, customerEmail, items, orderType, tableNumber, deliveryAddress, notes } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'No items in order' });
        }

        let order;
        
        if (!Order) {
            // Fallback - create order without database
            order = {
                orderNumber: `SSR-${Date.now()}`,
                customerName,
                customerPhone,
                customerEmail,
                items,
                orderType: orderType || 'dine-in',
                tableNumber,
                deliveryAddress,
                notes,
                status: 'received',
                subtotal: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                tax: 0,
                discount: 0,
                total: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                createdAt: new Date()
            };
        } else {
            // Create order with database
            const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const tax = Math.round(subtotal * 0.12);
            
            order = new Order({
                customerName,
                customerPhone,
                customerEmail,
                items,
                orderType: orderType || 'dine-in',
                tableNumber,
                deliveryAddress,
                notes,
                subtotal,
                tax,
                total: subtotal + tax
            });

            await order.save();
            await order.populate('items.menuItem');
        }

        // Send email notifications
        // 1. Send confirmation to customer (if email provided)
        if (customerEmail) {
            emailService.sendOrderConfirmation(order, customerEmail).catch(err => 
                console.log('Customer email notification failed:', err.message)
            );
        }

        // 2. Send notification to admin (your email)
        emailService.sendOrderNotificationToAdmin(order).catch(err => 
            console.log('Admin email notification failed:', err.message)
        );

        res.status(201).json(order);
    } catch (err) {
        console.error('Error creating order:', err);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// Update order status
router.patch('/:orderNumber/status', async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const { status, note } = req.body;

        if (!Order) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const order = await Order.findOne({ orderNumber });
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        order.status = status;
        if (note) {
            order.statusHistory.push({ status, note, timestamp: new Date() });
        }

        if (status === 'delivered') {
            order.completedAt = new Date();
        }

        await order.save();
        res.json(order);
    } catch (err) {
        console.error('Error updating order:', err);
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// Cancel order
router.post('/:orderNumber/cancel', async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const { reason } = req.body;

        if (!Order) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const order = await Order.findOne({ orderNumber });
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        if (['delivered', 'cancelled'].includes(order.status)) {
            return res.status(400).json({ error: 'Order cannot be cancelled' });
        }

        order.status = 'cancelled';
        order.notes = reason || 'Cancelled by customer';
        order.cancelledAt = new Date();

        await order.save();
        res.json(order);
    } catch (err) {
        console.error('Error cancelling order:', err);
        res.status(500).json({ error: 'Failed to cancel order' });
    }
});

module.exports = router;
