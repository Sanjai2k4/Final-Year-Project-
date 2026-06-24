import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Authentication from './Components/Authentication';
import Home from './Components/Home';
import CompleteProfile from './Components/Completeprofile';
import Navbar from './Components/Navbar';
import RoadmapView from './Components/RoadmapView';
import JobBoard from './Components/JobBoard';
import FakeJobDetector from './Components/FakeJobDetector';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Authentication />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <div className="min-h-screen bg-slate-50">
              <Navbar />
              <Routes>
                <Route path="/home" element={<Home />} />
                <Route path="/questions" element={<CompleteProfile />} />
                <Route path="/roadmap" element={<RoadmapView />} />
                <Route path="/detector" element={<FakeJobDetector />} />
                <Route path="/jobs" element={<JobBoard />} />
                <Route path="*" element={<Navigate to="/home" />} />
              </Routes>
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
