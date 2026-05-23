import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const MyCoursesPage = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/enrollments/my-courses');
        setItems(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load enrolled courses');
      }
    };
    load();
  }, []);

  return (
    <div className="fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <div className="badge-soft text-bg-dark mb-2">Student dashboard</div>
          <h2 className="section-title mb-1">My Courses</h2>
          <p className="section-subtitle mb-0">Continue learning from your enrolled courses.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        {items.map((item) => (
          <div className="col-md-6" key={item._id}>
            <div className="card h-100 animated-card">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between gap-2 mb-2">
                  <span className="badge-soft text-bg-dark">{item.course?.category}</span>
                  <span className="text-muted small">Progress: {item.progress}%</span>
                </div>
                <h5 className="fw-bold">{item.course?.title}</h5>
                <p className="text-muted">{item.course?.description}</p>
                <Link to={`/courses/${item.course?._id}`} className="btn btn-primary btn-sm">Open Course</Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!items.length && (
        <div className="empty-state text-center mt-4">
          <h5 className="fw-bold">You are not enrolled in any course yet.</h5>
          <p className="mb-0 text-muted">Browse courses and enroll to start learning.</p>
        </div>
      )}
    </div>
  );
};

export default MyCoursesPage;
