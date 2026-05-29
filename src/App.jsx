import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, BarChart, Filter, X, Menu } from 'lucide-react';
import { getJobs, getStats, applyForJob } from './api';
import './App.css';

// Mock data for development when backend is down
import { mockJobs, mockStats } from './mockData';

function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ totalJobs: 0, remoteJobs: 0, onsiteJobs: 0, hybridJobs: 0 });
  const [filters, setFilters] = useState({
    job_type: '',
    industry: '',
    skill_level: '',
    location: '',
    search: ''
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchJobs();
  }, [filters]);

  const fetchStats = async () => {
    try {
      const response = await getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats(mockStats);
    }
  };

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await getJobs(filters);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      // Filter mock jobs locally if backend is down
      const filtered = mockJobs.filter(job => {
        return (
          (!filters.job_type || job.job_type === filters.job_type) &&
          (!filters.industry || job.industry === filters.industry) &&
          (!filters.skill_level || job.skill_level === filters.skill_level) &&
          (!filters.location || job.location.toLowerCase().includes(filters.location.toLowerCase())) &&
          (!filters.search || job.title.toLowerCase().includes(filters.search.toLowerCase()) || job.company.toLowerCase().includes(filters.search.toLowerCase()))
        );
      });
      setJobs(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApply = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      job_id: selectedJob.id,
      name: formData.get('name'),
      email: formData.get('email'),
      cover_letter: formData.get('cover_letter'),
    };

    try {
      await applyForJob(data);
      setApplicationStatus('success');
      setTimeout(() => {
        setIsModalOpen(false);
        setApplicationStatus(null);
      }, 2000);
    } catch (error) {
      console.error('Error applying:', error);
      // Even if mock, show success for UX testing
      setApplicationStatus('success (mock)');
      setTimeout(() => {
        setIsModalOpen(false);
        setApplicationStatus(null);
      }, 2000);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="logo">
            <Briefcase size={32} />
            <h1>WorkAnywhere</h1>
          </div>
          <nav className="nav">
            <a href="#">Jobs</a>
            <a href="#">Employers</a>
            <a href="#">Resources</a>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <h2>Find Your Next Career Move</h2>
          <p>Aggregating remote and local jobs for everyone, everywhere.</p>
          <div className="search-bar">
            <div className="input-group">
              <Search className="icon" />
              <input 
                type="text" 
                name="search" 
                placeholder="Job title or company..." 
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
            <div className="input-group">
              <MapPin className="icon" />
              <input 
                type="text" 
                name="location" 
                placeholder="Location..." 
                value={filters.location}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container grid">
          <div className="stat-card">
            <h3>{stats.totalJobs}</h3>
            <p>Total Jobs</p>
          </div>
          <div className="stat-card">
            <h3>{stats.remoteJobs}</h3>
            <p>Remote</p>
          </div>
          <div className="stat-card">
            <h3>{stats.onsiteJobs}</h3>
            <p>Onsite</p>
          </div>
          <div className="stat-card">
            <h3>{stats.hybridJobs}</h3>
            <p>Hybrid</p>
          </div>
        </div>
      </section>

      <main className="container main-content">
        <aside className="filters">
          <div className="filter-header">
            <Filter size={20} />
            <h3>Filters</h3>
          </div>
          
          <div className="filter-group">
            <label>Job Type</label>
            <select name="job_type" value={filters.job_type} onChange={handleFilterChange}>
              <option value="">All Types</option>
              <option value="Remote">Remote</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Industry</label>
            <select name="industry" value={filters.industry} onChange={handleFilterChange}>
              <option value="">All Industries</option>
              <option value="Tech">Tech</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Retail">Retail</option>
              <option value="Hospitality">Hospitality</option>
              <option value="Trades">Trades</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Skill Level</label>
            <select name="skill_level" value={filters.skill_level} onChange={handleFilterChange}>
              <option value="">All Levels</option>
              <option value="Junior">Junior</option>
              <option value="Mid">Mid</option>
              <option value="Senior">Senior</option>
            </select>
          </div>
        </aside>

        <section className="job-list">
          {loading ? (
            <p>Loading jobs...</p>
          ) : jobs.length > 0 ? (
            jobs.map(job => (
              <div key={job.id} className="job-card" onClick={() => setSelectedJob(job)}>
                <div className="job-card-header">
                  <h4>{job.title}</h4>
                  <span className={`badge ${job.job_type.toLowerCase()}`}>{job.job_type}</span>
                </div>
                <p className="company">{job.company}</p>
                <div className="job-card-details">
                  <span><MapPin size={14} /> {job.location}</span>
                  <span><Briefcase size={14} /> {job.industry}</span>
                  <span className="salary">{job.salary_range}</span>
                </div>
                <div className="job-card-footer">
                  <span className="skill-badge">{job.skill_level}</span>
                  <button className="btn-small">View Details</button>
                </div>
              </div>
            ))
          ) : (
            <p>No jobs found matching your criteria.</p>
          )}
        </section>

        {selectedJob && (
          <section className="job-detail-panel">
            <div className="detail-header">
              <button className="close-btn" onClick={() => setSelectedJob(null)}><X /></button>
              <h2>{selectedJob.title}</h2>
              <p className="company-large">{selectedJob.company}</p>
            </div>
            <div className="detail-meta">
              <span><strong>Location:</strong> {selectedJob.location}</span>
              <span><strong>Type:</strong> {selectedJob.job_type}</span>
              <span><strong>Industry:</strong> {selectedJob.industry}</span>
              <span><strong>Level:</strong> {selectedJob.skill_level}</span>
              <span><strong>Salary:</strong> {selectedJob.salary_range}</span>
            </div>
            <div className="detail-description">
              <h3>Description</h3>
              <p>{selectedJob.description}</p>
            </div>
            <button className="btn-primary apply-btn" onClick={() => setIsModalOpen(true)}>Apply Now</button>
          </section>
        )}
      </main>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="modal-close" onClick={() => setIsModalOpen(false)}><X /></button>
            <h2>Apply for {selectedJob.title}</h2>
            <p>at {selectedJob.company}</p>
            
            {applicationStatus ? (
              <div className="success-message">
                <h3>Application Sent!</h3>
                <p>Status: {applicationStatus}</p>
              </div>
            ) : (
              <form onSubmit={handleApply}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" name="name" required />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" name="email" required />
                </div>
                <div className="form-group">
                  <label>Cover Letter</label>
                  <textarea name="cover_letter" rows="5" required></textarea>
                </div>
                <button type="submit" className="btn-primary">Submit Application</button>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 WorkAnywhere. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
