import mongoose, { BooleanSchemaDefinition } from "mongoose";

export interface IOrder{
    _id?:mongoose.Types.ObjectId
    user:mongoose.Types.ObjectId
    items:[
        {
            grocery:mongoose.Types.ObjectId,
            name:String,
            price:String,
            unit:String,
            image:String,
            quantity:number
        }
    ],
    isPaid:boolean,
    totalAmount:Number,
    paymentMethod:"cod" | "online",
    address:{
        fullName:String,
        mobile:String,
        city:String,
        state:String,
        pincode:String,
        fullAdress:String
        latitude:number,
        longitude:number
    }
    assignment?:mongoose.Types.ObjectId
    assignedDeliveryBoy?:mongoose.Types.ObjectId
    status:"pending" | "out of delivery" | "delivered",
    createdAt?:Date
    updateAt?:Date
    deliveryOtp:string | null
    deliveryOtpVerification:Boolean
    deliveredAt:Date
}

const orderSchema=new mongoose.Schema<IOrder>({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    items:[
        {
            grocery:{
                type:mongoose.Types.ObjectId,
                ref:"Grocery",
                required:true
            },
            name:String,
            price:String,
            unit:String,
            image:String,
            quantity:Number
        }
    ],
    paymentMethod:{
        type:String,
        enum:["cod","online"],
        default:"cod"
    },
    isPaid:{
        type:Boolean,
        default:false
    },
    totalAmount:Number,

    address:{
        fullName:String,
        mobile:String,
        city:String,
        state:String,
        pincode:String,
        fullAdress:String,
        latitude:Number,
        longitude:Number

    },
     assignment:{
     type:mongoose.Schema.Types.ObjectId,
        ref:"DeliveryAssignment",
        default:null
},
    assignedDeliveryBoy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
   status: {
    type: String,
    enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "out for delivery",
        "delivered",
        "cancelled"
    ],
    default: "pending"
},
deliveryOtp:{
    type:String,
    default:null
},
deliveryOtpVerification:{
    type:Boolean,
    default:null
},
deliveredAt:{
type:Date
}

},{timestamps:true})

const Order =
    mongoose.models.Order ||
    mongoose.model("Order", orderSchema);

export default Order;