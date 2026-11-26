
"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "motion/react";

import {
  ArrowLeft,
  Phone,
  RefreshCw,
  Truck,
  Send,
  Sparkle,
} from "lucide-react";

import { getSocket } from "@/lib/socket";

const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);

const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);

const Polyline = dynamic(
  () => import("react-leaflet").then((mod) => mod.Polyline),
  { ssr: false }
);

interface Location {
  latitude: number;
  longitude: number;
}

interface MapIcons {
  customer: any;
  rider: any;
}

interface IMessage {
  _id?: string;
  roomId: string;
  senderId: string;
  text: string;
  time: string;
}

function getLocation(data: any): Location | null {
  if (!data) return null;

  let latitude: number | undefined;
  let longitude: number | undefined;

  if (
    data.latitude !== undefined &&
    data.longitude !== undefined
  ) {
    latitude = Number(data.latitude);
    longitude = Number(data.longitude);
  } else if (
    Array.isArray(data.coordinates) &&
    data.coordinates.length >= 2
  ) {
    longitude = Number(data.coordinates[0]);
    latitude = Number(data.coordinates[1]);
  }

  if (
    latitude === undefined ||
    longitude === undefined ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
  };
}

function getDeliveryBoyLocation(boy: any): Location | null {
  return (
    getLocation(boy?.currentLocation) ||
    getLocation(boy?.location) ||
    getLocation(boy)
  );
}

// This component must be rendered inside MapContainer.
function MapCenterUpdater({
  position,
}: {
  position: [number, number];
}) {
  const map = useMap();

  useEffect(() => {
    // Keep delivery boy location at map center.
    map.setView(position, map.getZoom(), {
      animate: true,
    });
  }, [map, position]);

  return null;
}

function TrackOrderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<any>(null);

  const [deliveryBoyLocation, setDeliveryBoyLocation] =
    useState<Location | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mapIcons, setMapIcons] =
    useState<MapIcons | null>(null);

  const assignedBoyIdRef = useRef<string | null>(null);

  // Current logged-in user from Redux.
  const { userData } = useSelector(
    (state: RootState) => state.user
  );

  const currentUserId = userData?._id?.toString() || "";

  // Chat states.
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(true);

  const chatMessagesEndRef = useRef<HTMLDivElement>(null);

  // AI Quick Reply states.
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionLoading, setSuggestionLoading] =
    useState(false);

  // Create Leaflet icons only in the browser.
  useEffect(() => {
    let active = true;

    import("leaflet").then((module) => {
      const L = module.default;

      const customerIcon = L.divIcon({
        className: "",
        html: `
          <div style="
            width:38px;
            height:38px;
            border-radius:50%;
            background:#16a34a;
            border:4px solid white;
            box-shadow:0 2px 10px #0004;
            display:flex;
            align-items:center;
            justify-content:center;
            color:white;
            font-size:20px;
          ">
            📍
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

      if (active) {
        setMapIcons({
          customer: customerIcon,
          rider: null,
        });
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Fetch order and initial delivery boy location.
  useEffect(() => {
    if (!orderId) {
      setError("Order ID is missing");
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchOrder = async () => {
      try {
        const response = await axios.get(
          `/api/user/get-order/${orderId}`
        );

        if (!isMounted) return;

        const fetchedOrder = response.data.order;
        const boy = fetchedOrder?.assignedDeliveryBoy;

        const boyId = boy?._id?.toString() || null;

        setOrder(fetchedOrder);
        setError("");

        // Set initial location or reset when a new rider is assigned.
        if (boyId !== assignedBoyIdRef.current) {
          assignedBoyIdRef.current = boyId;

          setDeliveryBoyLocation(
            getDeliveryBoyLocation(boy)
          );
        } else {
          // Initialize from API if socket location hasn't arrived yet.
          setDeliveryBoyLocation((previous) => {
            return previous || getDeliveryBoyLocation(boy);
          });
        }
      } catch (err: any) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to fetch order details"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    // Refresh order details periodically.
    const interval = setInterval(fetchOrder, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [orderId]);

  // Chat: join order room, fetch old messages, and listen for live messages.
  useEffect(() => {
    if (!orderId || !currentUserId) {
      setChatLoading(false);
      return;
    }

    const socket = getSocket();

    socket.emit("join-room", orderId);

    const handleNewMessage = (message: IMessage) => {
      if (String(message.roomId) !== String(orderId)) {
        return;
      }

      setMessages((previous) => {
        const duplicate = previous.some(
          (item) =>
            item._id &&
            message._id &&
            String(item._id) === String(message._id)
        );

        if (duplicate) return previous;

        return [...previous, message];
      });
    };

    socket.on("send-message", handleNewMessage);

    const fetchMessages = async () => {
      try {
        const response = await axios.post(
          "/api/chat/messages",
          {
            roomId: orderId,
          }
        );

        const fetchedMessages = Array.isArray(response.data)
          ? response.data
          : response.data?.messages || [];

        setMessages((previous) => {
          const combined = [...fetchedMessages, ...previous];

          const unique = new Map<string, IMessage>();

          combined.forEach((message, index) => {
            const key = message._id
              ? String(message._id)
              : `${message.senderId}-${message.time}-${message.text}-${index}`;

            unique.set(key, message);
          });

          return Array.from(unique.values());
        });
      } catch (error) {
        console.log("Chat messages fetch error:", error);
      } finally {
        setChatLoading(false);
      }
    };

    fetchMessages();

    return () => {
      socket.off("send-message", handleNewMessage);
      socket.emit("leave-room", orderId);
    };
  }, [orderId, currentUserId]);

  // Scroll to the latest message.
  useEffect(() => {
    chatMessagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // AI Quick Reply Suggestions.
  const getSuggestion = async () => {
    if (!orderId || suggestionLoading) return;

    try {
      setSuggestionLoading(true);
      setSuggestions([]);

      // Latest message from delivery boy.
      const lastMessage = [...messages]
        .reverse()
        .find(
          (msg) =>
            String(msg.senderId) !== String(currentUserId)
        );

      const messageForAI =
        lastMessage?.text ||
        "Suggest 3 polite messages a customer can send to the delivery boy.";

      const response = await axios.post(
        "/api/chat/ai-suggestions",
        {
          message: messageForAI,
          role: "user",
        }
      );

      if (response.data.success) {
        setSuggestions(
          response.data.suggestions || []
        );
      }
    } catch (error: any) {
      console.error(
        "AI suggestion error:",
        error.response?.data || error.message
      );
    } finally {
      setSuggestionLoading(false);
    }
  };

  // Send message to delivery boy.
  const sendMsg = () => {
    if (
      !newMessage.trim() ||
      !orderId ||
      !currentUserId
    ) {
      return;
    }

    const socket = getSocket();

    const message: IMessage = {
      roomId: orderId,
      senderId: currentUserId,
      text: newMessage.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socket.emit("send-message", message);

    setNewMessage("");
  };

  const deliveryBoy = order?.assignedDeliveryBoy;

  // Listen for live delivery boy GPS updates.
  useEffect(() => {
    const socket = getSocket();

    const handleDeliveryBoyLocation = ({
      userId,
      location,
    }: {
      userId: string;
      location: any;
    }) => {
      const assignedBoyId =
        order?.assignedDeliveryBoy?._id?.toString();

      if (
        !assignedBoyId ||
        userId?.toString() !== assignedBoyId
      ) {
        return;
      }

      const updatedLocation = getLocation(location);

      if (updatedLocation) {
        setDeliveryBoyLocation(updatedLocation);
      }
    };

    socket.on(
      "update-deliveryBoy-location",
      handleDeliveryBoyLocation
    );

    return () => {
      socket.off(
        "update-deliveryBoy-location",
        handleDeliveryBoyLocation
      );
    };
  }, [order?.assignedDeliveryBoy?._id]);

  // Customer delivery address coordinates.
  const customerLocation = useMemo(() => {
    return (
      getLocation(order?.address) ||
      getLocation(order?.deliveryLocation)
    );
  }, [order]);

  // Map center: delivery boy first, customer as fallback.
  const center = useMemo(() => {
    return (
      deliveryBoyLocation ||
      customerLocation || {
        latitude: 20.2961,
        longitude: 85.8245,
      }
    );
  }, [deliveryBoyLocation, customerLocation]);

  const mapPosition = useMemo<[number, number]>(
    () => [center.latitude, center.longitude],
    [center]
  );

  // Create delivery boy image marker.
  useEffect(() => {
    let active = true;

    const image =
      deliveryBoy?.image ||
      deliveryBoy?.profileImage ||
      deliveryBoy?.avatar ||
      "/delivery-boy.png";

    import("leaflet").then((module) => {
      const L = module.default;

      const riderIcon = L.divIcon({
        className: "",
        html: `
          <div style="
            width:52px;
            height:52px;
            border-radius:50%;
            border:4px solid white;
            overflow:hidden;
            box-shadow:0 2px 12px #0005;
            background:#16a34a;
          ">
            <img
              src="${image}"
              style="
                width:100%;
                height:100%;
                object-fit:cover;
              "
            />
          </div>
        `,
        iconSize: [52, 52],
        iconAnchor: [26, 26],
      });

      if (active) {
        setMapIcons((previous) => {
          if (!previous) {
            return {
              customer: null,
              rider: riderIcon,
            };
          }

          return {
            ...previous,
            rider: riderIcon,
          };
        });
      }
    });

    return () => {
      active = false;
    };
  }, [
    deliveryBoy?.image,
    deliveryBoy?.profileImage,
    deliveryBoy?.avatar,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">
          Loading order tracking...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-5">
        <p className="text-red-500 font-semibold">
          {error || "Order not found"}
        </p>

        <button
          onClick={() => router.back()}
          className="bg-green-600 text-white px-5 py-2 rounded-lg"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 mb-4 text-gray-700"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Track Your Order
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Order ID: {order._id}
              </p>
            </div>

            <div className="flex items-center gap-2 text-green-600">
              <RefreshCw size={16} />

              <span className="text-xs">
                Live tracking
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-2xl overflow-hidden shadow-sm">
            <div className="h-[450px] w-full">
              <MapContainer
                center={mapPosition}
                zoom={14}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapCenterUpdater position={mapPosition} />

                {/* Customer location */}
                {customerLocation && mapIcons?.customer && (
                  <Marker
                    position={[
                      customerLocation.latitude,
                      customerLocation.longitude,
                    ]}
                    icon={mapIcons.customer}
                  >
                    <Popup>
                      Customer delivery location
                    </Popup>
                  </Marker>
                )}

                {/* Delivery boy live location */}
                {deliveryBoyLocation && mapIcons?.rider && (
                  <Marker
                    position={[
                      deliveryBoyLocation.latitude,
                      deliveryBoyLocation.longitude,
                    ]}
                    icon={mapIcons.rider}
                  >
                    <Popup>
                      Delivery boy current location
                    </Popup>
                  </Marker>
                )}

                {/* Solid green line between both locations */}
                {customerLocation && deliveryBoyLocation && (
                  <Polyline
                    positions={[
                      [
                        deliveryBoyLocation.latitude,
                        deliveryBoyLocation.longitude,
                      ],
                      [
                        customerLocation.latitude,
                        customerLocation.longitude,
                      ],
                    ]}
                    pathOptions={{
                      color: "#16a34a",
                      weight: 5,
                    }}
                  />
                )}
              </MapContainer>
            </div>

            <div className="p-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-600" />
                Customer location
              </div>

              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600" />
                Delivery boy location
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="font-bold text-lg mb-4">
              Delivery Partner
            </h2>

            {deliveryBoy ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={
                      deliveryBoy.image ||
                      deliveryBoy.profileImage ||
                      deliveryBoy.avatar ||
                      "/delivery-boy.png"
                    }
                    alt="Delivery boy"
                    className="w-16 h-16 rounded-full object-cover border"
                  />

                  <div>
                    <p className="font-semibold text-gray-900">
                      {deliveryBoy.name || "Delivery Partner"}
                    </p>

                    <p className="text-sm text-green-600">
                      Assigned to your order
                    </p>
                  </div>
                </div>

                {deliveryBoy.mobile && (
                  <a
                    href={`tel:${deliveryBoy.mobile}`}
                    className="flex items-center justify-center gap-2 w-full bg-green-600 text-white rounded-lg py-3"
                  >
                    <Phone size={18} />
                    Call Delivery Boy
                  </a>
                )}

                <div className="mt-5 border-t pt-4">
                  <p className="text-sm text-gray-500">
                    Delivery boy GPS
                  </p>

                  <p className="text-sm font-medium mt-1">
                    {deliveryBoyLocation
                      ? "Live location received"
                      : "Waiting for delivery boy location..."}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <Truck
                  size={40}
                  className="mx-auto text-gray-400 mb-3"
                />

                <p className="font-medium">
                  Delivery boy not assigned yet
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  Tracking will start after assignment.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Chat with Delivery Partner */}
        <div className="mt-4 bg-white rounded-3xl shadow-lg border p-4 h-[430px] flex flex-col">
          <h2 className="text-lg font-bold text-gray-900 mb-3">
            Chat with Delivery Partner
          </h2>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3">
            {chatLoading && (
              <p className="text-center text-gray-400 text-sm">
                Loading messages...
              </p>
            )}

            {!chatLoading && messages.length === 0 && (
              <p className="text-center text-gray-400 text-sm">
                No messages yet. Start chatting!
              </p>
            )}

            {messages.map((msg, index) => {
              const isMine =
                String(msg.senderId) === String(currentUserId);

              return (
                <motion.div
                  key={msg._id?.toString() || index}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${
                    isMine ? "justify-end" : "justify-start"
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

            <div ref={chatMessagesEndRef} />
          </div>

          {/* Quick Replies */}
          <div className="mb-3 border-t pt-3">
            <div className="flex justify-between items-center mb-3">
              <span className="font-semibold text-gray-700 text-sm">
                Quick Replies
              </span>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                className="px-3 py-1 text-xs flex items-center gap-1 bg-purple-100 text-purple-700 rounded-full shadow-sm border border-purple-200 disabled:opacity-50"
                onClick={getSuggestion}
                disabled={suggestionLoading}
              >
                <Sparkle size={14} />

                {suggestionLoading
                  ? "Generating..."
                  : "AI Suggest"}
              </motion.button>
            </div>

            <div className="flex gap-2 flex-wrap mb-3">
              {suggestions.map((suggestion, index) => (
                <motion.button
                  type="button"
                  key={`${suggestion}-${index}`}
                  whileTap={{ scale: 0.92 }}
                  className="px-3 py-1 text-xs bg-green-50 border border-green-200 cursor-pointer text-green-700 rounded-full"
                  onClick={() => setNewMessage(suggestion)}
                >
                  {suggestion}
                </motion.button>
              ))}

              {!suggestionLoading &&
                suggestions.length === 0 && (
                  <p className="text-xs text-gray-400">
                    Click AI Suggest to generate messages.
                  </p>
                )}
            </div>
          </div>

          {/* Message Input */}
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 min-w-0 bg-gray-100 px-4 py-2 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMsg();
                }
              }}
            />

            <button
              type="button"
              className="bg-green-600 hover:bg-green-700 p-3 rounded-xl text-white disabled:opacity-50"
              onClick={sendMsg}
              disabled={!currentUserId || !orderId}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrackOrderPage;
