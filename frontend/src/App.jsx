import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import EmployeeList from './components/EmployeeList';
import AttendanceManager from './components/AttendanceManager';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <header className="header">
          <div className="container">
            <h1 className="logo">HRMS Lite</h1>
            <p className="tagline">Human Resource Management System</p>
          </div>
        </header>

        <nav className="nav">
          <div className="container">
            <Link to="/" className="nav-link">Employees</Link>
            <Link to="/attendance" className="nav-link">Attendance</Link>
          </div>
        </nav>

        <main className="main">
          <div className="container">
            <Routes>
              <Route path="/" element={<EmployeeList />} />
              <Route path="/attendance" element={<AttendanceManager />} />
            </Routes>
          </div>
        </main>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2026 HRMS Lite. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
