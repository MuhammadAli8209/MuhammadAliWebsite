import React, { useRef } from 'react';
import './CoolText.css';
import { useScene } from '../scene';

const CoolText = () => {
    const containerRef = useRef(null);
    const textRef = useRef(null);
    const last = useRef('');

    // Pure function of the scroll value, so jumping around (nav links, dragging
    // the handle) can never leave stale styles behind.
    useScene((r) => {
        const container = containerRef.current;
        const text = textRef.current;
        if (!(r > 1000 && r <= 4000)) {
            if (last.current !== 'hidden') {
                last.current = 'hidden';
                container.style.visibility = 'hidden';
            }
            return;
        }

        const n = (r - 1000) / 10;          // 0..300
        const draw = Math.min(n, 100);      // outline finishes drawing at 100
        let fill = 'rgba(72, 138, 204, 0)';
        let fontSize = '';
        let bottom = '0%';

        if (r > 2000 && r <= 2500) {
            fill = 'rgba(255, 255, 255, 1)';
            fontSize = `calc(var(--vh) * ${20 - (r - 2000) / 100})`;
            bottom = `${(7 / 100) * (r - 2000)}%`;
        } else if (r > 2500 && r < 3500) {
            fill = 'rgba(255, 255, 255, 1)';
            fontSize = 'calc(var(--vh) * 15)';
            bottom = '35%';
        } else if (r >= 3500) {
            fontSize = 'calc(var(--vh) * 15)';
            bottom = '35%';
        }

        const dashArray = ` ${draw / 2}% ${50 - draw / 2}%`;
        const dashOffset = `${25 - n / 2}%`;
        const sig = [dashArray, dashOffset, fill, fontSize, bottom].join('|');
        if (sig === last.current) return;
        last.current = sig;

        container.style.visibility = 'visible';
        container.style.bottom = bottom;
        const s = text.style;
        s.strokeDasharray = dashArray;
        s.strokeDashoffset = dashOffset;
        s.strokeWidth = 2;
        s.stroke = 'rgb(255,255,255)';
        s.fill = fill;
        s.fontSize = fontSize;
    });

    return (
        <div className="cool-text-container" ref={containerRef} aria-hidden="true">
            <svg viewBox="0 0 1320 300">
                <text ref={textRef} x="50%" y="50%" dy=".35em" textAnchor="middle">
                    ABOUT ME
                </text>
            </svg>
        </div>
    );
};

export default CoolText;
