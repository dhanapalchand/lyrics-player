import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UploadPage from './components/UploadPage';
import LyricsPage from './components/LyricsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<UploadPage />} />
        <Route path="/lyrics" element={<LyricsPage />} />
      </Routes>
    </Router>
  );
}

export default App;