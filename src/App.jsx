import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import OverviewCards from './components/dashboard/OverviewCards';
import PerformanceChart from './components/dashboard/PerformanceChart';
import WelcomeSection from './components/dashboard/WelcomeSection';
import MainLayout from './components/layout/MainLayout';
import Calendar from './pages/Calendar';
import Content from './pages/Content';
import CreateContent from './pages/CreateContent';
import Library from './pages/Library';

function Dashboard() {
  return (
    <>
      <WelcomeSection />
      <OverviewCards />
      <PerformanceChart />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            path='/'
            element={<Dashboard />}
          />
          <Route
            path='/library'
            element={<Library />}
          />
          <Route
            path='/create'
            element={<CreateContent />}
          />
          <Route
            path='/content'
            element={<Content />}
          />
          <Route
            path='/calendar'
            element={<Calendar />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
