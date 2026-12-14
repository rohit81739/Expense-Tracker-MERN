import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import Dashboard from './pages/Dashboard';

function AppContent() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading PocketWise…</div>;
  return user ? <Dashboard/> : <AuthPage/>;
}
export default function App() { return <AuthProvider><AppContent/></AuthProvider>; }
