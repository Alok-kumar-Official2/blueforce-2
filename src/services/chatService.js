import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config/api';
import { getToken } from '../utils/secureStore';

class ChatService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.messageCallbacks = [];
    this.statusCallbacks = [];
  }

  async connect() {
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Replace http/https with ws/wss for WebSocket connection
      const socketUrl = API_BASE_URL.replace(/^https?/, 'ws');
      
      this.socket = io(socketUrl, {
        auth: {
          token: token
        },
        transports: ['websocket'],
        upgrade: false
      });

      this.setupEventListeners();
      
      return new Promise((resolve, reject) => {
        this.socket.on('connect', () => {
          this.connected = true;
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          this.connected = false;
          reject(error);
        });

        // Set timeout for connection
        setTimeout(() => {
          if (!this.connected) {
            reject(new Error('Connection timeout'));
          }
        }, 10000);
      });
    } catch (error) {
      throw error;
    }
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Handle incoming messages
    this.socket.on('new_message', (message) => {
      this.messageCallbacks.forEach(callback => callback(message));
    });

    // Handle message status updates (delivered, read)
    this.socket.on('message_status', (status) => {
      this.statusCallbacks.forEach(callback => callback(status));
    });

    // Handle typing indicators
    this.socket.on('user_typing', (data) => {
      // Handle typing indicator
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
    });
  }

  // Send a message
  sendMessage(conversationId, message) {
    if (!this.socket || !this.connected) {
      throw new Error('Not connected to chat server');
    }

    const messageData = {
      conversation_id: conversationId,
      message: message.text,
      type: message.type || 'text',
      attachment_url: message.attachment_url || null,
      attachment_type: message.attachment_type || null
    };

    this.socket.emit('send_message', messageData);
  }

  // Join a conversation
  joinConversation(conversationId) {
    if (!this.socket || !this.connected) {
      throw new Error('Not connected to chat server');
    }

    this.socket.emit('join_conversation', { conversation_id: conversationId });
  }

  // Leave a conversation
  leaveConversation(conversationId) {
    if (!this.socket || !this.connected) {
      throw new Error('Not connected to chat server');
    }

    this.socket.emit('leave_conversation', { conversation_id: conversationId });
  }

  // Mark messages as read
  markAsRead(conversationId, messageIds) {
    if (!this.socket || !this.connected) {
      throw new Error('Not connected to chat server');
    }

    this.socket.emit('mark_as_read', {
      conversation_id: conversationId,
      message_ids: messageIds
    });
  }

  // Send typing indicator
  sendTyping(conversationId, isTyping) {
    if (!this.socket || !this.connected) {
      return;
    }

    this.socket.emit('typing', {
      conversation_id: conversationId,
      is_typing: isTyping
    });
  }

  // Subscribe to new messages
  onMessage(callback) {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
    };
  }

  // Subscribe to message status updates
  onMessageStatus(callback) {
    this.statusCallbacks.push(callback);
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter(cb => cb !== callback);
    };
  }

  // Disconnect from chat
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
    this.messageCallbacks = [];
    this.statusCallbacks = [];
  }

  // Get connection status
  isConnected() {
    return this.connected;
  }
}

// Export singleton instance
export const chatService = new ChatService();
export default chatService;