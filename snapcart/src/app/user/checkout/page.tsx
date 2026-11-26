
"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Building,
  CreditCard,
  CreditCardIcon,
  Home,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Search,
  Truck,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import axios from "axios";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

const CheckoutMap = dynamic(
  () => import("@/components/CheckoutMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        Loading map...
      </div>
    ),
  }
);

function Checkout() {
  const router = useRouter();

  const { userData } = useSelector(
    (state: RootState) => state.user
  );

  const { subTotal, deliveryFee, finalTotal, cartData } =
    useSelector((state: RootState) => state.cart);

  const [address, setAddress] = useState({
    fullName: userData?.name || "",
    mobile: userData?.mobile || "",
    city: "",
    state: "",
    pincode: "",
    fullAdress: "",
  });

  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [position, setPosition] =
    useState<[number, number] | null>(null);

  const [paymentMethod, setPaymentMethod] =
    useState<"cod" | "online">("cod");

  // Get current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
        },
        (err) => {
          console.log("Location error:", err);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        }
      );
    }
  }, []);

  // Fetch address from coordinates
  useEffect(() => {
    const fetchAddress = async () => {
      if (!position) return;

      try {
        const result = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${position[0]}&lon=${position[1]}&format=json`
        );

        const data = result.data.address;

        setAddress((prev) => ({
          ...prev,
          city:
            data.city ||
            data.town ||
            data.village ||
            data.county ||
            "",
          state: data.state || "",
          pincode: data.postcode || "",
          fullAdress: result.data.display_name || "",
        }));
      } catch (error) {
        console.log("Address fetch error:", error);
      }
    };

    fetchAddress();
  }, [position]);

  // Search city or area
  const handleSearchQuery = async () => {
    if (!searchQuery.trim()) {
      alert("Please enter a city or area name");
      return;
    }

    setSearchLoading(true);

    try {
      const result = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery.trim()
        )}`
      );

      const results = result.data;

      console.log("Search results:", results);

      if (results.length > 0) {
        const latitude = Number(results[0].lat);
        const longitude = Number(results[0].lon);

        // Update map position
        setPosition([latitude, longitude]);
      } else {
        alert("Location not found. Please try another location.");
      }
    } catch (error) {
      console.log("Search location error:", error);
      alert("Something went wrong while searching location");
    } finally {
      setSearchLoading(false);
    }
  };

  // Create order data
  const getOrderData = () => {
    if (!userData?._id) {
      alert("User information is not available. Please login again.");
      return null;
    }

    if (!cartData || cartData.length === 0) {
      alert("Your cart is empty");
      return null;
    }

    if (!position) {
      alert("Please select your delivery location");
      return null;
    }

    if (!finalTotal || finalTotal <= 0) {
      alert("Your order total is invalid");
      return null;
    }

    if (!address.fullName.trim()) {
      alert("Please enter your full name");
      return null;
    }

    if (!address.mobile.trim()) {
      alert("Please enter your mobile number");
      return null;
    }

    if (!address.fullAdress.trim()) {
      alert("Please enter your full address");
      return null;
    }

    const orderData = {
      userId: userData._id,

      items: cartData.map((item) => ({
        grocery: item._id,
        name: item.name,
        price: item.price,
        unit: item.unit,
        quantity: item.quantity,
        image: item.image,
      })),

      totalAmount: finalTotal,

      address: {
        fullName: address.fullName,
        mobile: address.mobile,
        city: address.city,
        state: address.state,
        fullAddres: address.fullAdress,
        pincode: address.pincode,
        latitude: position[0],
        longitude: position[1],
      },

      paymentMethod,
    };

    return orderData;
  };

  // Cash on Delivery
  const handleCod = async () => {
    const orderData = getOrderData();

    if (!orderData) return;

    try {
      const result = await axios.post(
        "/api/user/order",
        orderData
      );

      console.log("Order created successfully:", result.data);

      router.push("/user/order-sucess");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log(
          "Place order API error:",
          error.response?.data || error.message
        );

        alert(
          error.response?.data?.message ||
            "Unable to place your order. Please try again."
        );
      } else {
        console.log("Place order error:", error);
        alert("Something went wrong while placing your order");
      }
    }
  };

  // Online Payment
  const handleOnlinePayment = async () => {
    const orderData = getOrderData();

    if (!orderData) return;

    try {
      const result = await axios.post(
        "/api/user/payment",
        orderData
      );

      if (result.data?.url) {
        window.location.href = result.data.url;
      } else {
        alert("Payment URL was not received from the server");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log(
          "Online payment API error:",
          error.response?.data || error.message
        );

        alert(
          error.response?.data?.message ||
            "Unable to start online payment. Please try again."
        );
      } else {
        console.log("Online payment error:", error);
        alert("Something went wrong while starting payment");
      }
    }
  };

  // Get current location button
  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
        },
        (err) => {
          console.log("Location error:", err);
          alert("Unable to get your current location");
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <div className="w-[92%] md:w-[80%] mx-auto py-10 relative">
      <motion.button
        whileTap={{ scale: 0.97 }}
        className="absolute left-0 top-2 flex items-center gap-2 text-green-700 hover:text-green-800 font-semibold"
        onClick={() => router.push("/user/cart")}
      >
        <ArrowLeft size={16} />
        <span>Back to cart</span>
      </motion.button>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-3xl md:text-4xl font-bold text-green-700 text-center mb-10"
      >
        Checkout
      </motion.h1>

      {/* Delivery Address and Payment Method */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Delivery Address - Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MapPin className="text-green-700" />
            Delivery Adress
          </h2>

          <div className="space-y-4">
            <div className="relative">
              <User
                className="absolute left-3 top-3 text-green-600"
                size={18}
              />
              <input
                type="text"
                value={address.fullName}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    fullName: e.target.value,
                  })
                }
                className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
              />
            </div>

            <div className="relative">
              <Phone
                className="absolute left-3 top-3 text-green-600"
                size={18}
              />
              <input
                type="text"
                value={address.mobile}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    mobile: e.target.value,
                  })
                }
                className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
              />
            </div>

            <div className="relative">
              <Home
                className="absolute left-3 top-3 text-green-600"
                size={18}
              />
              <input
                type="text"
                value={address.fullAdress}
                placeholder="Full Address"
                onChange={(e) =>
                  setAddress({
                    ...address,
                    fullAdress: e.target.value,
                  })
                }
                className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="relative">
                <Building
                  className="absolute left-3 top-3 text-green-600"
                  size={18}
                />
                <input
                  type="text"
                  value={address.city}
                  placeholder="city"
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      city: e.target.value,
                    })
                  }
                  className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
                />
              </div>

              <div className="relative">
                <Navigation
                  className="absolute left-3 top-3 text-green-600"
                  size={18}
                />
                <input
                  type="text"
                  value={address.state}
                  placeholder="state"
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      state: e.target.value,
                    })
                  }
                  className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
                />
              </div>

              <div className="relative">
                <Search
                  className="absolute left-3 top-3 text-green-600"
                  size={18}
                />
                <input
                  type="text"
                  value={address.pincode}
                  placeholder="pincode"
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value,
                    })
                  }
                  className="pl-10 w-full border rounded-lg p-3 text-sm bg-gray-50"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              <input
                type="text"
                placeholder="search city or area..."
                className="flex-1 border rounded-lg p-3 text-sm focus:ring-green-500 outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearchQuery();
                  }
                }}
              />

              <button
                className="bg-green-600 text-white px-5 rounded-lg hover:bg-green-700 transition-all font-medium"
                onClick={handleSearchQuery}
                disabled={searchLoading}
              >
                {searchLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Search"
                )}
              </button>
            </div>

            {/* Leaflet Map */}
            {position && (
              <div className="w-full h-[350px] mt-5 rounded-xl overflow-hidden border border-gray-200 relative">
                <CheckoutMap
                  position={position}
                  setPosition={setPosition}
                />

                {/* Current Location Button */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  className="absolute bottom-4 right-4 bg-green-600 text-white shadow-lg rounded-full p-3 hover:bg-green-700 transition-all flex items-center justify-center z-[999]"
                  onClick={handleCurrentLocation}
                >
                  <LocateFixed />
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Payment Method - Right Side */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 h-fit"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CreditCard className="text-green-600" />
            Payment Method
          </h2>

          {/* Payment options */}
          <div className="space-y-4 mb-6">
            <button
              onClick={() => setPaymentMethod("cod")}
              className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
                paymentMethod === "cod"
                  ? "border-green-600 bg-green-50"
                  : "hover:bg-gray-50 duration-300"
              }`}
            >
              <Truck className="text-green-700" />
              <span className="font-medium text-gray-700">
                Cash on Delivery
              </span>
            </button>

            <button
              onClick={() => setPaymentMethod("online")}
              className={`flex items-center gap-3 w-full border rounded-lg p-3 transition-all ${
                paymentMethod === "online"
                  ? "border-green-600 bg-green-50"
                  : "hover:bg-gray-50 duration-300"
              }`}
            >
              <CreditCardIcon className="text-green-700" />
              <span className="font-medium text-gray-700">
                Pay Online (stripe)
              </span>
            </button>
          </div>

          <div className="border-t pt-4 text-gray-700 space-y-2 text-sm sm:text-base">
            <div className="flex justify-between">
              <span className="font-semibold">Subtotal</span>
              <span className="font-semibold text-green-700">
                ₹{subTotal}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="font-semibold">Delivery Fee</span>
              <span className="font-semibold text-green-700">
                ₹{deliveryFee}
              </span>
            </div>

            <div className="flex justify-between font-bold text-lg border-t pt-3">
              <span>Final Total</span>
              <span className="font-semibold text-green-700">
                ₹{finalTotal}
              </span>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.93 }}
            className="w-full mt-6 bg-green-600 text-white py-3 rounded-full hover:bg-green-700 transition-all font-semibold"
            onClick={() => {
              if (paymentMethod === "cod") {
                handleCod();
              } else {
                handleOnlinePayment();
              }
            }}
          >
            {paymentMethod === "cod"
              ? "Place Order"
              : "pay & Place Order"}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}

export default Checkout;
