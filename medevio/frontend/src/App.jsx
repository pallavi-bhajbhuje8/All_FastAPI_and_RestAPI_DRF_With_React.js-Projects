import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';
import { wsClient } from './websocket/wsClient';
import useNotificationStore from './store/notificationStore';
import useAppointmentStore from './store/appointmentStore';
import useChatStore from './store/chatStore';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Chat from './pages/Chat';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import HealthRecords from './pages/HealthRecords';
import Doctors from './pages/Doctors';
import Prescriptions from './pages/Prescriptions';
import Billing from './pages/Billing';
import SymptomChecker from './pages/SymptomChecker';
import CalendarView from './pages/CalendarView';
import MedicineReminders from './pages/MedicineReminders';
import HealthGoals from './pages/HealthGoals';
import PatientQueue from './pages/PatientQueue';
import DrugInteractionChecker from './pages/DrugInteractionChecker';
import MentalHealth from './pages/MentalHealth';
import WearableSync from './pages/WearableSync';
import AdminPanel from './pages/AdminPanel';
import FamilyHub from './pages/FamilyHub';
import toast from 'react-hot-toast';

function App() {
  const { user, token, initAuth } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const { handleWsUpdate } = useAppointmentStore();
  const { addMessage, setTyping } = useChatStore();

  useEffect(() => { initAuth(); }, []);

  useEffect(() => {
    if (!user || !token) { wsClient.disconnect(); return; }
    wsClient.connect(user.id, token, (data) => {
      switch (data.event) {
        case 'notification':
          addNotification(data);
          toast.custom(t => (
            <div className={`card p-4 flex items-start gap-3 shadow-card max-w-sm w-full ${t.visible ? 'animate-slide-up' : 'opacity-0'}`}>
              <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-xs">🔔</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{data.title}</p>
                <p className="text-xs text-secondary mt-0.5">{data.message}</p>
              </div>
            </div>
          ), { duration: 4000 });
          break;
        case 'booking_update': handleWsUpdate(data.data); break;
        case 'chat_message':   addMessage(data); break;
        case 'typing':         setTyping(data.user_id, data.is_typing); break;
        default: break;
      }
    });
  }, [user, token]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: 'var(--card)', color: 'var(--text-primary)', border: '1px solid var(--border)' }
        }} />
        <Routes>
          <Route path="/login"    element={!user ? <Login />    : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard"       element={<Dashboard />} />
              <Route path="/appointments"    element={<Appointments />} />
              <Route path="/doctors"         element={<Doctors />} />
              <Route path="/health"          element={<HealthRecords />} />
              <Route path="/prescriptions"   element={<Prescriptions />} />
              <Route path="/billing"         element={<Billing />} />
              <Route path="/chat"            element={<Chat />} />
              <Route path="/analytics"       element={<Analytics />} />
              <Route path="/settings"        element={<Settings />} />
              <Route path="/symptom-checker" element={<SymptomChecker />} />
              <Route path="/calendar"        element={<CalendarView />} />
              <Route path="/reminders"       element={<MedicineReminders />} />
              <Route path="/goals"           element={<HealthGoals />} />
              <Route path="/queue"           element={<PatientQueue />} />
              <Route path="/drug-checker"    element={<DrugInteractionChecker />} />
              <Route path="/mental-health"   element={<MentalHealth />} />
              <Route path="/wearable"        element={<WearableSync />} />
              <Route path="/admin"           element={<AdminPanel />} />
              <Route path="/family"          element={<FamilyHub />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;