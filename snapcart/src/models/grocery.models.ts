import mongoose from "mongoose";

export interface IGrocery {
  _id?: mongoose.Types.ObjectId;
  name: string;
  category: string;
  price: string;
  unit: string;
  image: string;
  createdAt?: Date;
  updatedAt?: Date;
}
const grocerySchema = new mongoose.Schema<IGrocery>(
  {
    name: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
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
      ],
      required: true,
    },
    price: {
      type: String,
      required: true,
    },
    unit: {
      type: String,
      required: true,
      enum:[
        "kg","g", "litter", "ml", "piece", "pack"
      ]
    },
    image: {
      type: String,
      required: true,
      
    },
  },
  {
    timestamps: true,
  },
);

const Grocery=mongoose.models.Grocery || mongoose.model("Grocery",grocerySchema)

export default Grocery