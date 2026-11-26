"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";
import AdminOrderCart from "@/components/AdminOrderCart";
import { getSocket } from "@/lib/socket";
import mongoose from "mongoose";
import { Iuser } from "@/models/user.model";

interface IOrder{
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
    assignedDeliveryBoy?:Iuser
    status:"pending" | "out of delivery" | "delivered",
    createdAt?:Date
    updateAt?:Date
}

function ManageOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const getOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await axios.get("/api/admin/get-orders");

      setOrders(result.data.orders || []);
    } catch (error) {
      console.log(error);
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (orderId: string, status: string) => {
  setOrders((prev) =>
    prev.map((order) =>
      order._id === orderId ? { ...order, status } : order
    )
  );
};

  useEffect(() => {
    getOrders();
  }, []);

  useEffect(():any=>{
  const socket=getSocket()
  socket?.on("new-Order",(newOrder)=>{
   setOrders((prev)=>[newOrder,...prev!])
  })
  socket.on("order-assigned",({orderId,assignedDeliveryBoy})=>{
    setOrders((prev)=>prev?.map((o)=>(
      o._id==orderId?{...o,assignedDeliveryBoy}:0
    )))
  })
  return ()=>{
    socket.off("new-order")
  socket.off("order-assigned")
  }
  },[])

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* PAGE HEADING */}
        <h1 className="text-2xl md:text-3xl font-extrabold text-green-800 text-center">
          Manage Orders
        </h1>

        {/* DIVIDER */}
        <div className="w-full border-b border-gray-300 mt-4 mb-7"></div>

        {/* REFRESH BUTTON */}
        <div className="flex justify-end mb-5">
          <button
            onClick={getOrders}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="text-center py-10 text-green-700">
            Loading orders...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">
            {error}

            <button
              onClick={getOrders}
              className="ml-2 underline font-semibold"
            >
              Try Again
            </button>
          </div>
        )}

        {/* ORDERS */}
        {!loading && !error && orders.length > 0 && (
          <div className="flex flex-col gap-5">
            {orders.map((order) => (
              <div key={order._id}>
                <AdminOrderCart
                  order={order}
                  onStatusChange={handleStatusChange}
                />

                {updatingId === order._id && (
                  <p className="text-xs text-green-600 mt-1">
                    Updating status...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* NO ORDERS */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center">
            <h2 className="font-bold text-gray-700">No Orders Found</h2>

            <p className="text-gray-400 text-sm mt-1">
              Customer orders will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageOrders;
