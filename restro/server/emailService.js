/**
 * S.S Restro - Email Service
 * Handles sending order confirmation emails
 */

const nodemailer = require('nodemailer');

// Create transporter (configure with your email provider)
let transporter = null;

// Initialize email transporter
function initTransporter() {
    // For Gmail, use App Password
    // For other providers, configure accordingly
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'vksaini8890236096@gmail.com',
            pass: process.env.EMAIL_PASS || 'your-gmail-app-password'
        }
    });
}

/**
 * Send order confirmation email
 * @param {Object} order - Order details
 * @param {string} customerEmail - Customer's email address
 */
async function sendOrderConfirmation(order, customerEmail) {
    if (!transporter) {
        initTransporter();
    }

    const itemsList = order.items.map(item => 
        `• ${item.name} x${item.quantity} - ₹${item.price * item.quantity}`
    ).join('\n');

    const mailOptions = {
        from: '"S.S Restro" <noreply@ssrestro.com>',
        to: customerEmail,
        subject: `Order Confirmed - ${order.orderNumber} | S.S Restro`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0a0a0a; color: #f5e6d3; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #151515; border-radius: 15px; padding: 30px; border: 1px solid #2c1810; }
        .header { text-align: center; border-bottom: 2px solid #ff6b35; padding-bottom: 20px; margin-bottom: 20px; }
        .logo { font-family: 'Arial Black', sans-serif; font-size: 28px; background: linear-gradient(135deg, #ff6b35, #ffd700); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .order-number { background: #2c1810; padding: 10px 20px; border-radius: 25px; display: inline-block; margin: 10px 0; }
        .items { background: #1a1a1a; padding: 15px; border-radius: 10px; margin: 15px 0; }
        .total { font-size: 24px; font-weight: bold; color: #ffd700; text-align: center; padding: 15px; background: #2c1810; border-radius: 10px; }
        .status { display: inline-block; background: #ff6b35; color: #1a0f0a; padding: 8px 16px; border-radius: 20px; font-weight: bold; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">☕ S.S Restro</div>
            <p>Thank you for your order!</p>
        </div>
        
        <p>Dear <strong>${order.customerName}</strong>,</p>
        
        <p>Your order has been confirmed and is being prepared with care!</p>
        
        <div class="order-number">
            <strong>Order #${order.orderNumber}</strong>
        </div>
        
        <p>Status: <span class="status">${order.status.toUpperCase()}</span></p>
        
        <div class="items">
            <h3>Order Details:</h3>
            <p>${itemsList}</p>
        </div>
        
        <div class="total">
            Total: ₹${order.total}
        </div>
        
        <p><strong>Estimated Time:</strong> ${order.estimatedTime || 20} minutes</p>
        
        <p>We'll notify you when your order is ready!</p>
        
        <div class="footer">
            <p>S.S Restro | Udaipur Wati, Rajasthan</p>
            <p>This is an automated email. Please do not reply.</p>
        </div>
    </div>
</body>
</html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Order confirmation email sent to ${customerEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error.message);
        return false;
    }
}

/**
 * Send reservation confirmation email
 * @param {Object} reservation - Reservation details
 * @param {string} customerEmail - Customer's email address
 */
async function sendReservationConfirmation(reservation, customerEmail) {
    if (!transporter) {
        initTransporter();
    }

    const mailOptions = {
        from: '"S.S Restro" <noreply@ssrestro.com>',
        to: customerEmail,
        subject: `Reservation Confirmed - ${reservation._id} | S.S Restro`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0a0a0a; color: #f5e6d3; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #151515; border-radius: 15px; padding: 30px; border: 1px solid #2c1810; }
        .header { text-align: center; border-bottom: 2px solid #ff6b35; padding-bottom: 20px; margin-bottom: 20px; }
        .logo { font-family: 'Arial Black', sans-serif; font-size: 28px; background: linear-gradient(135deg, #ff6b35, #ffd700); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .details { background: #1a1a1a; padding: 15px; border-radius: 10px; margin: 15px 0; }
        .table-number { font-size: 24px; font-weight: bold; color: #ffd700; text-align: center; padding: 15px; background: #2c1810; border-radius: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">☕ S.S Restro</div>
            <p>Your table is reserved!</p>
        </div>
        
        <p>Dear <strong>${reservation.name}</strong>,</p>
        
        <p>Your reservation has been confirmed!</p>
        
        <div class="details">
            <p><strong>Date:</strong> ${new Date(reservation.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${reservation.time}</p>
            <p><strong>Guests:</strong> ${reservation.guests} people</p>
        </div>
        
        <div class="table-number">
            Table #${reservation.tableNumber}
        </div>
        
        ${reservation.specialRequests ? `<p><strong>Special Requests:</strong> ${reservation.specialRequests}</p>` : ''}
        
        <p>We look forward to serving you!</p>
        
        <div class="footer">
            <p>S.S Restro | Udaipur Wati, Rajasthan</p>
        </div>
    </div>
</body>
</html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Reservation confirmation email sent to ${customerEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error.message);
        return false;
    }
}

/**
 * Send order notification to admin (your email)
 * @param {Object} order - Order details
 */
async function sendOrderNotificationToAdmin(order) {
    if (!transporter) {
        initTransporter();
    }

    // Use admin email from environment or default to your email
    const adminEmail = process.env.ADMIN_EMAIL || 'vksaini8890236096@gmail.com';
    
    const itemsList = order.items.map(item => 
        `• ${item.name} x${item.quantity} - ₹${item.price * item.quantity}`
    ).join('\n');

    const mailOptions = {
        from: '"S.S Restro System" <noreply@ssrestro.com>',
        to: adminEmail,
        subject: `🛒 New Order Received - ${order.orderNumber} | S.S Restro`,
        html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0a0a0a; color: #f5e6d3; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #151515; border-radius: 15px; padding: 30px; border: 1px solid #ff6b35; }
        .header { text-align: center; border-bottom: 2px solid #ff6b35; padding-bottom: 20px; margin-bottom: 20px; }
        .urgent { background: #ff6b35; color: #1a0f0a; padding: 10px; border-radius: 5px; text-align: center; font-weight: bold; }
        .order-number { font-size: 20px; font-weight: bold; color: #ffd700; }
        .items { background: #1a1a1a; padding: 15px; border-radius: 10px; margin: 15px 0; }
        .total { font-size: 24px; font-weight: bold; color: #ffd700; text-align: center; padding: 15px; background: #2c1810; border-radius: 10px; }
        .customer-info { background: #2c1810; padding: 15px; border-radius: 10px; margin: 15px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>☕ New Order Received!</h1>
        </div>
        
        <div class="urgent">NEW ORDER - ACTION REQUIRED</div>
        
        <p class="order-number">Order #${order.orderNumber}</p>
        
        <div class="customer-info">
            <h3>Customer Details:</h3>
            <p><strong>Name:</strong> ${order.customerName}</p>
            <p><strong>Phone:</strong> ${order.customerPhone || 'Not provided'}</p>
            <p><strong>Email:</strong> ${order.customerEmail || 'Not provided'}</p>
            <p><strong>Order Type:</strong> ${order.orderType || 'Dine-in'}</p>
        </div>
        
        <div class="items">
            <h3>Order Items:</h3>
            <p>${itemsList}</p>
        </div>
        
        <div class="total">
            Total: ₹${order.total}
        </div>
        
        <p><strong>Status:</strong> ${order.status}</p>
        
        <p>Please prepare this order as soon as possible!</p>
    </div>
</body>
</html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Order notification sent to admin: ${adminEmail}`);
        return true;
    } catch (error) {
        console.error('Error sending admin notification:', error.message);
        return false;
    }
}

module.exports = {
    sendOrderConfirmation,
    sendReservationConfirmation,
    sendOrderNotificationToAdmin,
    initTransporter
};
