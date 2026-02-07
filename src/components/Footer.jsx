import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container footer-content">
                <div className="footer-section">
                    <h3>Synistic Media</h3>
                    <p>Helping Daycare Centers Grow Enrollment Through Social Media Advertising.</p>
                </div>
                <div className="footer-section">
                    <h4>Navigation</h4>
                    <Link to="/">Home</Link>
                    <Link to="/services">Services</Link>
                    <Link to="/about">About</Link>
                    <Link to="/contact">Contact</Link>
                </div>
                <div className="footer-section">
                    <h4>Contact Us</h4>
                    <p>info@synisticmedia.com</p>
                </div>
            </div>
            <div className="footer-bottom container">
                <p>&copy; {new Date().getFullYear()} Synistic Media LTD.</p>
                <p>Designed for Excellence</p>
            </div>
        </footer>
    );
};

export default Footer;
