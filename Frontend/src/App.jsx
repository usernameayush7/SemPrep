import { useNavigate, Routes, Route } from "react-router-dom";

// Authentication pages
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import CompleteProfile from "./pages/auth/CompleteProfile.jsx";

// Student pages
import Dashboard from "./pages/dashboard/Dashboard.jsx";
import About from "./pages/dashboard/About.jsx";
import Subjects from "./pages/dashboard/Subjects.jsx";
import SubjectDetails from "./pages/dashboard/SubjectDetails.jsx";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AddVideo from "./pages/admin/AddVideo.jsx";

// Route protection
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import UploadResource from "./pages/admin/UploadResource.jsx";
import Notes from "./pages/dashboard/Notes.jsx";
import PYQs from "./pages/dashboard/PYQs.jsx";
import Community from "./pages/dashboard/Community.jsx";

import "./App.css";

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="welcome-container">
      <nav className="navbar">
        <h2>SemPrep</h2>
      </nav>

      <main className="hero">
        <h1>Your Academic Journey, Organized.</h1>

        <p>
          Access your notes, previous year questions, academic updates and
          student community in one place.
        </p>

        <div className="hero-buttons">
          <button onClick={() => navigate("/login")}>Sign in</button>

          <button onClick={() => navigate("/register")}>Create account</button>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/complete-profile" element={<CompleteProfile />} />

      {/* Student routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/dashboard/subjects" element={<Subjects />} />

        <Route
          path="/dashboard/subjects/:subjectId"
          element={<SubjectDetails />}
        />
        <Route path="/dashboard/notes" element={<Notes />} />

        <Route path="/dashboard/pyqs" element={<PYQs />} />

        <Route path="/dashboard/community" element={<Community />} />

        <Route path="/dashboard/about" element={<About />} />
      </Route>

      {/* Admin routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/admin/add-video" element={<AddVideo />} />

        <Route path="/admin/upload-resource" element={<UploadResource />} />
      </Route>
    </Routes>
  );
}

export default App;
