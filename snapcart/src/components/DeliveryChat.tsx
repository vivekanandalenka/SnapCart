
"use client";

import { getSocket } from "@/lib/socket";
import axios from "axios";
import { Loader, Loader2, Send, Sparkle } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

type IMessage = {
    _id?: string;
    roomId: string;
    senderId: string;
    text: string;
    time: string;
};

type Props = {
    orderId: string;
    deliveryBoyId: string;
};

function DeliveryChat({ orderId, deliveryBoyId }: Props) {
    const [newMessage, setNewMessage] = useState("");
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [suggestionLoading, setSuggestionLoading] = useState(false);
    const [messageLoading, setMessageLoading] = useState(false);
    const [loading,setLoading]=useState(false)

    const chatEndRef = useRef<HTMLDivElement>(null);

    // Join room and receive messages
    useEffect(() => {
        if (!orderId) return;

        const socket = getSocket();

        const handleNewMessage = (message: IMessage) => {
            if (String(message.roomId) !== String(orderId)) {
                return;
            }

            setMessages((prev) => {
                const alreadyExists = prev.some(
                    (item) =>
                        item._id &&
                        message._id &&
                        String(item._id) === String(message._id)
                );

                if (alreadyExists) return prev;

                return [...prev, message];
            });
        };

        socket.on("send-message", handleNewMessage);
        socket.emit("join-room", orderId);

        return () => {
            socket.off("send-message", handleNewMessage);
            socket.emit("leave-room", orderId);
        };
    }, [orderId]);

    // Fetch previous messages
    useEffect(() => {
        if (!orderId) return;

        const getAllMessages = async () => {
            setMessageLoading(true);

            try {
                const result = await axios.post(
                    "/api/chat/messages",
                    {
                        roomId: orderId,
                    }
                );

                console.log("Messages API response:", result.data);

                const fetchedMessages = Array.isArray(result.data)
                    ? result.data
                    : result.data?.messages || [];

                if (Array.isArray(fetchedMessages)) {
                    setMessages(fetchedMessages);
                }
            } catch (error) {
                console.log("Failed to fetch messages:", error);
            } finally {
                setMessageLoading(false);
            }
        };

        getAllMessages();
    }, [orderId]);

    // Auto-scroll to latest message
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages]);

    // Send message
    const sendMsg = () => {
        if (!newMessage.trim()) return;
        if (!orderId || !deliveryBoyId) return;

        const socket = getSocket();

        const message: IMessage = {
            roomId: orderId,
            text: newMessage.trim(),
            senderId: deliveryBoyId,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
        };

        console.log("Sending message:", message);

        socket.emit("send-message", message);

        setNewMessage("");
    };

    // Get AI quick reply suggestions
    const getSuggestion = async () => {
        setLoading(true)
        try {
            const lastMessage = messages
                .filter(
                    (m) =>
                        String(m.senderId) !== String(deliveryBoyId)
                )
                .at(-1);

            if (!lastMessage?.text) {
                setSuggestions([
                    "Your order is on the way.",
                    "I will reach you shortly.",
                    "Thank you for your patience.",
                ]);
                return;
            }

            setSuggestionLoading(true);

            const result = await axios.post(
                "/api/chat/ai-suggestions",
                {
                    message: lastMessage.text,

                    // IMPORTANT: Match the API prompt's role value
                    role: "delivery_boy",
                }
            );

            console.log("AI suggestions response:", result.data);

            const newSuggestions =
                Array.isArray(result.data)
                    ? result.data
                    : result.data?.suggestions ||
                      result.data?.data?.suggestions ||
                      [];

            if (Array.isArray(newSuggestions)) {
                setSuggestions(
                    newSuggestions.filter(
                        (item): item is string =>
                            typeof item === "string"
                    )
                );
            }
            setLoading(false)
        } catch (error) {
            console.log("AI suggestion error:", error);
            setLoading(false)

            if (axios.isAxiosError(error)) {
                console.log(
                    "AI API response error:",
                    error.response?.data
                );
            }
        } finally {
            setSuggestionLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-3xl shadow-lg border p-4 h-[430px] flex flex-col">

            {/* Quick Replies */}
            <div className="flex justify-between items-center mb-3">
                <span className="font-semibold text-gray-700 text-sm">
                    Quick Replies
                </span>

                <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                
                    onClick={getSuggestion}
                    disabled={loading}
                    className="px-3 py-1 text-xs flex items-center gap-1 bg-purple-100 text-purple-700 rounded-full shadow-sm border border-purple-200 disabled:opacity-50"
                >
                    <Sparkle size={14} />
                    {loading?<Loader className="w-5 h-5 animate-spin"/>
                        : "AI Suggest"}
                </motion.button>
            </div>

            {/* Suggestion buttons */}
            <div className="flex gap-2 flex-wrap mb-3">
                {suggestions.map((s, i) => (
                    <motion.button
                        type="button"
                        key={`${s}-${i}`}
                        whileTap={{ scale: 0.92 }}
                        className="px-3 py-1 text-xs bg-green-50 border border-green-200 cursor-pointer text-green-700 rounded-full"
                        onClick={() => setNewMessage(s)}
                    >
                        {s}
                    </motion.button>
                ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-2 space-y-3">

                {messageLoading && (
                    <p className="text-center text-gray-400 text-sm">
                        Loading messages...
                    </p>
                )}

                {!messageLoading && messages.length === 0 && (
                    <p className="text-center text-gray-400 text-sm">
                        No messages yet. Start chatting!
                    </p>
                )}

                {messages.map((msg, index) => {
                    const isMine =
                        String(msg.senderId) ===
                        String(deliveryBoyId);

                    return (
                        <motion.div
                            key={msg._id?.toString() || index}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`flex ${
                                isMine
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`px-4 py-2 max-w-[75%] rounded-2xl shadow ${
                                    isMine
                                        ? "bg-green-600 text-white rounded-br-none"
                                        : "bg-gray-100 text-gray-800 rounded-bl-none"
                                }`}
                            >
                                <p className="break-words">
                                    {msg.text}
                                </p>

                                <p className="text-xs mt-1 text-right opacity-70">
                                    {msg.time}
                                </p>
                            </div>
                        </motion.div>
                    );
                })}

                <div ref={chatEndRef} />
            </div>

            {/* Message Input */}
            <div className="flex gap-2 mt-3 border-t pt-3">
                <input
                    type="text"
                    placeholder="Type a Message..."
                    className="flex-1 min-w-0 bg-gray-100 px-4 py-2 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    value={newMessage}
                    onChange={(e) =>
                        setNewMessage(e.target.value)
                    }
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            sendMsg();
                        }
                    }}
                />

                <button
                    type="button"
                    className="bg-green-600 hover:bg-green-700 p-3 rounded-xl text-white"
                    onClick={sendMsg}
                    disabled={!deliveryBoyId || !orderId}
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
}

export default DeliveryChat;
