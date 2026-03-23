'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { courseAPI } from '../../services/api';
import Link from 'next/link';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'all') params.set('category', category);
      if (level !== 'all') params.set('level', level);
      const data = await courseAPI.getAll(params.toString());
      setCourses(data.courses || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category, level]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="page-content">
          <div className="page-header animate-in">
            <h1 className="page-title">Course Catalog</h1>
            <p className="page-subtitle">Explore our aerospace education library</p>
          </div>

          <form onSubmit={handleSearch} className="filters-bar">
            <input
              type="text"
              className="search-input"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="course-search"
            />
            <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)} id="filter-category">
              <option value="all">All Categories</option>
              <option value="aerodynamics">Aerodynamics</option>
              <option value="navigation">Navigation</option>
              <option value="meteorology">Meteorology</option>
              <option value="regulations">Regulations</option>
              <option value="flight-mechanics">Flight Mechanics</option>
              <option value="safety">Safety</option>
              <option value="general">General</option>
            </select>
            <select className="filter-select" value={level} onChange={(e) => setLevel(e.target.value)} id="filter-level">
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
          </form>

          {loading ? (
            <div className="loading-spinner"><div className="spinner"></div></div>
          ) : courses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <h3>No courses found</h3>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="course-grid">
              {courses.map((course) => (
                <Link href={`/courses/${course._id}`} key={course._id} className="course-card animate-in">
                  <div className="course-card-thumb">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                    </svg>
                  </div>
                  <div className="course-card-body">
                    <span className="course-card-category">{course.category}</span>
                    <h3 className="course-card-title">{course.title}</h3>
                    <p className="course-card-desc">{course.description}</p>
                    <div className="course-card-meta">
                      <span>{course.totalLessons || 0} lessons</span>
                      <span className={`course-card-level level-${course.level}`}>{course.level}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
