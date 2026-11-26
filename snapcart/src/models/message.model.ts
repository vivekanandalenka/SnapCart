
import mongoose from "mongoose";

export interface IMessage {
    _id?: mongoose.Types.ObjectId;
    roomId: mongoose.Types.ObjectId;
    text: string;
    senderId: mongoose.Types.ObjectId;
    time: string;
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new mongoose.Schema<IMessage>(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
        },

        text: {
            type: String,
            required: true,
        },

        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        time: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent Mongoose OverwriteModelError during Next.js hot reload
const Message =
    mongoose.models.message ||
    mongoose.model("message", messageSchema);

export default Message;
