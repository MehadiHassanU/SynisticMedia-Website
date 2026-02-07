import React from 'react';
import { Link } from 'react-router-dom';
import { Search, PenTool, Users, BarChart } from 'lucide-react';
import Button from '../components/Button';
import './HowItWorks.css';

const HowItWorks = () => {
    const steps = [
        {
            id: 1,
            title: 'Discovery & Strategy',
            description: 'We start by understanding your daycare’s unique selling points, target age groups, and enrollment goals.',
            icon: <Search size={32} />
        },
        {
            id: 2,
            title: 'Campaign Setup',
            description: 'We build your custom ad campaigns, including copywriting, creative design, and technical integration with your CRM or email.',
            icon: <PenTool size={32} />
        },
        {
            id: 3,
            title: 'Lead Generation',
            description: 'We launch your ads. Parents see your offer, click, and submit their information giving you a list of high-intent leads.',
            icon: <Users size={32} />
        },
        {
            id: 4,
            title: 'Reporting & Optimization',
            description: 'We monitor performance daily and provide weekly breakdown reports. We tweak the ads to ensure you get the best ROI.',
            icon: <BarChart size={32} />
        }
    ];

    return (
        <div className="how-it-works-page">
            <section className="services-hero">
                <div className="container">
                    <h1>How It Works</h1>
                    <p className="lead">Our proven process for generating consistent enrollment leads.</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="timeline">
                        {steps.map((step) => (
                            <div key={step.id} className="timeline-item">
                                <div className="timeline-content">
                                    <div className="step-number-wrapper">
                                        <div className="step-number">{step.id}</div>
                                    </div>
                                    <div className="step-content-wrapper">
                                        <h3>{step.title}</h3>
                                        <p>{step.description}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="cta-strip section">
                <div className="container">
                    <div className="cta-content-wrapper">
                        <h2>Ready to get started?</h2>
                    </div>
                    <div className="cta-button-wrapper">
                        <Link to="/contact">
                            <Button variant="primary" className="btn-lg">Book Your Strategy Call</Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HowItWorks;
