import React, { useState } from 'react';
import { Mail, Phone, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import { supabase } from '../lib/supabaseClient';
import './Contact.css';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        daycareName: '',
        message: ''
    });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        // Basic validation
        if (!formData.name || !formData.email || !formData.daycareName) {
            setStatus('error');
            setErrorMessage('Please fill in all required fields.');
            return;
        }

        try {
            if (!supabase) {
                throw new Error('Supabase client not initialized. Check your environment variables.');
            }

            const { error } = await supabase
                .from('leads')
                .insert([
                    {
                        name: formData.name,
                        email: formData.email,
                        daycare_name: formData.daycareName,
                        message: formData.message,
                        submitted_at: new Date()
                    }
                ]);

            if (error) throw error;

            setStatus('success');
            setFormData({ name: '', email: '', daycareName: '', message: '' });
        } catch (err) {
            console.error('Submission error:', err);
            setStatus('error');
            // Friendly error message for demo purposes if table doesn't exist
            if (err.message.includes('leads') || err.message.includes('relation "leads" does not exist')) {
                setErrorMessage('System error: The database table "leads" has not been created yet. Please contact support.');
            } else {
                setErrorMessage('Failed to submit form. Please try again later.');
            }
        }
    };

    if (status === 'success') {
        return (
            <div className="contact-page">
                <section className="section">
                    <div className="container">
                        <div className="success-message">
                            <CheckCircle size={80} style={{ marginBottom: '2rem', color: 'var(--color-primary)' }} />
                            <h2>Request Received!</h2>
                            <p>Thank you for reaching out. We'll be in touch shortly to schedule your strategy call.</p>
                            <Button variant="secondary" onClick={() => setStatus('idle')}>Send Another Message</Button>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="contact-page">
            <section className="services-hero">
                <div className="container">
                    <h1>Contact Us</h1>
                    <p className="lead">Ready to grow your enrollment? Let's talk.</p>
                </div>
            </section>

            <div className="container contact-container">
                <div className="contact-info">
                    <h2>Get in Touch</h2>
                    <p>Fill out the form to schedule your free strategy call. We'll review your current setup and discuss how we can help you reach your goals.</p>

                    <div className="contact-method">
                        <Mail className="contact-icon" size={32} />
                        <div>
                            <h3>Email</h3>
                            <p>info@synisticmedia.com</p>
                        </div>
                    </div>

                    <div className="contact-method">
                        <Phone className="contact-icon" size={32} />
                        <div>
                            <h3>Phone</h3>
                            <p>(555) 123-4567</p>
                        </div>
                    </div>

                    <div className="contact-method">
                        <Calendar className="contact-icon" size={32} />
                        <div>
                            <h3>Office Hours</h3>
                            <p>Mon - Fri: 9:00 AM - 5:00 PM EST</p>
                        </div>
                    </div>
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                    <h2>Book a Strategy Call</h2>
                    {status === 'error' && (
                        <div className="error-alert">
                            <AlertCircle size={24} />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <Input
                        label="Full Name *"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Jane Doe"
                    />

                    <Input
                        label="Email Address *"
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="jane@example.com"
                    />

                    <Input
                        label="Daycare Name *"
                        id="daycareName"
                        value={formData.daycareName}
                        onChange={handleChange}
                        placeholder="Little Stars Academy"
                    />

                    <Input
                        label="Details (Current challenges, goals, etc.)"
                        id="message"
                        textarea
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us a bit about your current enrollment needs..."
                    />

                    <div style={{ marginTop: '2rem' }}>
                        <Button
                            type="submit"
                            variant="primary"
                            className="btn-lg"
                            style={{ width: '100%' }}
                            disabled={status === 'loading'}
                        >
                            {status === 'loading' ? 'Sending...' : 'Submit Request'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Contact;
