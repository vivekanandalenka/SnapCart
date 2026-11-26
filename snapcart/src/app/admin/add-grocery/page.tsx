
"use client";

import { ArrowLeft, Loader, PlusCircle, Upload, Trash2 } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import React, { ChangeEvent, FormEvent, useState } from "react";
import Image from "next/image";
import axios from "axios";

const categories = [
  "Fruits & Vegetables",
  "Diary & Eggs",
  "Rice, Atta & Grains",
  "Snacks & Biscuits",
  "Spices & Masalas",
  "Beverages & Drinks",
  "personal Care",
  "Household Essentials",
  "Instant & packaged Food",
  "Baby & Pet Care",
];

const units = ["kg", "g", "litter", "ml", "piece", "pack"];

interface GroceryForm {
  id: number;
  name: string;
  category: string;
  unit: string;
  price: string;
  image: File | null;
  preview: string | null;
}

function AddGrocery() {

  const [groceries, setGroceries] = useState<GroceryForm[]>([
    {
      id: Date.now(),
      name: "",
      category: "",
      unit: "",
      price: "",
      image: null,
      preview: null,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Add another grocery
  const addGrocery = () => {
    setGroceries((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        name: "",
        category: "",
        unit: "",
        price: "",
        image: null,
        preview: null,
      },
    ]);
  };

  // Remove grocery
  const removeGrocery = (id: number) => {
    setGroceries((prev) => {
      const grocery = prev.find((item) => item.id === id);

      if (grocery?.preview) {
        URL.revokeObjectURL(grocery.preview);
      }

      return prev.filter((item) => item.id !== id);
    });
  };

  // Handle input changes
  const handleChange = (
    id: number,
    field: "name" | "category" | "unit" | "price",
    value: string
  ) => {
    setGroceries((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  // Handle image upload
  const handleImageChange = (
    e: ChangeEvent<HTMLInputElement>,
    id: number
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const preview = URL.createObjectURL(file);

    setGroceries((prev) =>
      prev.map((item) => {
        if (item.id === id) {

          if (item.preview) {
            URL.revokeObjectURL(item.preview);
          }

          return {
            ...item,
            image: file,
            preview: preview,
          };
        }

        return item;
      })
    );

    e.target.value = "";
  };

  // Submit all groceries
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (groceries.length === 0) {
      setMessage("Please add at least one grocery.");
      return;
    }

    if (groceries.some((item) => !item.image)) {
      setMessage("Please upload an image for every grocery.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {

      const formData = new FormData();

      const groceryDetails = groceries.map((item) => ({
        name: item.name,
        category: item.category,
        unit: item.unit,
        price: item.price,
      }));

      formData.append(
        "groceries",
        JSON.stringify(groceryDetails)
      );

      groceries.forEach((item, index) => {
        if (item.image) {
          formData.append(`image_${index}`, item.image);
        }
      });

      const result = await axios.post(
        "/api/admin/add-grocery",
        formData
      );

      console.log(result.data);

      setMessage("All groceries added successfully!");

      groceries.forEach((item) => {
        if (item.preview) {
          URL.revokeObjectURL(item.preview);
        }
      });

      setGroceries([
        {
          id: Date.now(),
          name: "",
          category: "",
          unit: "",
          price: "",
          image: null,
          preview: null,
        },
      ]);

    } catch (error) {

      console.log(error);

      if (axios.isAxiosError(error)) {
        setMessage(
          error.response?.data?.message ||
          "Failed to add groceries"
        );
      } else {
        setMessage("Something went wrong");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-green-50 to-white py-16 px-4 relative">

      <Link
        href={"/"}
        className="absolute top-6 left-6 flex items-center gap-2
        text-green-700 font-semibold bg-white px-4 py-2 rounded-full
        shadow-md hover:bg-green-100 hover:shadow-lg transition-all cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="hidden md:flex">Back to home</span>
      </Link>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white w-full max-w-2xl shadow-2xl rounded-3xl border border-green-100 p-8"
      >

        {/* Header */}
        <div className="flex flex-col items-center mb-8">

          <div className="flex items-center gap-3">
            <PlusCircle className="text-green-600 w-8 h-8" />

            <h1 className="text-2xl font-bold text-gray-800">
              Add Your Groceries
            </h1>
          </div>

          <p className="text-gray-500 text-sm mt-2 text-center">
            Add multiple grocery items at the same time.
          </p>

        </div>

        <form
          className="flex flex-col gap-6 w-full"
          onSubmit={handleSubmit}
        >

          {/* Grocery Forms */}
          {groceries.map((grocery, index) => (

            <div
              key={grocery.id}
              className="border border-green-200 rounded-2xl p-5 space-y-5 bg-green-50/30"
            >

              <div className="flex items-center justify-between">

                <h2 className="font-bold text-green-700 text-lg">
                  Grocery {index + 1}
                </h2>

                {groceries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeGrocery(grocery.id)}
                    className="flex items-center gap-1 text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 size={18} />
                    <span className="text-sm">Remove</span>
                  </button>
                )}

              </div>

              {/* Grocery Name */}
              <div>

                <label className="block text-gray-700 font-medium mb-1">
                  Grocery Name<span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  placeholder="eg: Sweets, Milk..."
                  value={grocery.name}
                  onChange={(e) =>
                    handleChange(grocery.id, "name", e.target.value)
                  }
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all"
                />

              </div>

              {/* Category and Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                <div>

                  <label className="block text-gray-700 font-medium mb-1">
                    Category<span className="text-red-500">*</span>
                  </label>

                  <select
                    value={grocery.category}
                    required
                    onChange={(e) =>
                      handleChange(grocery.id, "category", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all bg-white"
                  >

                    <option value="">Select Category</option>

                    {categories.map((cat,i) => (
                      <option key={i} value={cat}>
                        {cat}
                      </option>
                    ))}

                  </select>

                </div>

                <div>

                  <label className="block text-gray-700 font-medium mb-1">
                    Unit<span className="text-red-500">*</span>
                  </label>

                  <select
                    value={grocery.unit}
                    required
                    onChange={(e) =>
                      handleChange(grocery.id, "unit", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all bg-white"
                  >

                    <option value="">Select Unit</option>

                    {units.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              {/* Price */}
              <div>

                <label className="block text-gray-700 font-medium mb-1">
                  Price<span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="eg: 120"
                  required
                  value={grocery.price}
                  onChange={(e) =>
                    handleChange(grocery.id, "price", e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all"
                />

              </div>

              {/* Image Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-5">

                <label
                  htmlFor={`image-${grocery.id}`}
                  className="cursor-pointer flex items-center justify-center gap-2 bg-green-50 text-green-700 font-semibold border border-green-200 rounded-xl px-6 py-3 hover:bg-green-100 transition-all w-full sm:w-auto"
                >
                  <Upload className="w-5 h-5" />
                  Upload Image
                </label>

                <input
                  type="file"
                  id={`image-${grocery.id}`}
                  accept="image/*"
                  hidden
                  onChange={(e) =>
                    handleImageChange(e, grocery.id)
                  }
                />

                {grocery.preview && (
                  <Image
                    src={grocery.preview}
                    width={100}
                    height={100}
                    alt="Grocery image"
                    unoptimized
                    className="rounded-xl shadow-md border border-gray-200 object-cover"
                  />
                )}

              </div>

            </div>

          ))}

          {/* Add Another Grocery */}
          <button
            type="button"
            onClick={addGrocery}
            disabled={loading}
            className="w-full border-2 border-dashed border-green-400 text-green-700 font-semibold py-3 rounded-xl hover:bg-green-50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <PlusCircle size={20} />
            Add Another Grocery
          </button>

          {/* Message */}
          {message && (
            <p className="text-center text-green-700 font-medium">
              {message}
            </p>
          )}

          {/* Save All Groceries */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.9 }}
            disabled={loading}
            className="mt-2 w-full bg-linear-to-r from-green-500 to-green-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >

            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Saving Groceries...
              </>
            ) : (
              "Save All Groceries"
            )}

          </motion.button>

        </form>

      </motion.div>

    </div>
  );
}

export default AddGrocery;
