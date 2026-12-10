import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Create from './pages/Create.jsx';
import View from './pages/View.jsx';
import Manage from './pages/Manage.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Create />} />
      <Route path="/c/:shortId" element={<View />} />
      <Route path="/m/:token" element={<Manage />} />
    </Routes>
  </BrowserRouter>
);
