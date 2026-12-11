// packages
import { Route, Routes } from 'react-router';

// components
import Layout from './components/Layout.tsx';

// pages
import EventDetailPage from './pages/events/EventDetailPage.tsx';
import EventsListPage from './pages/events/EventsListPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';
import ReservationPage from './pages/reservations/ReservationPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<EventsListPage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route path="reservations/:id" element={<ReservationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
