const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

const enrollInCourse = async (req, res) => {
  const { courseId } = req.body;
  if (!courseId) {
    return res.status(400).json({ message: 'courseId is required' });
  }

  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }

  const existing = await Enrollment.findOne({
    student: req.user._id,
    course: courseId
  });

  if (existing) {
    return res.status(200).json({ message: 'Already enrolled', enrollment: existing });
  }

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: courseId,
    progress: 0
  });

  res.status(201).json({ message: 'Enrolled successfully', enrollment });
};

const getMyCourses = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: 'course',
      populate: { path: 'instructor', select: 'name email role' }
    })
    .sort({ createdAt: -1 });

  res.json(enrollments);
};

module.exports = { enrollInCourse, getMyCourses };
