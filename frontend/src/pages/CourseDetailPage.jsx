import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ensureUrl = (url = '') => {
  const value = url.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
};

const getYoutubeEmbedUrl = (url = '') => {
  try {
    const normalized = ensureUrl(url);
    const parsed = new URL(normalized);

    if (parsed.hostname.includes('youtu.be')) {
      const videoId = parsed.pathname.replace('/', '');
      return `https://www.youtube.com/embed/${videoId}`;
    }

    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch (error) {
    return '';
  }
  return '';
};

const LessonPreview = ({ lesson }) => {
  if (!lesson) {
    return (
      <div className="empty-state h-100 d-flex align-items-center justify-content-center text-center">
        <div>
          <h5 className="fw-bold mb-2">Select a lesson</h5>
          <p className="mb-0 text-muted">Choose a lecture from the list to preview it here.</p>
        </div>
      </div>
    );
  }

  const link = ensureUrl(lesson.videoUrl);
  const embedUrl = getYoutubeEmbedUrl(link);

  return (
    <div className="card h-100">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div>
            <div className="badge-soft text-bg-dark mb-2">Lecture Preview</div>
            <h4 className="fw-bold mb-1">{lesson.title}</h4>
            {lesson.content && <p className="text-muted mb-0">{lesson.content}</p>}
          </div>
        </div>

        {embedUrl ? (
          <iframe
            className="video-frame"
            src={embedUrl}
            title={lesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : link ? (
          <video className="video-frame" controls src={link} />
        ) : (
          <div className="empty-state text-center">
            <h6 className="fw-bold">No lecture link was added</h6>
            <p className="mb-0 text-muted">The lesson still shows content, but no video URL was saved.</p>
          </div>
        )}

        {link && (
          <div className="mt-3">
            <a className="btn btn-primary" href={link} target="_blank" rel="noreferrer">
              Open Lecture Link
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

const CourseDetailPage = () => {
  const { id } = useParams();
  const { user, isLoggedIn } = useAuth();
  const [course, setCourse] = useState(null);
  const [message, setMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const loadCourse = async () => {
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data);
      setSelectedIndex(0);
    };
    loadCourse();
  }, [id]);

  const selectedLesson = useMemo(() => {
    if (!course?.lessons?.length) return null;
    return course.lessons[selectedIndex] || course.lessons[0] || null;
  }, [course, selectedIndex]);

  const handleEnroll = async () => {
    try {
      const { data } = await api.post('/enrollments', { courseId: id });
      setMessage(data.message || 'Enrolled');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong');
    }
  };

  if (!course) {
    return (
      <div className="container page-shell">
        <div className="empty-state text-center">
          <div className="fw-bold fs-4 mb-2">Loading course...</div>
          <p className="mb-0 text-muted">Please wait while the lesson details load.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-shell">
      <div className="course-hero p-4 p-md-5 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <div className="badge-soft mb-3">Course detail</div>
            <h2 className="section-title mb-2">{course.title}</h2>
            <p className="opacity-75 mb-3">{course.description}</p>
            <div className="d-flex flex-wrap gap-2">
              <span className="badge-soft">Category: {course.category}</span>
              <span className="badge-soft">Instructor: {course.instructor?.name || 'N/A'}</span>
              <span className="badge-soft">Price: Rs. {course.price}</span>
            </div>
          </div>
          <div className="col-lg-4 text-lg-end">
            {isLoggedIn && user?.role === 'student' && (
              <button className="btn btn-light btn-lg px-4" onClick={handleEnroll}>Enroll Now</button>
            )}
          </div>
        </div>
      </div>

      {message && <div className="alert alert-info rounded-4 shadow-sm">{message}</div>}

      <div className="row g-4 align-items-stretch">
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-3">Lessons</h4>
              {course.lessons?.length ? (
                <div className="d-grid gap-3">
                  {course.lessons.map((lesson, index) => {
                    const link = ensureUrl(lesson.videoUrl);
                    return (
                      <button
                        key={lesson._id}
                        className={`lesson-pill text-start p-3 border-0 ${selectedIndex === index ? 'shadow-sm' : ''}`}
                        onClick={() => setSelectedIndex(index)}
                      >
                        <div className="d-flex justify-content-between gap-2">
                          <strong>{lesson.title}</strong>
                          {link ? <span className="text-primary fw-semibold">Open</span> : <span className="text-muted">Text</span>}
                        </div>
                        {lesson.content && <div className="small text-muted mt-2">{lesson.content}</div>}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state text-center">
                  <h6 className="fw-bold">No lessons uploaded yet</h6>
                  <p className="mb-0 text-muted">When the instructor adds lectures, they will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <LessonPreview lesson={selectedLesson} />
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
