import Student from "../models/userModel.js";

export const getEnrolledCourseById = async (req, res) => {
  try {
    const { id } = req.params; // Enrolled Course ID
    const userId = req.user.id; // Authenticated user ID

    // Find the student by ID
    const student = await Student.findById(userId).populate({
      path: "enrolledCourses.course",
      select: "title description thumbnail sections lessons",
      populate: {
        path: "sections.lectures",
        select: "title description videoUrl duration materials requiresEnrollment",
      },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Find the specific enrolled course
    const enrolledCourse = student.enrolledCourses.find(
      (ec) => ec._id.toString() === id
    );

    if (!enrolledCourse) {
      return res
        .status(403)
        .json({ success: false, message: "You do not have access to this course" });
    }

    // Structure the response data with enrolled course details and course content
    const courseContent = {
      payment: enrolledCourse.payment,
      completedLessons: enrolledCourse.completedLessons,
      course: {
        _id: enrolledCourse.course._id,
        title: enrolledCourse.course.title,
        description: enrolledCourse.course.description,
        thumbnail: enrolledCourse.course.thumbnail,
        sections: enrolledCourse.course.sections.map((section) => ({
          title: section.title,
          lectures: section.lectures.map((lecture) => ({
            _id: lecture._id,
            title: lecture.title,
            description: lecture.description,
            videoUrl: lecture.videoUrl,
            duration: lecture.duration,
            materials: lecture.materials,
            requiresEnrollment: lecture.requiresEnrollment,
          })),
        })),
        lessons: enrolledCourse.course.lessons,
      },
      progress: enrolledCourse.progress,
      status: enrolledCourse.status,
      completed: enrolledCourse.progress === 100,
      enrolledDate: enrolledCourse.enrolledDate,
      lastAccessed: enrolledCourse.lastAccessed,
    };

    return res.status(200).json({
      success: true,
      data: courseContent,
    });
  } catch (error) {
    console.error("Error fetching enrolled course:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
