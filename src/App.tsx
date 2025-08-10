import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import WageCalculator from './pages/WageCalculator';
import PostJob from './pages/PostJob';
import About from './pages/About';
import Contact from './pages/Contact';
import CourseEnroll from './pages/CourseEnroll';
import PersonalizedJobs from './pages/PersonalizedJobs';
import LearningTracks from './pages/LearningTracks';
import Dashboard from './pages/Dashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import CareerPathFinder from './pages/CareerPathFinder';
import Communities from './pages/Communities';

// Ensure environment variables are available
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

function App() {
  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={null}>
      <Router>
        <div className="min-h-screen bg-gray-900 text-white flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/calculator" element={<WageCalculator />} />
              <Route path="/post-job" element={<PostJob />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/course/:id" element={<CourseEnroll />} />
              <Route path="/personalized-jobs" element={<PersonalizedJobs />} />
              <Route path="/learning-tracks" element={<LearningTracks />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/employer" element={<EmployerDashboard />} />
              <Route path="/career-path" element={<CareerPathFinder />} />
              <Route path="/communities" element={<Communities />} />
            </Routes>
          </main>
          <Footer />
          <Toaster position="top-right" />
        </div>
      </Router>
    </SessionContextProvider>
  );
}

export default App;