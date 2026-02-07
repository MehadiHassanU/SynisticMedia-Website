import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import './About.css';

const About = () => {
    return (
        <div className="about-page">
            <section className="services-hero">
                <div className="container">
                    <h1>About Synistic Media</h1>
                    <p className="lead">Dedicated to helping childcare businesses thrive.</p>
                </div>
            </section>

            <section className="section">
                <div className="container about-split">
                    <div className="about-text">
                        <h2>Founder-Led & Results Driven</h2>
                        <p>
                            Hi, I'm the founder of Synistic Media. I started this agency with a simple mission: to help daycare owners fill their classrooms without the stress of managing complex marketing campaigns yourself.
                        </p>
                        <p>
                            We understand the unique challenges of running a childcare center—staffing, regulations, and the constant need for enrollment. Our goal is to take the "enrollment" problem off your plate so you can focus on providing great care.
                        </p>
                        <div className="feature-list">
                            <div className="feature-item">
                                <span className="feature-dot"></span>
                                <span>Niche Focused: We only work with daycares and preschools.</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-dot"></span>
                                <span>Transparency: No hidden fees, you own your ad account.</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-dot"></span>
                                <span>Accessible: You work directly with an expert.</span>
                            </div>
                        </div>
                    </div>
                    <div className="about-image placeholder-image">
                        {/* Founder/Team Image Placeholder */}
                        <span>Founder Image</span>
                    </div>
                </div>
            </section>

            <section className="cta-strip section">
                <div className="container">
                    <div className="cta-content-wrapper">
                        <h2>Let's discuss your center's goals.</h2>
                    </div>
                    <div className="cta-button-wrapper">
                        <Link to="/contact">
                            <Button variant="primary" className="btn-lg">
                                Contact Us
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
