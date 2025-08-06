import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import Student from "../models/userModel.js";
import { Lecture } from "../models/courseModel.js";

// Initialize the S3 client
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// export const getLessonVideo = async (req, res) => {
//   try {
//     const { lessonId } = req.params; // The requested lesson's ID
//     const userId = req.user.id; // The logged-in user's ID

//     // Fetch the student with their enrolled courses and associated sections and lectures
//     const student = await Student.findById(userId).populate({
//       path: "enrolledCourses.course",
//       populate: {
//         path: "sections.lectures",
//         select: "_id title videoUrl duration",
//       },
//     });

//     if (!student) {
//       return res.status(404).json({ success: false, message: "Student not found" });
//     }

//     let hasAccess = false;
//     let foundLecture = null;

//     // Loop through enrolled courses
//     for (const enrolledCourse of student.enrolledCourses) {
//       const course = enrolledCourse.course;

//       // Check all sections and lectures within the course
//       for (const section of course.sections || []) {
//         const lecture = section.lectures.find((lecture) => lecture._id.toString() === lessonId);
//         if (lecture) {
//           hasAccess = true;
//           foundLecture = lecture;
//           break;
//         }
//       }

//       if (hasAccess) break; // Exit early if access is granted
//     }

//     if (!hasAccess) {
//       return res.status(403).json({
//         success: false,
//         message: "You do not have access to this lesson",
//       });
//     }

//     if (!foundLecture) {
//       return res.status(404).json({ success: false, message: "Lesson not found" });
//     }

//     const videoKey = foundLecture.videoUrl.split("amazonaws.com/")[1];

//     if (!videoKey) {
//       return res.status(400).json({ success: false, message: "Invalid video URL" });
//     }

     
//     const params = {
//       Bucket: process.env.S3_BUCKET_NAME,  
//       Key: videoKey,
//     };

//     const command = new GetObjectCommand(params);

//     // Use `getSignedUrl` to generate the pre-signed URL
//     const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 }); // 1-hour expiration

//     return res.status(200).json({
//       success: true,
//       message: "Video streaming URL generated",
//       data: {
//         signedUrl,
//         lesson: {
//           title: foundLecture.title,
//           duration: foundLecture.duration,
//         },
//       },
//     });
//   } catch (error) {
//     console.error("Error streaming lesson video:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// };
export const getLessonVideo = async (req, res) => {
  try {
    const { lessonId } = req.params; // The requested lesson's ID
    const userId = req.user.id; // The logged-in user's ID

    // Fetch the student with their enrolled courses and associated sections and lectures
    const student = await Student.findById(userId).populate({
      path: "enrolledCourses.course",
      populate: {
        path: "sections.lectures",
        select: "_id title videoUrl duration",
      },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    let hasAccess = false;
    let foundLecture = null;

    // Loop through enrolled courses
    for (const enrolledCourse of student.enrolledCourses) {
      const course = enrolledCourse.course;

      // Check all sections and lectures within the course
      for (const section of course.sections || []) {
        const lecture = section.lectures.find((lecture) => lecture._id.toString() === lessonId);
        if (lecture) {
          hasAccess = true;
          foundLecture = lecture;
          break;
        }
      }

      if (hasAccess) break; // Exit early if access is granted
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this lesson",
      });
    }

    if (!foundLecture) {
      return res.status(404).json({ success: false, message: "Lesson not found" });
    }

    // Return the video URL directly
    return res.status(200).json({
      success: true,
      message: "Video URL retrieved successfully",
      data: {
        videoUrl: foundLecture.videoUrl,
        lesson: {
          title: foundLecture.title,
          duration: foundLecture.duration,
        },
      },
    });
  } catch (error) {
    console.error("Error retrieving lesson video URL:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
