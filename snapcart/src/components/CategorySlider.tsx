"use client";
import Home from "@/app/page";
import {
  Apple,
  Baby,
  Box,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Coffee,
  Cookie,
  Flame,
  Heart,
  HomeIcon,
  Milk,
  Wheat,
} from "lucide-react";
import icon from "lucide-react/icons/";
import { color } from "motion";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

function CategorySlider() {
  const categories = [
    { id: 1, name: "Fruits & Vegetables", icon: Apple, color: "bg-green-300" },
    { id: 2, name: "Diary & Eggs", icon: Milk, color: "bg-yellow-300" },
    { id: 3, name: "Rice, Atta & Grains", icon: Wheat, color: "bg-orange-300" },
    { id: 4, name: "Snacks & Biscuits", icon: Cookie, color: "bg-pink-300" },
    { id: 5, name: "Spices & Masalas", icon: Flame, color: "bg-red-300" },
    { id: 6, name: "Beverages & Drinks", icon: Coffee, color: "bg-blue-300" },
    { id: 7, name: "personal Care", icon: Heart, color: "bg-purple-300" },
    {
      id: 8,
      name: "Household Essentials",
      icon: HomeIcon,
      color: "bg-lime-300",
    },
    { id: 9, name: "Instant & packaged Food", icon: Box, color: "bg-teal-300" },
    { id: 10, name: "Baby & Pet Care", icon: Baby, color: "bg-rose-300" },
  ];

  const [showLeft, setShowLeft] = useState<Boolean>();
  const [showRight, setShowRight] = useState<Boolean>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = direction == "left" ? -300 : 300;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    // console.log(scrollLeft);
    // console.log(clientWidth);
    // console.log(scrollWidth);
    setShowLeft(scrollLeft > 0);
    setShowRight(scrollLeft + clientWidth <= scrollWidth - 5);
  };
  useEffect(() => {
  const autoScroll = window.setInterval(() => {
    if (!scrollRef.current) return;

    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;

    if (scrollLeft + clientWidth >= scrollWidth - 5) {
      scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  }, 2000);

  return () => window.clearInterval(autoScroll);
}, []);

 useEffect(() => {
  const slider = scrollRef.current;

  if (!slider) return;

  slider.addEventListener("scroll", checkScroll);

  return () => slider.removeEventListener("scroll", checkScroll);
}, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: false, amount: 0.5 }}
      className="w-[90%] md:w-[80%] mx-auto mt-10 relative"
    >
      <h2 className="text-2xl md:text-3xl font-bold text-green-700 mb-6 text-center">
        🛒 Shop by Category
      </h2>
      {showLeft && (
        <button
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-green-100 rounded-full w-10 h-10 flex items-center justify-center
        transition-all"
          onClick={() => scroll("left")}
        >
          <ChevronsLeft className="w-6 h-6 text-green-700" />
        </button>
      )}

      <div
        className="flex gap-6 overflow-x-auto px-10 pb-4 scrollbar-hide scroll-smooth"
        ref={scrollRef}
      >
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.id}
              className={`min-w-[150px] md:min-w-[180px] flex flex-col items-center justify-center rounded-2xl ${cat.color} shadow-md hover:shadow-xl transition-all cursor-pointer`}
            >
              <div className="flex flex-col items-center justify-center p-5">
                <Icon className="w-10 h-1-0 text-green-700 mb-3" />
                <p className="text-center text-sm md:text-base font-semibold text-gray-700">
                  {cat.name}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
      {showRight && (
        <button
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-green-100 rounded-full w-10 h-10 flex items-center justify-center
        transition-all"
          onClick={() => scroll("right")}
        >
          <ChevronsRight className="w-6 h-6 text-green-700" />
        </button>
      )}
    </motion.div>
  );
}

export default CategorySlider;
