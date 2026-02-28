/**
 * S.S Restro - Reservations Routes
 * API endpoints for table reservations
 */

const express = require('express');
const router = express.Router();

let Reservation;
let User;

try {
    Reservation = require('../models/Reservation');
    User = require('../models/User');
} catch (e) {
    Reservation = null;
    User = null;
}

// Get all reservations
router.get('/', async (req, res) => {
    try {
        if (!Reservation) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const { status, date, upcoming } = req.query;
        let query = {};

        if (status) {
            query.status = status;
        }
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            query.date = { $gte: startOfDay, $lte: endOfDay };
        }
        if (upcoming === 'true') {
            query.date = { $gte: new Date() };
            query.status = { $in: ['pending', 'confirmed'] };
        }

        const reservations = await Reservation.find(query)
            .populate('user', 'name email phone')
            .sort({ date: 1, time: 1 });
        
        res.json(reservations);
    } catch (err) {
        console.error('Error fetching reservations:', err);
        res.status(500).json({ error: 'Failed to fetch reservations' });
    }
});

// Get single reservation
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!Reservation) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const reservation = await Reservation.findById(id)
            .populate('user', 'name email phone');

        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        res.json(reservation);
    } catch (err) {
        console.error('Error fetching reservation:', err);
        res.status(500).json({ error: 'Failed to fetch reservation' });
    }
});

// Create new reservation
router.post('/', async (req, res) => {
    try {
        const { name, email, phone, date, time, guests, specialRequests, userId } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !date || !time || !guests) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check table availability
        if (Reservation) {
            const existingReservations = await Reservation.find({
                date: new Date(date),
                time: time,
                status: { $in: ['pending', 'confirmed'] }
            });

            // Simple table assignment (could be more sophisticated)
            const totalGuests = existingReservations.reduce((sum, r) => sum + r.guests, 0);
            const maxCapacity = 50; // Total café capacity
            
            if (totalGuests + guests > maxCapacity) {
                return res.status(400).json({ 
                    error: 'Sorry, no tables available for this time slot',
                    suggestedTimes: getSuggestedTimes(date)
                });
            }
        }

        let reservation;

        if (!Reservation) {
            // Fallback without database
            reservation = {
                _id: `res-${Date.now()}`,
                name,
                email,
                phone,
                date: new Date(date),
                time,
                guests,
                specialRequests,
                status: 'confirmed',
                createdAt: new Date()
            };
        } else {
            // Create with database
            reservation = new Reservation({
                user: userId || null,
                name,
                email,
                phone,
                date: new Date(date),
                time,
                guests,
                specialRequests,
                status: 'confirmed',
                tableNumber: Math.floor(Math.random() * 10) + 1
            });

            await reservation.save();
        }

        // Send confirmation (in production, would send email/SMS)
        console.log('Reservation confirmed:', reservation);

        res.status(201).json({
            success: true,
            message: 'Reservation confirmed!',
            reservation
        });
    } catch (err) {
        console.error('Error creating reservation:', err);
        res.status(500).json({ error: 'Failed to create reservation' });
    }
});

// Update reservation status
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!Reservation) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const reservation = await Reservation.findById(id);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        reservation.status = status;
        if (status === 'cancelled') {
            reservation.cancelledAt = new Date();
        }

        await reservation.save();
        res.json(reservation);
    } catch (err) {
        console.error('Error updating reservation:', err);
        res.status(500).json({ error: 'Failed to update reservation' });
    }
});

// Cancel reservation
router.post('/:id/cancel', async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!Reservation) {
            return res.status(503).json({ error: 'Database not available' });
        }

        const reservation = await Reservation.findById(id);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (['cancelled', 'completed', 'no-show'].includes(reservation.status)) {
            return res.status(400).json({ error: 'Reservation cannot be cancelled' });
        }

        reservation.status = 'cancelled';
        reservation.cancelledAt = new Date();
        reservation.specialRequests = reason || 'Cancelled by customer';

        await reservation.save();
        res.json({
            success: true,
            message: 'Reservation cancelled successfully',
            reservation
        });
    } catch (err) {
        console.error('Error cancelling reservation:', err);
        res.status(500).json({ error: 'Failed to cancel reservation' });
    }
});

// Helper function to get suggested times
function getSuggestedTimes(date) {
    const times = ['09:00', '09:30', '10:00', '14:00', '14:30', '15:00'];
    // In production, filter based on availability
    return times.slice(0, 3);
}

module.exports = router;
