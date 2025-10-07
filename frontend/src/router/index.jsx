import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/common/Navbar';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Profile from '../pages/Profile';
import ImageDiagnosis from '../pages/ImageDiagnosis';
import Wearable from '../pages/Wearable';
import VirtualAssistant from '../pages/VirtualAssistant';
import HealthHistory from '../pages/HealthHistory';
import { AuthProvider } from '../hooks/useAuth';

// A component to protect routes
const ProtectedRoute = ({ element: Element }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    // Basic loading state
    return <div className="p-8 text-center text-gray-500">Loading...</div>;
  }

  // Check if user is logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return Element;
};

const AppRouter = () => (
  <AuthProvider>
    <BrowserRouter>
      <Navbar />
      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
          <Route path="/history" element={<ProtectedRoute element={<HealthHistory />} />} />
          
          {/* Public/Flow-through Routes */}
          <Route path="/symptom-analyzer" element={<VirtualAssistant />} /> {/* Using Assistant for Symptom analysis */}
          <Route path="/image-diagnosis" element={<ImageDiagnosis />} />
          <Route path="/wearable" element={<Wearable />} />
          <Route path="/virtual-assistant" element={<VirtualAssistant />} />
        </Routes>
      </main>
      {/* Basic Footer */}
      <footer className="w-full p-4 text-center text-sm text-gray-600 border-t mt-8">
        © 2024 HealthMitra. Contact: support@healthmitra.com
      </footer>
    </BrowserRouter>
  </AuthProvider>
);

export default AppRouter;