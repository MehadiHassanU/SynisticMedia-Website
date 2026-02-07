import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart, Users, CheckCircle } from 'lucide-react';
import Button from '../components/Button';
import './Home.css';

const Home = () => {
    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="container hero-content">
                    <div className="hero-text-wrapper">
                        <h1>Helping Daycare Centers Grow Enrollment Through Social Media Advertising</h1>
                        <p className="hero-subtitle">
                            We specialize in Facebook & Instagram ads that bring qualified families to your doorstep.
                        </p>
                        <div className="hero-cta-group">
                            <Link to="/contact">
                                <Button variant="primary">Book a Free Strategy Call</Button>
                            </Link>
                            <Link to="/how-it-works">
                                <Button variant="secondary">Learn How It Works</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Value Proposition / Trust Section */}
            <section className="section bg-white">
                <div className="container">
                    <div className="value-grid">
                        <div className="value-card">
                            <div className="icon-wrapper">
                                <Users size={48} />
                            </div>
                            <h3>Enrollment Focused</h3>
                            <p>We don't just chase likes. We focus on getting you booked tours and enrolled families.</p>
                        </div>
                        <div className="value-card">
                            <div className="icon-wrapper">
                                <BarChart size={48} />
                            </div>
                            <h3>Data-Driven Strategy</h3>
                            <p>Our campaigns are constantly optimized based on performance data to lower your cost per lead.</p>
                        </div>
                        <div className="value-card">
                            <div className="icon-wrapper">
                                <CheckCircle size={48} />
                            </div>
                            <h3>Transparent Reporting</h3>
                            <p>You'll always know exactly where your budget is going and what results it's bringing in.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Call to Action Strip */}
            <section className="cta-strip section">
                <div className="container">
                    <div className="cta-content-wrapper">
                        <h2>Ready to fill your classrooms?</h2>
                    </div>
                    <div className="cta-button-wrapper">
                        <Link to="/contact">
                            <Button variant="primary" className="btn-lg">
                                Get Started Today <ArrowRight size={20} style={{ marginLeft: '8px' }} />
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
