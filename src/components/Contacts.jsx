import React, { useRef, useState } from 'react';
import './Contacts.css';
import EmailPopup from './EmailPopUp.jsx';
import { useScene, clamp } from '../scene';

const CONTACT_TEXT = 'CONTACT';
const LETTERS = Array.from(CONTACT_TEXT);

const Contacts = () => {
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const wrapperRef = useRef(null);
    const imageRef = useRef(null);
    const messageRef = useRef(null);
    const linkedinRef = useRef(null);
    const letterRefs = useRef([]);
    const last = useRef({});
    // letters appear in a random order, chosen once per visit
    const order = useRef(null);
    if (!order.current) {
        order.current = [...Array(LETTERS.length).keys()].sort(() => Math.random() - 0.5);
    }

    useScene((r) => {
        const L = last.current;
        const z = r >= 6500 ? '450' : '-10';
        const clip = clamp(((r - 6500) / 500) * 100, 0, 100);
        const msg = r >= 6600;
        const lnk = r >= 6700;

        if (L.z !== z) { L.z = z; wrapperRef.current.style.zIndex = z; }
        if (L.clip !== clip) { L.clip = clip; imageRef.current.style.clipPath = `inset(0 0 0 ${100 - clip}%)`; }
        if (L.msg !== msg) {
            L.msg = msg;
            messageRef.current.style.opacity = msg ? 1 : 0;
            messageRef.current.style.pointerEvents = msg ? 'auto' : 'none';
        }
        if (L.lnk !== lnk) {
            L.lnk = lnk;
            linkedinRef.current.style.opacity = lnk ? 1 : 0;
            linkedinRef.current.style.pointerEvents = lnk ? 'auto' : 'none';
        }
        letterRefs.current.forEach((el, i) => {
            const on = r >= 6500 + order.current[i] * ((6900 - 6500) / LETTERS.length) ? 1 : 0;
            if (L['l' + i] !== on) { L['l' + i] = on; el.style.opacity = on; }
        });
    });

    const open = () => setIsPopupOpen(true);

    return (
        <div className="wrapperthing" ref={wrapperRef} style={{ zIndex: -10 }}>
            <img
                ref={imageRef}
                src={`${process.env.PUBLIC_URL}/images/contactmebackground.jpg`}
                alt=""
                aria-hidden="true"
                className="reveal-image"
                decoding="async"
                style={{ clipPath: 'inset(0 0 0 100%)' }}
            />
            <a
                ref={messageRef}
                href="#message"
                aria-label="Send me a message"
                onClick={(e) => { e.preventDefault(); open(); }}
                style={{ opacity: 0, pointerEvents: 'none', cursor: 'pointer' }}
            >
                <span>Message</span>
            </a>
            <a
                ref={linkedinRef}
                href="https://www.linkedin.com/in/muhammadali8209/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                style={{ opacity: 0, pointerEvents: 'none' }}
            >
                <span>LinkedIn</span>
            </a>
            <div className="contact-text" role="heading" aria-level="2" aria-label="Contact">
                {LETTERS.map((letter, index) => (
                    <span key={index} ref={(el) => { letterRefs.current[index] = el; }} style={{ opacity: 0 }}>
                        {letter}
                    </span>
                ))}
            </div>
            {isPopupOpen && <EmailPopup onClose={() => setIsPopupOpen(false)} />}
        </div>
    );
};

export default Contacts;
