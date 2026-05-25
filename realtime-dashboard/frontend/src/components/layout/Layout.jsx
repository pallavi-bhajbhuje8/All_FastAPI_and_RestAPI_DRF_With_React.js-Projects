import { Outlet }         from 'react-router-dom';
import Sidebar            from './Sidebar';
import ToastContainer     from '../notifications/ToastNotification';

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <div className="noise" />
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}