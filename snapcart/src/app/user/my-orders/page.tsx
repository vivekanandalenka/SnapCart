
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  Package,
  ChevronDown,
  ChevronUp,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import axios from "axios";
import { getSocket } from "@/lib/socket";

interface OrderItem {
  _id?: string;
  name: string;
  price: number;
  quantity: number;
  unit?: string;
  image?: string;
}

interface DeliveryBoy {
  _id: string;
  name?: string;
  mobile?: string;
}

interface Order {
  _id: string;
  createdAt?: string;
  paymentMethod: string;
  paymentStatus?: string;
  status?: string;
  totalAmount: number;

  assignedDeliveryBoy?: DeliveryBoy | null;

  address: {
    fullName?: string;
    mobile?: string;
    fullAddres?: string;
    fullAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };

  items: OrderItem[];
}

function MyOrders() {
  const router = useRouter();

  const { userData } = useSelector(
    (state: RootState) => state.user
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrders, setExpandedOrders] = useState<string[]>([]);

  // Fetch Orders
  useEffect(() => {
    if (!userData?._id) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const result = await axios.get("/api/user/my-orders");

        const fetchedOrders = Array.isArray(result.data)
          ? result.data
          : result.data.orders || [];

        setOrders(fetchedOrders);
      } catch (error) {
        console.log("Fetch orders error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    // Refresh orders every 5 seconds
    const interval = setInterval(() => {
      fetchOrders();
    }, 5000);

    return () => clearInterval(interval);
  }, [userData?._id]);

  // Socket.IO: Realtime Delivery Boy Assignment
  useEffect(() => {
    const socket = getSocket();

    const handleOrderAssigned = ({
      orderId,
      assignedDeliveryBoy,
    }: {
      orderId: string;
      assignedDeliveryBoy: DeliveryBoy;
    }) => {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id.toString() === orderId.toString()
            ? {
                ...order,
                assignedDeliveryBoy,
              }
            : order
        )
      );
    };

    socket.on("order-assigned", handleOrderAssigned);

    return () => {
      socket.off("order-assigned", handleOrderAssigned);
    };
  }, []);

  // Socket.IO: Live Order Status Update
  useEffect(() => {
    const socket = getSocket();

    const handleOrderStatus = (data: {
      orderId: string;
      status: string;
    }) => {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id.toString() === data.orderId.toString()
            ? {
                ...order,
                status: data.status,
              }
            : order
        )
      );
    };

    socket.on("order-status-update", handleOrderStatus);

    return () => {
      socket.off("order-status-update", handleOrderStatus);
    };
  }, []);

  const toggleItems = (id: string) => {
    setExpandedOrders((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8 border-b pb-5">
          <button
            onClick={() => router.back()}
            className="text-green-600 hover:text-green-800 cursor-pointer"
          >
            <ArrowLeft size={22} />
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            My Orders
          </h1>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-green-700 font-medium">
            Loading your orders...
          </div>
        )}

        {/* No Orders */}
        {!loading && orders.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
            <Package
              size={55}
              className="mx-auto text-green-600 mb-4"
            />

            <h2 className="text-xl font-semibold text-gray-800">
              No Orders Yet
            </h2>

            <p className="text-gray-500 mt-2">
              You haven't placed any orders yet.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-5 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              Start Shopping
            </button>
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-6">
          {orders.map((order, index) => {
            const isExpanded = expandedOrders.includes(order._id);

            const isDeliveryBoyAssigned =
              !!order.assignedDeliveryBoy?._id;

            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden"
              >

                {/* Order Header */}
                <div className="p-5 flex flex-wrap justify-between gap-4 bg-green-50/50">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order
                    </p>

                    <h2 className="font-bold text-green-700 text-lg">
                      #{order._id.slice(-7)}
                    </h2>

                    <p className="text-xs text-gray-400 mt-1">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString()
                        : ""}
                    </p>
                  </div>

                  <div className="flex gap-2 items-start">
                    <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-semibold">
                      {order.paymentStatus || "Unpaid"}
                    </span>

                    <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {order.status || "Pending"}
                    </span>
                  </div>
                </div>

                {/* Order Details */}
                <div className="p-5 space-y-5">

                  {/* Payment */}
                  <div className="flex items-center gap-3 text-gray-600 text-sm">
                    <CreditCard
                      size={18}
                      className="text-green-600"
                    />

                    <span>
                      {order.paymentMethod === "cod"
                        ? "Cash On Delivery"
                        : "Online Payment"}
                    </span>
                  </div>

                  {/* Delivery Boy Details */}
                  {isDeliveryBoyAssigned && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <div className="flex items-center justify-between gap-3">

                        <div>
                          <p className="text-sm font-semibold text-blue-800">
                            <Truck
                              size={16}
                              className="inline mr-2"
                            />
                            Assigned to:{" "}
                            {order.assignedDeliveryBoy?.name ||
                              "Delivery Boy"}
                          </p>

                          <p className="text-sm text-gray-600 mt-2">
                            📞{" "}
                            {order.assignedDeliveryBoy?.mobile ||
                              "Mobile not available"}
                          </p>
                        </div>

                        {order.assignedDeliveryBoy?.mobile && (
                          <a
                            href={`tel:${order.assignedDeliveryBoy.mobile}`}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
                          >
                            Call
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Track Your Order Button */}
                  {isDeliveryBoyAssigned && (
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          `/user/track-order?orderId=${order._id.toString()}`
                        )
                      }
                      className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-xl shadow-sm transition-all duration-200"
                    >
                      <Truck size={18} />
                      Track Your Order
                    </button>
                  )}

                  {/* Address */}
                  <div className="flex items-start gap-3 text-gray-600 text-sm">
                    <MapPin
                      size={18}
                      className="text-green-600 shrink-0"
                    />

                    <span>
                      {order.address?.fullAddres ||
                        order.address?.fullAddress ||
                        "Delivery address unavailable"}

                      {order.address?.city
                        ? `, ${order.address.city}`
                        : ""}

                      {order.address?.state
                        ? `, ${order.address.state}`
                        : ""}

                      {order.address?.pincode
                        ? ` - ${order.address.pincode}`
                        : ""}
                    </span>
                  </div>

                  {/* Show / Hide Items */}
                  <button
                    onClick={() => toggleItems(order._id)}
                    className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 border-b pb-3 hover:text-green-700"
                  >
                    <span className="flex items-center gap-2">
                      <Package
                        size={18}
                        className="text-green-600"
                      />

                      {isExpanded
                        ? "Hide Order Items"
                        : `View ${order.items?.length || 0} Items`}
                    </span>

                    {isExpanded ? (
                      <ChevronUp size={19} />
                    ) : (
                      <ChevronDown size={19} />
                    )}
                  </button>

                  {/* Products */}
                  {isExpanded && (
                    <div className="space-y-4">
                      {order.items?.map((item, itemIndex) => (
                        <div
                          key={item._id || itemIndex}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image || "/placeholder.png"}
                              alt={item.name}
                              className="w-14 h-14 object-cover rounded-lg bg-gray-100"
                            />

                            <div>
                              <h3 className="font-semibold text-gray-800 text-sm">
                                {item.name}
                              </h3>

                              <p className="text-xs text-gray-500 mt-1">
                                {item.quantity} {item.unit || "piece"}
                              </p>
                            </div>
                          </div>

                          <p className="font-semibold text-gray-800 text-sm">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Delivery and Total */}
                  <div className="border-t pt-4 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm">
                      <Truck
                        size={18}
                        className="text-green-600"
                      />

                      <span className="text-gray-600">
                        Delivery:
                      </span>

                      <span className="font-semibold text-green-700">
                        {order.status || "Pending"}
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        Total
                      </p>

                      <p className="font-bold text-green-700 text-lg">
                        ₹{order.totalAmount}
                      </p>
                    </div>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MyOrders;
