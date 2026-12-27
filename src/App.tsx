import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Footer from './components/Footer';
import { recordPage } from './analytics';

const App: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => recordPage(pathname), [pathname]);

  return (
    <>
      <NavBar />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
};

export default App;
