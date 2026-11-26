
import mongoose from "mongoose";

export interface Iuser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobile?: string;
  role: "user" | "deliveryBoy" | "admin";
  image?: string;

  location?: {
    type: "Point";
    coordinates: number[];
  };

  socketId: string | null;
  isOnline: boolean;
}

const userSchema = new mongoose.Schema<Iuser>(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true, trim: true },
    password: { type: String, required: false },
    mobile: { type: String, required: false },

    role: {
      type: String,
      enum: ["user", "deliveryBoy", "admin"],
      default: "user",
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number],
        default: [0, 0]
      }
    },

    socketId: {
      type: String,
      default: null
    },

    isOnline: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

userSchema.index({ location: "2dsphere" });

const User =
  (mongoose.models.User as mongoose.Model<Iuser>) ||
  mongoose.model<Iuser>("User", userSchema);

export default User;
