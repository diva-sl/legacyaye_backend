import Cart from "../models/cartModel.js";
import { Course } from "../models/courseModel.js";
 

export const addToCart = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required.",
      });
    }

    const courseExists = await Course.findById(courseId);
    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    let cart = await Cart.findOne({ user: req.user.id }); // Renamed to 'cart'

    if (!cart) {
      cart = new Cart({ user: req.user.id, courses: [] }); // Renamed to 'cart'
    }

    // Check if the course is already in the cart
    const isAlreadyInCart = cart.courses.some(
      (item) => item.course.toString() === courseId
    );

    if (isAlreadyInCart) {
      return res.status(400).json({
        success: false,
        message: "Course is already in the Cart.",
      });
    }

    // Add the course to the cart
    cart.courses.push({ course: courseId });
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Course added to Cart successfully.",
    });
  } catch (error) {
    console.error("Error adding to Cart:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add course to Cart. Please try again later.",
    });
  }
};


export const getCart = async (req,res) => {
    try {
      
      const cart = await Cart.findOne({ user: req.user.id }).populate({
        path: "courses.course",
        select: "title thumbnail price",  
      });
  
      // return Cart ? Cart.courses : [];
      res.status(200).json({
        success: true,
        message: "Student details fetched successfully",
        data: cart,
      });
    } catch (error) {
      console.error(error);
      throw new Error("Failed to fetch Cart");
    }
  };
  
  export const removeFromCart = async (req, res) => {
    try {
      const { courseId } = req.body; // Extract courseId from the request body
      const userId = req.user.id; // Extract userId from the authenticated user
  console.log(courseId)
      if (!courseId) {
        return res.status(400).json({
          success: false,
          message: "Course ID is required.",
        });
      }
  
      const cart = await Cart.findOne({ user: userId });
  
      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found.",
        });
      }
  
      // Filter out the course to be removed
      const initialLength = cart.courses.length;
      cart.courses = cart.courses.filter(
        (item) => item.course.toString() !== courseId
      );
  
      // Check if the course was actually in the cart
      if (cart.courses.length === initialLength) {
        return res.status(404).json({
          success: false,
          message: "Course not found in the cart.",
        });
      }
  
      await cart.save();
  
      return res.status(200).json({
        success: true,
        message: "Course removed from cart successfully.",
      });
    } catch (error) {
      console.error("Error removing course from cart:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to remove course from cart. Please try again later.",
      });
    }
  };
  
