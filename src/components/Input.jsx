import React from 'react';
import './Input.css';

const Input = ({ label, type = 'text', id, error, textarea = false, ...props }) => {
    const Component = textarea ? 'textarea' : 'input';

    return (
        <div className="input-group">
            {label && <label htmlFor={id} className="input-label">{label}</label>}
            <Component
                id={id}
                className={`input-field ${error ? 'input-error' : ''} ${textarea ? 'input-textarea' : ''}`}
                type={textarea ? undefined : type}
                {...props}
            />
            {error && <span className="input-error-message">{error}</span>}
        </div>
    );
};

export default Input;
