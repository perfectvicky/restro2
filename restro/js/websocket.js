/**
 * S.S Restro - WebSocket Client
 * Handles real-time communication with the server
 */

(function() {
    'use strict';

    let ws = null;
    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;
    const reconnectDelay = 3000;

    // Initialize WebSocket connection
    function init() {
        connect();
        setupEventListeners();
    }

    function connect() {
        // Check if WebSocket is supported
        if (typeof WebSocket === 'undefined') {
            console.warn('WebSocket is not supported in this browser');
            return;
        }

        try {
            // Connect to WebSocket server
            const wsUrl = 'ws://localhost:3000';
            ws = new WebSocket(wsUrl);

            ws.onopen = handleOpen;
            ws.onclose = handleClose;
            ws.onerror = handleError;
            ws.onmessage = handleMessage;
        } catch (e) {
            console.log('WebSocket connection failed:', e.message);
            // Continue without WebSocket - app will work in offline mode
        }
    }

    function handleOpen(event) {
        console.log('WebSocket connected successfully');
        reconnectAttempts = 0;

        // Send authentication/identification
        send({
            type: 'identify',
            clientType: 'customer'
        });

        // Request current menu
        send({
            type: 'get_menu'
        });
    }

    function handleClose(event) {
        console.log('WebSocket disconnected');

        // Attempt to reconnect
        if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts++;
            console.log(`Reconnecting... Attempt ${reconnectAttempts}/${maxReconnectAttempts}`);
            setTimeout(connect, reconnectDelay);
        }
    }

    function handleError(error) {
        console.log('WebSocket error:', error);
    }

    function handleMessage(event) {
        try {
            const data = JSON.parse(event.data);
            console.log('Received:', data);

            switch (data.type) {
                case 'menu_update':
                    handleMenuUpdate(data);
                    break;
                case 'order_status':
                    handleOrderStatus(data);
                    break;
                case 'chat_message':
                    handleChatMessage(data);
                    break;
                case 'notification':
                    handleNotification(data);
                    break;
                case 'reservation_confirmed':
                    handleReservationConfirmed(data);
                    break;
                case 'error':
                    handleErrorMessage(data);
                    break;
                default:
                    console.log('Unknown message type:', data.type);
            }
        } catch (e) {
            console.error('Error parsing WebSocket message:', e);
        }
    }

    function handleMenuUpdate(data) {
        // Dispatch custom event for menu update
        const event = new CustomEvent('menuUpdated', { detail: data });
        window.dispatchEvent(event);

        // Show notification if user is on menu page
        if (document.querySelector('#menu')) {
            showToast('Menu has been updated!');
        }
    }

    function handleOrderStatus(data) {
        // Update order tracking UI
        const event = new CustomEvent('orderStatusChanged', { detail: data });
        window.dispatchEvent(event);
    }

    function handleChatMessage(data) {
        // Add message to chat
        const event = new CustomEvent('chatMessageReceived', { detail: data });
        window.dispatchEvent(event);
    }

    function handleNotification(data) {
        // Show browser notification if permitted
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('S.S Restro', {
                body: data.message,
                icon: '/media/logo.png'
            });
        }

        // Also show in-app toast
        showToast(data.message);
    }

    function handleReservationConfirmed(data) {
        const event = new CustomEvent('reservationConfirmed', { detail: data });
        window.dispatchEvent(event);
    }

    function handleErrorMessage(data) {
        showToast(data.message, 'error');
    }

    // Send message through WebSocket
    function send(data) {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        } else {
            console.warn('WebSocket is not connected');
        }
    }

    // Public API
    window.WebSocketClient = {
        // Send order
        sendOrder: function(order) {
            send({
                type: 'place_order',
                order: order
            });
        },

        // Send reservation
        sendReservation: function(reservation) {
            send({
                type: 'make_reservation',
                reservation: reservation
            });
        },

        // Send chat message
        sendChatMessage: function(message) {
            send({
                type: 'chat_message',
                message: message
            });
        },

        // Request menu
        requestMenu: function() {
            send({
                type: 'get_menu'
            });
        },

        // Subscribe to notifications
        subscribeToNotifications: function() {
            send({
                type: 'subscribe',
                notifications: true
            });
        },

        // Get connection status
        isConnected: function() {
            return ws && ws.readyState === WebSocket.OPEN;
        }
    };

    // Toast notification system
    function showToast(message, type = 'info') {
        // Remove existing toasts
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        // Create toast
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        toast.innerHTML = `
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;

        // Add styles
        toast.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'error' ? '#ff4444' : 'var(--bg-card)'};
            color: var(--text-primary);
            padding: 1rem 1.5rem;
            border-radius: 10px;
            border-left: 4px solid ${type === 'error' ? '#ff4444' : 'var(--neon-orange)'};
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 1rem;
            animation: slideIn 0.3s ease;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        `;

        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        });

        document.body.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOut 0.3s ease forwards';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }

    // Request notification permission
    function requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    // Setup event listeners
    function setupEventListeners() {
        // Request notification permission on load
        requestNotificationPermission();

        // Handle online/offline
        window.addEventListener('online', () => {
            console.log('Back online - reconnecting WebSocket');
            connect();
        });

        window.addEventListener('offline', () => {
            console.log('Gone offline');
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
