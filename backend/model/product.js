const mongoose = require("mongoose");

const eventDetailsSchema = new mongoose.Schema(
  {
    eventName: {
      type: String,
    },
    start_Date: {
      type: Date,
      required: function () {
        return this.parent().type === "event";
      },
    },
    Finish_Date: {
      type: Date,
      required: function () {
        return this.parent().type === "event";
      },
    },
    status: {
      type: String,
      default: "Running",
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["normal", "event"],
    default: "normal",
    index: true,
  },
  eventDetails: {
    type: eventDetailsSchema,
    default: undefined,
  },
  name: {
    type: String,
    required: [true, "Please enter your product name!"],
  },
  description: {
    type: String,
    required: [true, "Please enter your product description!"],
  },
  category: {
    type: String,
    required: [true, "Please enter your product category!"],
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
  },
  tags: {
    type: String,
  },
  originalPrice: {
    type: Number,
  },
  discountPrice: {
    type: Number,
    required: [true, "Please enter your product price!"],
  },
  stock: {
    type: Number,
    required: [true, "Please enter your product stock!"],
  },
  images: [
    {
      type: String,
    },
  ],
  brand: {
    type: String,
  },
  warranty: {
    type: String,
  },
  origin: {
    type: String,
  },
  highlights: {
    type: String,
  },
  specifications: {
    type: Object,
  },
  attributes: [
    {
      name: {
        type: String,
      },
      values: [
        {
          type: String,
        },
      ],
    },
  ],

  reviews: [
    {
      user: {
        type: Object,
      },
      rating: {
        type: Number,
      },
      comment: {
        type: String,
      },
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      createdAt: {
        type: Date,
        default: Date.now(),
      },
    },
  ],
  ratings: {
    type: Number,
  },
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true,
  },
  shop: {
    type: Object,
    required: true,
  },
  sold_out: {
    type: Number,
    default: 0,
  },
  originalProductId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  status: {
    type: String,
    enum: ["Active", "Hidden", "Disabled"],
    default: "Active",
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

module.exports = mongoose.model("Product", productSchema);
