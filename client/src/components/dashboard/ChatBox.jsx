import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import api from '../../services/api';
import { Send, MessageSquare } from 'lucide-react';

const SOCKET_SERVER_URL = 'http://localhost:5000';

const ChatBox = ({ groupId, currentUserId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Initialize Socket & Fetch history
    useEffect(() => {
        const newSocket = io(SOCKET_SERVER_URL);
        setSocket(newSocket);

        // Fetch old messages
        const fetchMessages = async () => {
            try {
                const { data } = await api.get(`/chat/${groupId}`);
                setMessages(data);
            } catch (err) {
                console.error("Failed to load messages", err);
            }
        };

        fetchMessages();

        newSocket.emit('join_room', groupId);

        newSocket.on('receive_message', (message) => {
            setMessages((prev) => [...prev, message]);
        });

        return () => {
            newSocket.disconnect();
        };
    }, [groupId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            // Save to DB
            const { data } = await api.post('/chat', {
                tripGroupId: groupId,
                text: newMessage
            });

            // Emit to others via Socket
            socket.emit('send_message', {
                ...data, // includes populated sender
                room: groupId
            });

            // Add to own UI
            setMessages((prev) => [...prev, data]);
            setNewMessage('');
        } catch (err) {
            console.error('Failed to send message', err);
        }
    };

    return (
        <div className="flex flex-col h-[400px] bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-sm">
            {/* Header */}
            <div className="bg-[var(--color-surface-hover)] p-3 border-b border-[var(--color-border)] flex items-center shadow-sm z-10">
                <MessageSquare className="w-4 h-4 text-blue-600 dark:text-[#00f0ff] mr-2" />
                <h3 className="text-sm font-semibold text-[var(--color-text-main)]">Group Chat</h3>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500 text-xs italic">
                        No messages yet. Say hi!
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.sender?._id === currentUserId;
                        return (
                            <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                <span className="text-[10px] text-[var(--color-text-muted)] mb-1 ml-1 font-medium">
                                    {isMe ? 'You' : msg.sender?.name || 'Unknown'}
                                </span>
                                <div
                                    className={`px-3 py-2 rounded-2xl max-w-[85%] text-sm shadow-sm ${isMe
                                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 dark:to-[#00f0ff] text-white rounded-br-none'
                                        : 'bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[var(--color-text-main)] rounded-bl-none'
                                        }`}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-[var(--color-surface-hover)] border-t border-[var(--color-border)] z-10">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-[var(--color-surface)] text-[var(--color-text-main)] text-sm rounded-lg px-3 py-2 border border-[var(--color-border)] focus:border-blue-500/50 dark:focus:border-[#00f0ff]/50 focus:ring-1 focus:ring-blue-500/50 dark:focus:ring-[#00f0ff]/50 outline-none transition-all shadow-inner"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="bg-blue-100 dark:bg-[#00f0ff]/20 text-blue-600 dark:text-[#00f0ff] hover:bg-blue-200 dark:hover:bg-[#00f0ff]/30 p-2 rounded-lg transition-colors disabled:opacity-50 border border-blue-200 dark:border-[#00f0ff]/50 shadow-sm"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatBox;
