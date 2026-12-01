import mongoose from "mongoose";

const recipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Recipe name is required"],
      trim: true,
      maxlength: [100, "Recipe name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: [50, "Category cannot exceed 50 characters"],
    },
    prepMinutes: {
      type: Number,
      required: [true, "Preparation time is required"],
      min: [1, "Preparation time must be at least 1 minute"],
    },
    servings: {
      type: Number,
      required: [true, "Number of servings is required"],
      min: [1, "Servings must be at least 1"],
    },
    ingredients: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (items) => items.length > 0 && items.every(Boolean),
        message: "Add at least one non-empty ingredient",
      },
    },
    instructions: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (steps) => steps.length > 0 && steps.every(Boolean),
        message: "Add at least one non-empty instruction",
      },
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Recipe", recipeSchema);
