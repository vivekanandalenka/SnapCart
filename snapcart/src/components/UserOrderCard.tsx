
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ChevronDown,
  ChevronUp,
  CreditCard,
  MapPin,
  Package,
  Truck,
  UserCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getSocket } from "@/lib/socket";

interface IOrderItem {
  _id?: string;
  name?: string;
  image?: string;
  price?: number;
  quantity?: number;
  unit?: string;
}

interface IDeliveryBoy {
  _id?: string;
  name?: string;
  mobile?: string;
}

interface IAddress {
  fullName?: string;
  mobile?: string;
  city?: string;
  state?: string;
  pincode?: string;
  fullAdress?: string;
  latitude?: number;
  longitude?: number;
}

interface IOrder {
  _id: string;
  status: string;
  createdAt?: string;
  paymentMethod?: string;
  items?: IOrderItem[];
  amount?: number;
  totalAmount?: number;
  address?: string | IAddress;
  shippingAddress?: string;
  assignedDeliveryBoy?: IDeliveryBoy | string | null;
}

interface Props {
  order: IOrder;
}

export default function UserOrderCard({ order }: Props) {
  const router = useRouter();

  const [showItems, setShowItems] = useState(false);
  const [status, setStatus] = useState(order.status);

  useEffect(() => {
    setStatus(order.status);
  }, [order.status]);

  // Realtime Order Status Update
  useEffect(() => {
    const socket = getSocket();

    const handleStatusUpdate = (data: {
      orderId: string;
      status: string;
    }) => {
      if (data?.orderId === order._id) {
        setStatus(data.status);
      }
    };

    socket.on("order-status-update", handleStatusUpdate);

    return () => {
      socket.off("order-status-update", handleStatusUpdate);
    };
  }, [order._id]);

  const deliveryBoy =
    typeof order.assignedDeliveryBoy === "object"
      ? order.assignedDeliveryBoy
      : null;

  const isDeliveryBoyAssigned =
    order.assignedDeliveryBoy !== null &&
    order.assignedDeliveryBoy !== undefined &&
    order.assignedDeliveryBoy !== "";

  const address =
    typeof order.address === "object" && order.address !== null
      ? order.address
      : null;

  const addressText =
    address?.fullAdress ||
    order.shippingAddress ||
    (typeof order.address === "string" ? order.address : "");

  const total = order.totalAmount ?? order.amount ?? 0;

  const isDelivered = status?.toLowerCase().trim() === "delivered";

  const statusColor = isDelivered
    ? "bg-green-100 text-green-700"
    : status?.toLowerCase() === "cancelled"
    ? "bg-red-100 text-red-700"
    : "bg-yellow-100 text-yellow-700";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6"
    >
      {/* Order Header - Always Visible */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">Order ID</p>

          <p className="break-all font-semibold text-gray-800">
            #{order._id}
          </p>

          {order.createdAt && (
            <p className="mt-1 text-xs text-gray-500">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          )}
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColor}`}
        >
          {status}
        </span>
      </div>

      {/* Show Remaining Details Only When Order Is Not Delivered */}
      {!isDelivered && (
        <>
          {/* Payment */}
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-gray-50 p-3">
            <CreditCard className="h-5 w-5 text-green-600" />

            <div>
              <p className="text-sm font-semibold text-gray-800">
                Payment Method
              </p>

              <p className="text-sm text-gray-500">
                {order.paymentMethod || "Cash on Delivery"}
              </p>
            </div>
          </div>

          {/* Delivery Boy */}
          <div className="mt-4 rounded-xl border border-gray-100 p-3">
            <div className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-green-600" />

              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Delivery Boy
                </p>

                {deliveryBoy ? (
                  <>
                    <p className="mt-1 text-sm text-gray-600">
                      {deliveryBoy.name || "Delivery Partner"}
                    </p>

                    {deliveryBoy.mobile && (
                      <a
                        href={`tel:${deliveryBoy.mobile}`}
                        className="text-sm text-green-600"
                      >
                        {deliveryBoy.mobile}
                      </a>
                    )}
                  </>
                ) : isDeliveryBoyAssigned ? (
                  <p className="mt-1 text-sm text-gray-600">
                    Delivery boy assigned
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    Delivery boy will be assigned soon
                  </p>
                )}
              </div>

              <Truck className="h-6 w-6 text-green-600" />
            </div>
          </div>

          {/* Track Your Order */}
          {isDeliveryBoyAssigned && (
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/user/track-order?orderId=${order._id}`
                )
              }
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700"
            >
              <Truck className="h-5 w-5" />
              Track Your Order
            </button>
          )}

          {/* Address */}
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-gray-50 p-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-green-600" />

            <div>
              <p className="text-sm font-semibold text-gray-800">
                Delivery Address
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {addressText || "Address not available"}
              </p>

              {address?.city && (
                <p className="text-sm text-gray-500">
                  {address.city}, {address.state} - {address.pincode}
                </p>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="mt-4 overflow-hidden rounded-xl border border-gray-100">
            <button
              type="button"
              onClick={() => setShowItems(!showItems)}
              className="flex w-full items-center justify-between p-3"
            >
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-green-600" />

                <span className="text-sm font-semibold text-gray-800">
                  Order Items ({order.items?.length || 0})
                </span>
              </div>

              {showItems ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </button>

            {showItems && (
              <div className="border-t border-gray-100 p-3">
                {order.items?.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {item.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity || 1} {item.unit || ""}
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-gray-800">
                      ₹{(item.price || 0) * (item.quantity || 1)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total */}
          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
            <p className="font-semibold text-gray-700">
              Total Amount
            </p>

            <p className="text-lg font-bold text-green-600">
              ₹{total}
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
}
