const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      maxlength: [180, "Title cannot exceed 180 characters"],
    },
    excerpt: {
      type: String,
      required: [true, "Short excerpt is required"],
      trim: true,
      maxlength: [320, "Excerpt cannot exceed 320 characters"],
    },
    content: {
      type: String,
      required: [true, "Blog content is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Technology", "Programming", "Design", "Career", "Lifestyle", "General"],
      default: "Technology",
      index: true,
    },
    featuredImage: {
      type: String,
      trim: true,
      default: "",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Published",
    },
  },
  {
    timestamps: true,
  }
);

// Text index to accelerate search queries across title, excerpt, and content
postSchema.index({ title: "text", excerpt: "text", content: "text" });

module.exports = mongoose.model("Post", postSchema);