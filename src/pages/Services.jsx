import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, BarChart2, TrendingUp } from 'lucide-react';
import Button from '../components/Button';
import './Services.css';

const Services = () => {
    return (
        <div className="services-page">
            <section className="services-hero">
                <div className="container">
                    <h1>Our Expert Services</h1>
                    <p className="lead">Specialized marketing solutions designed for daycare growth.</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="service-row">
                        <div className="service-content">
                            <div className="service-icon">
                                <Facebook size={48} />
                                <Instagram size={48} style={{ marginLeft: '1rem' }} />
                            </div>
                            <h2>Facebook & Instagram Lead Generation</h2>
                            <p>We target local families searching for childcare in your area. Our campaigns are designed to stop the scroll and encourage parents to book a tour.</p>
                            <ul>
                                <li>Custom Ad Creative Design</li>
                                <li>Precise Audience Targeting</li>
                                <li>Lead Form Integration</li>
                            </ul>
                        </div>
                        <div className="service-image placeholder-image">
                            {/* Image would go here */}
                            <span>Ad Campaign Preview</span>
                        </div>
                    </div>

                    <div className="service-row reverse">
                        <div className="service-content">
                            <div className="service-icon">
                                <TrendingUp size={48} />
                            </div>
                            <h2>Campaign Setup & Management</h2>
                            <p>We handle everything from the initial technical setup to daily optimization. You focus on the kids; we focus on the ads.</p>
                            <ul>
                                <li>Pixel Installation & Tracking</li>
                                <li>A/B Testing Creatives</li>
                                <li>Budget Management</li>
                            </ul>
                        </div>
                        <div className="service-image placeholder-image">
                            {/* Image would go here */}
                            <span>Management Dashboard</span>
                        </div>
                    </div>

                    <div className="service-row">
                        <div className="service-content">
                            <div className="service-icon">
                                <BarChart2 size={48} />
                            </div>
                            <h2>Weekly Reporting & Monitoring</h2>
                            <p>Transparency is key. We provide weekly video recaps and detailed reports so you know exactly how your campaigns are performing.</p>
                            <ul>
                                <li>Cost Per Lead Analysis</li>
                                <li>Enrollment Tracking</li>
                                <li>Strategy Adjustment Calls</li>
                            </ul>
                        </div>
                        <div className="service-image placeholder-image">
                            {/* Image would go here */}
                            <span>Performance Report</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section bg-light">
                <div className="container">
                    <h2>Ready to Grow?</h2>
                    <p style={{ marginBottom: '3rem', fontSize: '1.25rem', maxWidth: '600px' }}>Schedule your free strategy call to see if we're a good fit.</p>
                    <Link to="/contact">
                        <Button variant="primary" className="btn-lg">Book a Call Now</Button>
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Services;
