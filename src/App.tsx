import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/use-auth';
import { Toaster } from './components/ui/sonner';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import VoiceCapture from './pages/VoiceCapture';
import Dashboard from './pages/Dashboard';
import Reminders from './pages/Reminders';
import Pregnancy from './pages/Pregnancy';
import ChildHealth from './pages/ChildHealth';
import MedicineLog from './pages/MedicineLog';
import ChronicDisease from './pages/ChronicDisease';
import { Spinner } from './components/ui/spinner';
import { useEffect } from 'react';
import { syncOfflineData } from './lib/sync';

function App() {
  const { authenticated, loading, login } = useAuth();

  useEffect(() => {
    if (authenticated) {
      syncOfflineData();
    }
  }, [authenticated]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Spinner className="w-12 h-12 text-primary" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white p-12 rounded-2xl shadow-xl border border-slate-100 text-center animate-fade-in">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 2.944V22m0-19.056c-2.288 0-4.476.572-6.382 1.572M12 2.944c2.288 0 4.476.572 6.382 1.572M12 22c4.963 0 9-4.037 9-9s-4.037-9-9-9-9 4.037-9 9 4.037 9 9 9z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">ASHA Assist</h1>
          <p className="text-xl text-slate-600 mb-10">
            Empowering health workers with AI-driven patient records.
          </p>
          <button
            onClick={login}
            className="w-full py-5 bg-primary text-white text-xl font-bold rounded-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Log In as Health Worker
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/voice" element={<VoiceCapture />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/pregnancy" element={<Pregnancy />} />
          <Route path="/child-health" element={<ChildHealth />} />
          <Route path="/medicine" element={<MedicineLog />} />
          <Route path="/chronic" element={<ChronicDisease />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <Toaster position="top-center" />
    </Router>
  );
}

export default App;