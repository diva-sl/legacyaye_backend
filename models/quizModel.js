import mongoose from 'mongoose';

// Schema for individual questions
const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true }, // The question text
  options: [
    {
      optionText: { type: String, required: true }, // The text of the option
      isCorrect: { type: Boolean, default: false }, // Whether this option is correct
    },
  ],
  explanation: { type: String }, // Optional explanation for the correct answer
});

// Schema for quizzes
const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true }, // Quiz title
    description: { type: String }, // Quiz description
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }, // Associated course
    questions: [questionSchema], // Array of questions
    duration: { type: Number, required: true }, // Duration in minutes
    maxMarks: { type: Number, required: true }, // Maximum marks for the quiz
    passingMarks: { type: Number, required: true }, // Passing marks for the quiz
  },
  { timestamps: true }
);

// Create the Quiz model
const Quiz = mongoose.model('Quiz', quizSchema);

export default Quiz;
