
import express from "express";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import axios from "axios";

dotenv.config();

const app = express();
app.use(express.json());

const server = http.createServer(app);
const port = process.env.PORT || 5000;

const io = new Server(server, {
    cors: {
        origin: process.env.NEXT_BASE_URL,
        methods: ["GET", "POST"],
    },
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User identity
    socket.on("identity", async (userId) => {
        try {
            await axios.post(
                `${process.env.NEXT_BASE_URL}/api/socket/connect`,
                {
                    userId,
                    socketId: socket.id,
                }
            );
        } catch (error) {
            console.log("Identity API error:", error.message);
        }
    });

    // Delivery boy location
    socket.on(
        "update-location",
        async ({ userId, latitude, longitude }) => {
            try {
                const location = {
                    type: "Point",
                    coordinates: [longitude, latitude],
                };

                await axios.post(
                    `${process.env.NEXT_BASE_URL}/api/socket/update-location`,
                    {
                        userId,
                        location,
                    }
                );

                io.emit("update-deliveryBoy-location", {
                    userId,
                    location,
                });
            } catch (error) {
                console.log("Location update error:", error.message);
            }
        }
    );

    // Join chat room
    socket.on("join-room", (roomId) => {
        socket.join(roomId);

        console.log("Joined chat room:", roomId);
    });

    // Leave chat room
    socket.on("leave-room", (roomId) => {
        socket.leave(roomId);

        console.log("Left chat room:", roomId);
    });

    // Send chat message
    socket.on("send-message", async (message) => {
        try {
            console.log("Received message:", message);

            // Save message in database
            await axios.post(
                `${process.env.NEXT_BASE_URL}/api/chat/save`,
                message
            );

            // Broadcast message to everyone in this room
            io.to(message.roomId).emit(
                "receive-message",
                message
            );

            console.log("Message broadcasted successfully");
        } catch (error) {
            console.log(
                "Send message error:",
                error.message
            );
        }
    });

    // Disconnect
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// Notify users
app.post("/notify", (req, res) => {
    const { event, data, socketId } = req.body;

    if (socketId) {
        io.to(socketId).emit(event, data);
    } else {
        io.emit(event, data);
    }

    return res.status(200).json({
        success: true,
    });
});

server.listen(port, () => {
    console.log("Socket server started at", port);
});
