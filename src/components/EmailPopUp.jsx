import React, { useEffect, useState } from 'react';
import emailjs from 'emailjs-com';
import { FiX } from 'react-icons/fi';
import './EmailPopUp.css';

const EmailPopup = ({ onClose }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState('idle'); // idle | sending | error

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus('sending');
        emailjs
            .send(
                process.env.REACT_APP_EMAIL_SERVICE_ID,
                process.env.REACT_APP_EMAIL_TEMPLATE_ID,
                {
                    from_name: name,
                    from_email: email,
                    to_email: process.env.REACT_APP_EMAIL_ADDRESS,
                    title,
                    message,
                },
                process.env.REACT_APP_EMAIL_USER_ID
            )
            .then(
                () => onClose(),
                (error) => {
                    console.error('Error sending email:', error);
                    setStatus('error');
                }
            );
    };

    return (
        <div className="popup-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="popup-content" role="dialog" aria-modal="true" aria-label="Send a message">
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="mp-name">Your Name:</label>
                        <input id="mp-name" type="text" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div>
                        <label htmlFor="mp-email">Your Email:</label>
                        <input id="mp-email" type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div>
                        <label htmlFor="mp-title">Title:</label>
                        <input id="mp-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div>
                        <label htmlFor="mp-message">Message:</label>
                        <textarea id="mp-message" value={message} onChange={(e) => setMessage(e.target.value)} required></textarea>
                    </div>
                    {status === 'error' && (
                        <p className="popup-error" role="alert">Sorry, that didn't send. Please try again in a moment.</p>
                    )}
                    <button type="submit" disabled={status === 'sending'}>
                        {status === 'sending' ? 'Sending…' : 'Send'}
                    </button>
                    {/* type="button": it used to be a submit button, so closing a filled-in form also sent it */}
                    <button type="button" className="close-buttoner" onClick={onClose} aria-label="Close">
                        <FiX size={24} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EmailPopup;
