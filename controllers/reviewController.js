import Review from '../models/reviewModel.js';
import Student from '../models/userModel.js';

// Get top-rated reviews
export const getTopRatedReviews = async (req, res) => {
  try {
    const { courseId } = req.params;

    const reviews = await Review.find({ course: courseId })
      .sort({ rating: -1, createdAt: -1 })  
      .populate('user', 'name email')  
      .exec();

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    console.error('Error fetching top-rated reviews:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Add a review
export const addReview = async (req, res) => {
  try {
    const userId = req.user.id; 
    const { rating, comment ,courseId} = req.body;

    const student = await Student.findById(userId).populate('enrolledCourses.course');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
 
    console.log(student.enrolledCourses)
    console.log(courseId)
    const isEnrolled = student.enrolledCourses.some((ec) => ec.course._id.toString() === courseId);

    if (!isEnrolled) {
      return res.status(403).json({ success: false, message: 'You must be enrolled in the course to leave a review' });
    }

    const existingReview = await Review.findOne({ user: userId, course: courseId });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this course' });
    }

    const review = await Review.create({
      user: userId,
      course: courseId,
      rating,
      comment,
    });

    res.status(201).json({ success: true, message: 'Review added successfully', review });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
// Get reviews by a specific student
export const getReviewsByStudentForCourse = async (req, res) => {
  try {
    const userId = req.user.id; // Authenticated user ID
    const { courseId } = req.params; // The specific course ID

    // Fetch reviews by the student for the given course
    const reviews = await Review.find({ user: userId, course: courseId })
      .populate("course", "title thumbnail") // Populate course details
      .sort({ createdAt: -1 }) // Sort by most recent reviews
      .exec();

    if (!reviews.length) {
      return res.status(404).json({
        success: false,
        message: "No reviews found for this course by the student",
      });
    }

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    console.error("Error fetching reviews by student for course:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Edit a review
export const editReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id; // Authenticated user ID
    const { rating, comment } = req.body;

    // Find the review and ensure it belongs to the user
    const review = await Review.findOne({ _id: reviewId, user: userId });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found or access denied' });
    }

    // Update the review
    review.rating = rating || review.rating;
    review.comment = comment || review.comment;
    await review.save();

    res.status(200).json({ success: true, message: 'Review updated successfully', review });
  } catch (error) {
    console.error('Error editing review:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Delete a review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id; // Authenticated user ID

    // Find the review and ensure it belongs to the user
    const review = await Review.findOneAndDelete({ _id: reviewId, user: userId });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found or access denied' });
    }

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}; 
// Add a review (Admin)
export const addReviewByAdmin = async (req, res) => {
  try {
    const { rating, comment, courseId } = req.body;

    if (!rating || !courseId || !userId) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    // Check if the user has already reviewed the course
    const existingReview = await Review.findOne({  course: courseId });

    if (existingReview) {
      return res.status(400).json({ success: false, message: "User has already reviewed this course." });
    }

    const review = await Review.create({
      user: userId,
      course: courseId,
      rating,
      comment,
    });

    res.status(201).json({ success: true, message: "Review added successfully.", review });
  } catch (error) {
    console.error("Error adding review by admin:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// Update a review (Admin)
export const updateReviewByAdmin = async (req, res) => {
  try {
    const { rating, comment,reviewId } = req.body;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }

    // Update review fields
    review.rating = rating || review.rating;
    review.comment = comment || review.comment;

    await review.save();

    res.status(200).json({ success: true, message: "Review updated successfully.", review });
  } catch (error) {
    console.error("Error updating review by admin:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

export const filterAndSearchReviewsWithPagination = async (req, res) => {
  try {
    const {
      courseId,
      userId,
      minRating,
      maxRating,
      keyword,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    // Add filters based on query parameters
    if (courseId) filter.course = courseId;
    if (userId) filter.user = userId;
    if (minRating) filter.rating = { ...filter.rating, $gte: Number(minRating) };
    if (maxRating) filter.rating = { ...filter.rating, $lte: Number(maxRating) };
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (keyword) filter.comment = { $regex: keyword, $options: "i" };

    // Pagination options
    const skip = (page - 1) * limit;
    const totalReviews = await Review.countDocuments(filter); // Get total number of reviews
    const reviews = await Review.find(filter)
      .populate("user", "name email")
      .populate("course", "title")
      .sort({ createdAt: -1 }) // Sort by most recent
      .skip(skip)
      .limit(Number(limit));

    const totalPages = Math.ceil(totalReviews / limit);

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        totalReviews,
        currentPage: Number(page),
        totalPages,
        limit: Number(limit),
      },
    });
  } catch (error) {
    console.error("Error filtering and searching reviews with pagination:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

