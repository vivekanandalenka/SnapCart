
"use client";

import React, { useState } from "react";
import axios from "axios";
import {
    Package,
    User,
    Phone,
    MapPin,
    CreditCard,
    Eye,
    EyeOff,
    UserCheck
} from "lucide-react";
import mongoose from "mongoose";
import { Iuser } from "@/models/user.model";

interface AdminOrderCartProps {
    order: any;
    onStatusChange: (orderId: string, status: string) => void;
}

const statusOptions = [
    "pending",
    "confirmed",
    "out for delivery",
    "delivered",
    "cancelled"
];

export interface IOrder {
    _id?: mongoose.Types.ObjectId;
    user: mongoose.Types.ObjectId;
    items: [
        {
            grocery: mongoose.Types.ObjectId;
            name: String;
            price: String;
            unit: String;
            image: String;
            quantity: number;
        }
    ];
    isPaid: boolean;
    totalAmount: Number;
    paymentMethod: "cod" | "online";
    address: {
        fullName: String;
        mobile: String;
        city: String;
        state: String;
        pincode: String;
        fullAdress: String;
        latitude: number;
        longitude: number;
    };
    assignment?: mongoose.Types.ObjectId;
    assignedDeliveryBoy?: Iuser;
    status: "pending" | "out of delivery" | "delivered";
    createdAt?: Date;
    updateAt?: Date;
}

function AdminOrderCart({
    order,
    onStatusChange
}: AdminOrderCartProps) {

    const [showItems, setShowItems] = useState(false);

    const customer = order.user || {};
    const address = order.address || {};
    const status = (order.status || "pending").toLowerCase();
    const paymentPaid = order.isPaid === true;

    const isDelivered = status === "delivered";

    const updateStatus = async (orderId: string, status: string) => {
        try {
            const result = await axios.post(
                `/api/admin/update-order-status/${orderId}`,
                { status }
            );

            console.log("Status updated:", result.data);

            onStatusChange(orderId, status);

        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log("API Error Status:", error.response?.status);
                console.log("API Error Message:", error.response?.data);
            } else {
                console.log("Update status error:", error);
            }
        }
    };

    return (
        <div className="w-full bg-white rounded-xl border border-gray-100 shadow-md p-5 md:p-6">

            {/* Order ID, Date and Status - Always Visible */}
            <div className="flex flex-col sm:flex-row justify-between gap-5">

                {/* LEFT SIDE */}
                <div className="flex-1">

                    <div className="flex items-center gap-2 mb-2">
                        <Package className="w-5 h-5 text-green-600" />

                        <h2 className="text-green-700 font-bold text-lg">
                            Order #{String(order._id).slice(-6).toUpperCase()}
                        </h2>
                    </div>

                    <p className="text-gray-400 text-xs mb-3">
                        {order.createdAt
                            ? new Date(order.createdAt).toLocaleString()
                            : "Date not available"}
                    </p>

                    <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
                        isDelivered
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                    }`}>
                        {status}
                    </span>

                    {/* Show all other details only when NOT delivered */}
                    {!isDelivered && (
                        <>
                            <div className="mb-2 mt-3">
                                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                    paymentPaid
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-600"
                                }`}>
                                    {paymentPaid ? "Paid" : "Unpaid"}
                                </span>
                            </div>

                            <div className="space-y-2 text-sm text-gray-700">

                                <p className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-green-600" />
                                    {customer.name || "Customer"}
                                </p>

                                <p className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-green-600" />
                                    {customer.mobile || address.mobile || "Mobile not available"}
                                </p>

                                <p className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                                    <span>
                                        {address.fullAddres || address.fullAddress || ""}
                                        {address.city ? `, ${address.city}` : ""}
                                        {address.state ? `, ${address.state}` : ""}
                                        {address.pincode ? `, ${address.pincode}` : ""}
                                    </span>
                                </p>

                                <p className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-green-600" />
                                    {order.paymentMethod === "online"
                                        ? "Online Payment"
                                        : "Cash on Delivery"}
                                </p>

                                {order.assignedDeliveryBoy && (
                                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-sm text-gray-700">
                                            <UserCheck size={18} className="text-blue-600" />

                                            <div className="font-semibold text-gray-800">
                                                <p>
                                                    Assigned to :
                                                    <span>{order.assignedDeliveryBoy.name}</span>
                                                </p>

                                                <p className="text-xs text-gray-600">
                                                    📞 +91 {order.assignedDeliveryBoy.mobile}
                                                </p>
                                            </div>
                                        </div>

                                        <a
                                            href={`tel:${order.assignedDeliveryBoy.mobile}`}
                                            className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
                                        >
                                            Call
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* VIEW ITEMS BUTTON */}
                            <button
                                type="button"
                                onClick={() => setShowItems((prev) => !prev)}
                                className="flex items-center gap-2 mt-4 text-green-700 hover:text-green-900 font-semibold text-sm transition"
                            >
                                {showItems ? (
                                    <>
                                        <EyeOff size={17} />
                                        Hide Items
                                    </>
                                ) : (
                                    <>
                                        <Eye size={17} />
                                        View Order Items
                                    </>
                                )}
                            </button>
                        </>
                    )}

                </div>

                {/* RIGHT SIDE - Hide when delivered */}
                {!isDelivered && (
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3">

                        <select
                            value={status}
                            onChange={(e) =>
                                updateStatus(order._id.toString(), e.target.value)
                            }
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 cursor-pointer"
                        >
                            {statusOptions.map((st) => (
                                <option key={st} value={st}>
                                    {st.toUpperCase()}
                                </option>
                            ))}
                        </select>

                        <p className="font-bold text-green-700 text-lg">
                            ₹{Number(order.totalAmount || 0).toFixed(2)}
                        </p>

                    </div>
                )}

            </div>

            {/* EXPAND ITEMS - Hide when delivered */}
            {!isDelivered && showItems && (
                <div className="mt-5 border-t border-gray-200 pt-4">

                    <h3 className="font-bold text-gray-700 mb-3">
                        Ordered Items
                    </h3>

                    {order.items?.length > 0 ? (
                        <div className="space-y-3">

                            {order.items.map((item: any, index: number) => (
                                <div
                                    key={item._id || index}
                                    className="flex items-center justify-between gap-3 bg-gray-50 rounded-lg p-3"
                                >

                                    <div className="flex items-center gap-3">

                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name || "Grocery"}
                                                className="w-12 h-12 object-cover rounded-lg"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                                <Package className="text-green-600" />
                                            </div>
                                        )}

                                        <div>
                                            <p className="font-medium text-gray-700">
                                                {item.name}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {item.quantity} × ₹{item.price} / {item.unit}
                                            </p>
                                        </div>

                                    </div>

                                    <p className="font-semibold text-gray-700">
                                        ₹{Number(item.price * item.quantity).toFixed(2)}
                                    </p>

                                </div>
                            ))}

                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">
                            No items found in this order.
                        </p>
                    )}

                </div>
            )}

        </div>
    );
}

export default AdminOrderCart;
