import mongoose from "mongoose";

const CartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",  
      required: true,
    },
    courses: [
      {
        course: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course", 
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,  
        },
      },
    ],
  },
  { timestamps: true }  
);

const Cart = mongoose.model("Cart", CartSchema);

export default Cart;
