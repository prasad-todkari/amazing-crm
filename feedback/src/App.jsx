import { Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import Login from './pages/Login';
import AdminLayout from './components/layout/Layout';
import Home from './pages/Home';
import Feedback from './pages/Feedback';
import SiteMaster from './pages/admin/SiteMaster';
import UserMaster from './pages/admin/UserManagement';
import CustomerFeedback from './pages/feedbackform';
import ProtectedRoute from './hooks/Protected';
import QuestionSelector from './pages/manager/SiteQuestions';
import NotFound from './pages/NotFound'; 
import Unauthorized from './pages/Unauthorized';
import ChecklistForm from './pages/CheckList';
import ChecklistDashboard from './pages/checklistresponses';

function App() {
  const { token, user } = useAuth();
  const isAuthenticated = token && user?.role && user?.name;

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/form" element={<CustomerFeedback />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/checklist" element={<ChecklistForm />} />

      {/* Authenticated routes */}
      {isAuthenticated ? (
        <Route element={<AdminLayout userRole={user.role} userName={user.name} />}>
          <Route path="/" element={<Home userRole={user.role} />} />

          {/* Routes accessible to all authenticated users */}
          <Route path="/dashboard" element={<Home />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/questions" element={<QuestionSelector userRole={user.role} />} />
          <Route path="/checklistresponses" element={<ChecklistDashboard />} />

          {/* Role-protected routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} userRole={user.role} />}>
            <Route path="/sitemaster" element={<SiteMaster />} />
            <Route path="/users" element={<UserMaster />} />
          </Route>

          {/* Fallback for authenticated users */}
          <Route path="*" element={<NotFound />} />
        </Route>
      ) : (
        <>
          <Route path="/" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </>
      )}
    </Routes>
  );
}

export default App;
