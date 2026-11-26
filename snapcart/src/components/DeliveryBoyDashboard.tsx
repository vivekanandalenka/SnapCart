
"use client";

import { getSocket } from "@/lib/socket";
import axios from "axios";
import React, { useEffect, useState } from "react";
import LiveMap from "./LiveMap";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import DeliveryChat from "./DeliveryChat";
import { Loader } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface ILocation {
    latitude: number;
    longitude: number;
}

function DeliveryBoyDashboard({earning}:{earning:number}) {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [showOtpBox, setShowOtpBox] = useState(false);
    const [otpError, setOtpError] = useState("");
    const [sendOtpLoading, setSendOtpLoading] = useState(false);
    const [verifyOtpLoading, setVerifyOtpLoading] = useState(false);
    const [otp, setOtp] = useState("");

    const { userData } = useSelector(
        (state: RootState) => state.user
    );

    const [activeOrder, setActiveOrder] = useState<any>(null);

    const [userLocation, setUserLocation] = useState<ILocation>({
        latitude: 0,
        longitude: 0,
    });

    const [deliveryBoyLocation, setDeliveryBoyLocation] =
        useState<ILocation>({
            latitude: 0,
            longitude: 0,
        });

    // Set customer location from order address
    const setCustomerLocation = (order: any) => {
        const address = order?.address;

        console.log("Order address:", address);

        if (!address) {
            console.log("Customer address not found in order");
            return;
        }

        const latitude = Number(address.latitude);
        const longitude = Number(address.longitude);

        if (
            Number.isFinite(latitude) &&
            Number.isFinite(longitude) &&
            (latitude !== 0 || longitude !== 0)
        ) {
            setUserLocation({
                latitude,
                longitude,
            });

            console.log("Customer location set:", {
                latitude,
                longitude,
            });
        } else {
            console.log(
                "Customer latitude/longitude not found:",
                address
            );
        }
    };

    // Send delivery OTP
    const sendOtp = async () => {
        setSendOtpLoading(true);
        setOtpError("");

        try {
            const result = await axios.post(
                "/api/delivery/otp/send",
                {
                    orderId: activeOrder?._id,
                }
            );

            console.log(result.data);

            setShowOtpBox(true);
        } catch (error: any) {
            console.log(
                "Send OTP error:",
                error.response?.data || error.message
            );

            setOtpError("OTP Sending Error");
        } finally {
            setSendOtpLoading(false);
        }
    };

    // Verify delivery OTP
    const verifyOtp = async () => {
        setVerifyOtpLoading(true);
        setOtpError("");

        try {
            const result = await axios.post(
                "/api/delivery/otp/verify",
                {
                    orderId: activeOrder?._id,
                    otp,
                }
            );

            console.log(result.data);

            setShowOtpBox(false);
            setOtp("");

            await fetchCurrentOrder();
            window.location.reload()
        } catch (error: any) {
            console.log(
                "Verify OTP error:",
                error.response?.data || error.message
            );

            setOtpError("OTP Verification Error");
        } finally {
            setVerifyOtpLoading(false);
        }
    };

    if(!activeOrder && assignments.length===0){

        const todayEarning=[
            {name:"Today",
                earning,
                deliveries:earning/40

            }
        ]
        return (
            <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-white to-green-50 p-6">
   <div className="max-w-md w-full text-center">
<h2 className="text-2xl font-bold text-gray-800">No Active Delivery 🚛</h2>
<p className="text-gray-500 mb-5">Stay online to receive new orders</p>
<div className="bg-white border rounded-xl shadow-xl p-6">
    <h2 className="font-medium text-green-700 mb-2">Today's Performance</h2>
    <ResponsiveContainer width="100%" height={300}>
    <BarChart data={todayEarning}>
      <CartesianGrid stroke='#ccc' strokeDasharray="5 5" />
      <XAxis dataKey="name"/>
      <YAxis/>
      <Tooltip />
      <Legend/>
      <Bar dataKey="earnings" name="Earnings (₹)"/>
      <Bar dataKey="deliveries" name="Deliveries"/>
    </BarChart>
    </ResponsiveContainer>

    <p className="mt-4 text-lg font-bold text-green-700">{earning || 0} Earned today</p>
    <button className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
    onClick={()=>window.location.reload()}>Refresh Earning</button>

</div>

   </div>
            </div>
        )
    }

    // Fetch current accepted order
    const fetchCurrentOrder = async () => {
        try {
            const result = await axios.get(
                "/api/delivery/current-order"
            );

            console.log("Current order API:", result.data);

            // API returns { active, assignment }
            const assignment = result.data?.assignment;
            const order = assignment?.order;

            console.log("Current assignment:", assignment);
            console.log("Current order details:", order);

            if (result.data?.active && order?._id) {
                setActiveOrder(order);

                // Set customer delivery location
                setCustomerLocation(order);
            } else {
                setActiveOrder(null);

                setUserLocation({
                    latitude: 0,
                    longitude: 0,
                });
            }
        } catch (error: any) {
            console.log(
                "Fetch current order error:",
                error.response?.data || error.message
            );
        }
    };

    // Fetch assignments
    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const result = await axios.get(
                    "/api/delivery/get-assignments"
                );

                setAssignments(result.data);
            } catch (error) {
                console.log("Fetch assignments error:", error);
            }
        };

        fetchAssignments();
        fetchCurrentOrder();
    }, []);

    // Delivery boy live GPS location
    useEffect(() => {
        if (!userData?._id) return;

        const socket = getSocket();

        // Send delivery boy identity to socket server
        const sendIdentity = () => {
            console.log("Socket connected:", socket.id);

            socket.emit("identity", userData._id);
        };

        socket.on("connect", sendIdentity);

        // If socket is already connected
        if (socket.connected) {
            sendIdentity();
        }

        // Check browser geolocation support
        if (!navigator.geolocation) {
            console.log(
                "Geolocation is not supported by this browser"
            );

            return () => {
                socket.off("connect", sendIdentity);
            };
        }

        // Start watching delivery boy location
        const watcher = navigator.geolocation.watchPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;

                const location: ILocation = {
                    latitude: lat,
                    longitude: lon,
                };

                // Update delivery boy marker on map
                setDeliveryBoyLocation(location);

                // Save delivery boy location in MongoDB
                try {
                    const result = await axios.post(
                        "/api/socket/update-location",
                        {
                            userId: userData._id,
                            location: {
                                type: "Point",
                                coordinates: [lon, lat],
                            },
                        }
                    );

                    console.log(
                        "MongoDB location updated:",
                        result.data
                    );
                } catch (error: any) {
                    console.log(
                        "MongoDB location update error:",
                        error.response?.data || error.message
                    );
                }

                // Send live location to Socket.IO server
                socket.emit("update-location", {
                    userId: userData._id,
                    latitude: lat,
                    longitude: lon,
                    orderId: activeOrder?._id,
                });
            },
            (err) => {
                console.log(
                    "Location permission/error:",
                    err.message
                );
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000,
            }
        );

        return () => {
            navigator.geolocation.clearWatch(watcher);
            socket.off("connect", sendIdentity);
        };
    }, [userData?._id, activeOrder?._id]);

    // Listen for new assignments
    useEffect(() => {
        const socket = getSocket();

        const handleNewAssignment = (
            deliveryAssignment: any
        ) => {
            setAssignments((prev) => {
                const alreadyExists = prev.some(
                    (a) => a._id === deliveryAssignment._id
                );

                if (alreadyExists) return prev;

                return [...prev, deliveryAssignment];
            });
        };

        socket.on(
            "new-assignment",
            handleNewAssignment
        );

        return () => {
            socket.off(
                "new-assignment",
                handleNewAssignment
            );
        };
    }, []);

    // Accept assignment
    const handleAccept = async (id: string) => {
        try {
            const result = await axios.post(
                `/api/delivery/assignment/accept-assignment/${id}`
            );

            fetchCurrentOrder();

            // Find accepted assignment
            const acceptedAssignment = assignments.find(
                (a) => a._id === id
            );

            // Set active order from assignment
            const order =
                acceptedAssignment?.order ||
                result.data?.assignment?.order ||
                result.data?.order;

            if (order?._id) {
                setActiveOrder(order);

                // Set customer delivery location
                setCustomerLocation(order);
            }

            // Fetch current order again to get populated address
            await fetchCurrentOrder();

            // Remove accepted assignment from dashboard
            setAssignments((prev) =>
                prev.filter((a) => a._id !== id)
            );
        } catch (error: any) {
            console.log(
                "Accept assignment error:",
                error.response?.data || error.message
            );
        }
    };

    // Reject assignment
    const handleReject = (id: string) => {
        console.log("Reject assignment:", id);
    };

    return (
        <div className="w-full min-h-screen bg-gray-50 p-4">
            <div className="max-w-3xl mx-auto">

                <h2 className="text-2xl font-bold mt-[120px] mb-[30px]">
                    Delivery Assignments
                </h2>

                {/* Active Delivery */}
                <div className="mb-6 space-y-3">
                    <div>
                        <h2 className="text-lg font-bold text-green-700">
                            Active Delivery
                        </h2>

                        <p className="text-xs text-gray-400">
                            Track your delivery live
                        </p>
                    </div>

                    {/* Live Map */}
                    <LiveMap
                        userLocation={userLocation}
                        deliveryBoyLocation={deliveryBoyLocation}
                    />

                    {/* Delivery Chat */}
                    {activeOrder?._id && userData?._id && (
                        <DeliveryChat
                            orderId={String(activeOrder._id)}
                            deliveryBoyId={String(userData._id)}
                        />
                    )}

                    <div className="bg-white rounded-xl border shadow p-6">
                        {!activeOrder?.deliveryOtpVerification &&
                            !showOtpBox && (
                                <button
                                    onClick={sendOtp}
                                    disabled={sendOtpLoading}
                                    className="w-full py-4 bg-green-600 text-white rounded-lg"
                                >
                                    {sendOtpLoading ? (
                                        <Loader
                                            size={16}
                                            className="animate-spin text-white mx-auto"
                                        />
                                    ) : (
                                        "Mark as Delivered"
                                    )}
                                </button>
                            )}

                        {showOtpBox && (
                            <div className="mt-4">
                                <input
                                    type="text"
                                    className="w-full py-3 border rounded-lg text-center"
                                    placeholder="Enter OTP"
                                    maxLength={4}
                                    onChange={(e) =>
                                        setOtp(e.target.value)
                                    }
                                    value={otp}
                                />

                                <button
                                    onClick={verifyOtp}
                                    disabled={verifyOtpLoading}
                                    className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg"
                                >
                                    {verifyOtpLoading ? (
                                        <Loader
                                            size={16}
                                            className="animate-spin text-white mx-auto"
                                        />
                                    ) : (
                                        "Verify OTP"
                                    )}
                                </button>

                                {otpError && (
                                    <div className="text-red-600 mt-2">
                                        {otpError}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeOrder?.deliveryOtpVerification && (
                            <div className="text-green-700 text-center font-bold">
                                Delivery Completed!
                            </div>
                        )}
                    </div>
                </div>

                {/* Assignments */}
                {assignments.length === 0 ? (
                    <p className="text-gray-500 text-center py-10">
                        No delivery assignments available.
                    </p>
                ) : (
                    assignments.map((a) => (
                        <div
                            key={a._id}
                            className="p-5 bg-white rounded-xl shadow mb-4 border"
                        >
                            <p>
                                <b>Order Id:</b>{" "}
                                #{a?.order?._id?.slice(-6)}
                            </p>

                            <p className="text-gray-600 mt-2">
                                {a?.order?.address?.fullAdress}
                            </p>

                            <div className="flex gap-3 mt-4">
                                <button
                                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                                    onClick={() =>
                                        handleAccept(a._id)
                                    }
                                >
                                    Accept
                                </button>

                                <button
                                    className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
                                    onClick={() =>
                                        handleReject(a._id)
                                    }
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default DeliveryBoyDashboard;
