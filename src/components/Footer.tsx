import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => (
  <footer className="container py-4 mt-4 border-top">
    <Link className="d-inline-flex align-items-center footer-link" to="/privacy">Privacy</Link>
  </footer>
);

export default Footer;
