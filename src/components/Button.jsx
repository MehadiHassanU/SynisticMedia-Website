import React from 'react';
import './Button.css';

// Simple reusable button component
// helper for className logic
const getVariantClass = (variant) => {
    switch (variant) {
        case 'secondary': return 'btn-secondary';
        case 'outline': return 'btn-outline'; // Future proofing
        default: return 'btn-primary';
    }
};

const Button = ({ children, onClick, variant = 'primary', type = 'button', className = '', ...props }) => {
    return (
        <button
            type={type}
            className={`btn ${getVariantClass(variant)} ${className}`}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
