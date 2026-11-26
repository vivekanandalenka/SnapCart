"use client";
import { Leaf, ShoppingBasket, Smartphone, Subtitles, Truck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { title } from "process";
import { motion } from "motion/react";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { getSocket } from "@/lib/socket";

function HeroSection() {

 
  const slides = [
    {
      id: 1,
      icon: (
        <Leaf className="w-20 h-20 sm:w-28 sm:h-28 text-green-400 drop-shadow-lg" />
      ),
      title: "Fresh Organic Groceries 🥬",
      Subtitle:
        "Farm-fresh fruits, vegetables, and daily essentials deliverd to you.",
      btntext: "Shop Now",
      bg: "https://media.istockphoto.com/id/487491992/photo/farmers-food-market-stall-with-variety-of-organic-vegetable.webp?a=1&b=1&s=612x612&w=0&k=20&c=111R7QB8Ki4IqN1gb3lT-cY0duGH3ZEHsK6j7hH9_3I=",
    },
    {
      id: 2,
      icon: (
        <Truck className="w-20 h-20 sm:w-28 sm:h-28 text-yellow-400 drop-shadow-lg" />
      ),
      title: "Fast and Reliable Delivery 🚚",
      Subtitle: "We ensure your groceries reach your doorstep in no time.",
      btntext: "Order Now",
      bg: "https://images.unsplash.com/photo-1683553170878-049f180627b0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    },
    {
      id: 3,
      icon: (
        <Smartphone className="w-20 h-20 sm:w-28 sm:h-28 text-blue-400 drop-shadow-lg" />
      ),
      title: "Shop Anytime,Anywhere 📱 ",
      Subtitle: "Easy and seamless online grocery shopping experience.",
      btntext: "Get Started",
      bg: "https://images.unsplash.com/photo-1695653422952-93bf055732fe?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxA3J3fDA%3D",
    },
  ];
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % (slides.length));
    }, 4000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="relative w-[98%] mx-auto mt-32 h-[70vh] rounded-3xl overflow-hidden shadow-2xl">
      <AnimatePresence mode="wait">
        <motion.div
        key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
        >
          <Image src={slides[current].bg} fill alt="slide" priority sizes="100vw" className="object-cover"/>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"/>
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 flex items-center justify-center text-center text-white px-6">
     <motion.div
     initial={{y:30,opacity:0}}
     animate={{y:0,opacity:1}}
     transition={{duration:0.6}}
     className="flex flex-col items-center justify-center gap-6 max-w-3xl"
     >
      <div className="bg-white/10 backdrop-blur-md p-6 rounded-full shadow-lg">
        {slides[current].icon}
      </div>
      <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight drop-shadow-lg">{slides[current].title}</h1>
      <p className="text-lg sm:text-xl text-gray-200 max-w-2xl">{slides[current].Subtitle}</p>
      <motion.button
      whileHover={{scale:1.9}}
      whileTap={{scale:0.96}}
      transition={{duration:0.2}}
      className="mt-4 bg-white text-green-700 hover:bg-green-100 px-8 py-3 rounded-full font-semibold shadow-lg transition-all duration-300 flex items-center gap-2"
      >
        <ShoppingBasket className="w-5 h-5"/>
        {slides[current].btntext}
      </motion.button>
     </motion.div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
      {slides.map((_,index)=>(
        <button 
        key={index}
        className={`w-3 h-3 rounded-full transition-all ${
        index === current ? "bg-white w-6":"bg-white/50"}`} />
      ))}
      </div>
    </div>
  );
}

export default HeroSection;