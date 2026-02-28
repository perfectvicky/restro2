/**
 * S.S Restro - WebSocket Handler
 * Real-time communication with clients
 */

// Store connected clients
const clients = new Map();
let broadcastCallback = null;

/**
 * Setup WebSocket server
 * @param {WebSocketServer} wss - The WebSocket server instance
 */
function setupWebSocket(wss) {
    console.log('Setting up WebSocket server...');

    wss.on('connection', (ws, req) => {
        const clientId = generateClientId();
        const clientInfo = {
            id: clientId,
            ws,
            type: 'customer',
            connectedAt: new Date()
        };
        
        clients.set(clientId, clientInfo);
        console.log(`Client connected: ${clientId}`);

        // Send welcome message
        sendToClient(ws, {
            type: 'connected',
            clientId,
            message: 'Connected to S.S Restro'
        });

        // Handle incoming messages
        ws.on('message', (message) => {
            try {
                const data = JSON.parse(message);
                handleMessage(clientId, data);
            } catch (err) {
                console.error('Error parsing message:', err);
            }
        });

        // Handle client disconnect
        ws.on('close', () => {
            const client = clients.get(clientId);
            if (client) {
                console.log(`Client disconnected: ${clientId}`);
                clients.delete(clientId);
            }
        });

        // Handle errors
        ws.on('error', (err) => {
            console.error(`WebSocket error for client ${clientId}:`, err);
            clients.delete(clientId);
        });
    });

    // Broadcast to all connected clients
    broadcastCallback = (data) => {
        const message = JSON.stringify(data);
        clients.forEach((client) => {
            if (client.ws.readyState === 1) { // WebSocket.OPEN
                client.ws.send(message);
            }
        });
    };

    console.log('WebSocket server ready');
}

/**
 * Handle incoming WebSocket messages
 * @param {string} clientId - The client ID
 * @param {Object} data - The message data
 */
function handleMessage(clientId, data) {
    const client = clients.get(clientId);
    if (!client) return;

    console.log(`Message from ${clientId}:`, data.type);

    switch (data.type) {
        case 'identify':
            client.type = data.clientType || 'customer';
            sendToClient(client.ws, {
                type: 'identified',
                clientType: client.type
            });
            break;

        case 'get_menu':
            // Menu is fetched via REST API, but we can notify about updates
            sendToClient(client.ws, {
                type: 'menu_data',
                message: 'Use REST API for menu data'
            });
            break;

        case 'place_order':
            handleOrder(client, data);
            break;

        case 'make_reservation':
            handleReservation(client, data);
            break;

        case 'chat_message':
            handleChatMessage(client, data);
            break;

        case 'subscribe':
            client.subscriptions = data.subscriptions || [];
            break;

        case 'ping':
            sendToClient(client.ws, { type: 'pong' });
            break;

        default:
            console.log(`Unknown message type: ${data.type}`);
    }
}

/**
 * Handle order placement
 */
function handleOrder(client, data) {
    // In production, this would save to database and notify kitchen
    const order = data.order;
    
    // Confirm order received
    sendToClient(client.ws, {
        type: 'order_confirmed',
        orderNumber: order.orderNumber || `SSR-${Date.now()}`,
        estimatedTime: 20
    });

    // Broadcast to staff (in production)
    broadcastToType('staff', {
        type: 'new_order',
        order
    });
}

/**
 * Handle reservation request
 */
function handleReservation(client, data) {
    const reservation = data.reservation;
    
    // Confirm reservation
    sendToClient(client.ws, {
        type: 'reservation_confirmed',
        reservation: {
            ...reservation,
            status: 'confirmed',
            tableNumber: Math.floor(Math.random() * 10) + 1
        }
    });

    // Notify staff
    broadcastToType('staff', {
        type: 'new_reservation',
        reservation
    });
}

/**
 * Handle chat messages
 */
function handleChatMessage(client, data) {
    // In production, this would go to staff dashboard
    const message = data.message;
    
    // Echo back to confirm
    sendToClient(client.ws, {
        type: 'chat_received',
        message: 'Message received'
    });

    // Broadcast to staff
    broadcastToType('staff', {
        type: 'chat_from_customer',
        clientId: client.id,
        message
    });
}

/**
 * Send message to a specific client
 */
function sendToClient(ws, data) {
    if (ws.readyState === 1) {
        ws.send(JSON.stringify(data));
    }
}

/**
 * Broadcast to clients of a specific type
 */
function broadcastToType(type, data) {
    clients.forEach((client) => {
        if (client.type === type) {
            sendToClient(client.ws, data);
        }
    });
}

/**
 * Broadcast to all connected clients
 */
function broadcast(data) {
    if (broadcastCallback) {
        broadcastCallback(data);
    }
}

/**
 * Generate unique client ID
 */
function generateClientId() {
    return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get connected clients count
 */
function getClientCount() {
    return clients.size;
}

/**
 * Get clients by type
 */
function getClientsByType(type) {
    const result = [];
    clients.forEach((client) => {
        if (client.type === type) {
            result.push(client);
        }
    });
    return result;
}

module.exports = {
    setupWebSocket,
    broadcast,
    broadcastToType,
    sendToClient,
    getClientCount,
    getClientsByType
};
