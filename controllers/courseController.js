import {Course,Lecture} from "../models/courseModel.js";
import mongoose from "mongoose";
import AWS from "aws-sdk"
import s3 from "../config/s3.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

 

export const createCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      level,
      price,
      offerPrice,
 
      duration,
      lessons,
  
      certifications,
 
    } = req.body;

    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ error: 'Invalid category ID' });
    }

    // Create new course
    const course = await Course.create({
      title,
      description,
      category: new mongoose.Types.ObjectId(category),
      level,
      price,
      offerPrice,
 
      duration,
      lessons,
      certifications: certifications || false, // Default to false if not provided
      createdBy:req.user.id
   
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course,
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create course',
      error: error.message,
    });
  }
};


// Get course by ID
export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id)
      .populate("category", "name")  

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json(course);
  } catch (error) {
    console.error("Error fetching course:", error);
    res.status(500).json({ message: "Failed to fetch course" });
  }
};

// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   region: process.env.AWS_REGION,
// });

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

 
    const existingCourse = await Course.findById(id);
    if (!existingCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    // If a new file is uploaded, delete the old one from S3
    if (req.file) {
      const previousFileKey = existingCourse.thumbnail?.split(".amazonaws.com/")[1]; // Extract S3 key from URL
      if (previousFileKey) {
        await s3
          .deleteObject({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: previousFileKey,
          })
          .promise();
      }

      // Update the new thumbnail URL
      updateData.thumbnail = req.file.location;
    }

    // Update the course in the database
    const updatedCourse = await Course.findByIdAndUpdate(id, updateData, {
      new: true, // Return the updated document
      runValidators: true, // Validate fields
    });

    res.status(200).json(updatedCourse);
  } catch (error) {
    console.error("Error updating course:", error);
    res.status(500).json({ message: "Failed to update course" });
  }
};

// Add Curriculum Sections and Lectures
export const updateCurriculum = async (req, res) => {
  try {
    const { id } = req.params;
    const { sections } = req.body;

    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { sections },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json(updatedCourse);
  } catch (error) {
    console.error("Error updating curriculum:", error);
    res.status(500).json({ message: "Failed to update curriculum" });
  }
};

// Update Course Requirements
export const updateRequirements = async (req, res) => {
  try {
    const { id } = req.params;
    const { requirements } = req.body;

    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { requirements },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json(updatedCourse);
  } catch (error) {
    console.error("Error updating requirements:", error);
    res.status(500).json({ message: "Failed to update requirements" });
  }
};

// Upload Course Media (Image or Video)
export const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    res.status(200).json({ fileUrl: req.file.location });
  } catch (error) {
    console.error("Error uploading media:", error);
    res.status(500).json({ message: "Failed to upload media" });
  }
};

// Delete a course
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({success:true, message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({ message: "Failed to delete course" });
  }
};


// export const getAllCourses = async (req, res) => {
//   try {
//     // Get pagination parameters
//     const page = parseInt(req.query.page) || 1; // Default page is 1
//     const limit = parseInt(req.query.limit) || 10; // Default limit is 10
//     const skip = (page - 1) * limit;

//     // Get total number of courses
//     const totalCourses = await Course.countDocuments();

//     // Fetch courses with pagination
//     const courses = await Course.find()
//       .select("title thumbnail price offerPrice category") // Select only required fields
//       .populate({
//         path: "category", 
//         select: "name",  
//       })
//       .skip(skip)
//       .limit(limit)
//       .sort({ createdAt: -1 }) // Sort by createdAt in descending order
//       .exec();
// console.log(courses)
//     // Response
//     res.status(200).json({
//       success: true,
//       totalCourses,
//       currentPage: page,
//       totalPages: Math.ceil(totalCourses / limit),
//       courses: courses.map((course) => ({
//         _id: course._id,
//         title: course.title,
//         // category: course.category.name,  
//         thumbnail: course.thumbnail,
//         price: course.price,
//         offerPrice: course.offerPrice,
//       })),
//     });
//   } catch (error) {
//     console.error("Error fetching courses:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch courses. Please try again later.",
//     });
//   }
// };
export const getAllCourses = async (req, res) => {
  try {
    // Get pagination parameters
    const page = parseInt(req.query.page) || 1; // Default page is 1
    const limit = parseInt(req.query.limit) || 10; // Default limit is 10
    const skip = (page - 1) * limit;
    const searchQuery = req.query.search || ""; // Get search query

    // Build search filter
    const searchFilter = searchQuery
      ? { title: { $regex: searchQuery, $options: "i" } } // Case-insensitive search
      : {};

    // Get total number of courses matching the search
    const totalCourses = await Course.countDocuments(searchFilter);

    // Fetch courses with pagination and search
    const courses = await Course.find(searchFilter)
      .select("title thumbnail price offerPrice category") // Select only required fields
      .populate({
        path: "category",
        select: "name",
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }) // Sort by createdAt in descending order
      .exec();

    console.log(courses);

    // Response
    res.status(200).json({
      success: true,
      totalCourses,
      currentPage: page,
      totalPages: Math.ceil(totalCourses / limit),
      courses: courses.map((course) => ({
        _id: course._id,
        title: course.title,
        // category: course.category.name,
        thumbnail: course.thumbnail,
        price: course.price,
        offerPrice: course.offerPrice,
      })),
    });
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses. Please try again later.",
    });
  }
};
export const getCoursesByCategory = async (req, res) => {
  try {
    const { categoryId, search = "", page = 1, limit = 10 } = req.body; // Extract parameters from the body
    const skip = (page - 1) * limit;

    // Build the query dynamically
    const query = {};

    // If categoryId is provided and not 'all', validate and add to query
    if (categoryId && categoryId !== "all") {
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID format.",
        });
      }
      query.category = categoryId;
    }

    // If a search term is provided, add it to the query
    if (search.trim()) {
      query.title = { $regex: search, $options: "i" }; // Case-insensitive partial match
    }

    // Get the total number of courses that match the query
    const totalCourses = await Course.countDocuments(query);

    // Fetch the courses with pagination
    const courses = await Course.find(query)
      .select("title thumbnail price offerPrice category")
      .populate({
        path: "category",
        select: "name",
      })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .sort({ createdAt: -1 });

    // Send response
    res.status(200).json({
      success: true,
      totalCourses,
      currentPage: parseInt(page, 10),
      totalPages: Math.ceil(totalCourses / limit),
      courses: courses.map((course) => ({
        _id: course._id,
        title: course.title,
        category: course.category?.name || "Unknown",
        thumbnail: course.thumbnail,
        price: course.price,
        offerPrice: course.offerPrice,
      })),
    });
  } catch (error) {
    console.error("Error fetching courses by category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses. Please try again later.",
    });
  }
};

export const streamVideo=async (req, res) => {
  try {
    const lectureId = req.params.lectureId;

    // Fetch lecture from database
    const lecture = await Lecture.findById(lectureId);
    if (!lecture) return res.status(404).json({ message: 'Lecture not found' });

    // Generate pre-signed URL for video
    const params = {
      Bucket: 'elearnigcourses',
      Key: lecture.videoUrl, // Path to the video file in S3
      Expires: 60 * 5, // URL expires in 5 minutes
    };
    const signedUrl = await s3.getSignedUrlPromise('getObject', params);

    
    res.json({ videoUrl: signedUrl });
  } catch (error) {
    console.error('Error serving video:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}