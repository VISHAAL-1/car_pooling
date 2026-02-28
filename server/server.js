const http = require('http');
const { Server } = require("socket.io");
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middlewares/errorMiddleware');
const authRoutes = require('./src/routes/authRoutes');
const tripGroupRoutes = require('./src/routes/tripGroupRoutes');
const chatRoutes = require('./src/routes/chatRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const feedbackRoutes = require('./src/routes/feedbackRoutes');
const userRoutes = require('./src/routes/userRoutes');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Seed Admin Users
const seedAdmins = require('./src/utils/seedAdmins');
seedAdmins();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tripgroups', tripGroupRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reports', reportRoutes); // Using imported const
app.use('/api/admin', adminRoutes); // Using imported const
app.use('/api/users', userRoutes); // Using imported const
app.use('/api/feedback', feedbackRoutes); // New route


// Basic Route
app.get('/', (req, res) => {
    res.send('College Car Pool API is running...');
});

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    socket.on('join_room', (data) => {
        socket.join(data);
        console.log(`User with ID: ${socket.id} joined room: ${data}`);
    });

    socket.on('send_message', (data) => {
        socket.to(data.room).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
    });
});

server.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
