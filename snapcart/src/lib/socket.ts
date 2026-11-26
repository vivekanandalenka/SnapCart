import {io, Socket} from "socket.io-client";

let socket: Socket | null = null;

export const getSocket = () => {
    if (!socket) {
        socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER);

        socket.on("connect", () => {
            console.log("Connected to socket server:", socket?.id);
        });

        socket.on("connect_error", (error) => {
            console.log("Socket connection error:", error.message);
        });
    }

    return socket;
};