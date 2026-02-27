import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import NewLog from './pages/NewLog';
import ProjectHistory from './pages/ProjectHistory';
import LogDetail from './pages/LogDetail';
import History from './pages/History';
import Export from './pages/Export';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new-log" element={<NewLog />} />
        <Route path="/project/:projectId" element={<ProjectHistory />} />
        <Route path="/log/:logId" element={<LogDetail />} />
        <Route path="/history" element={<History />} />
        <Route path="/export" element={<Export />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
