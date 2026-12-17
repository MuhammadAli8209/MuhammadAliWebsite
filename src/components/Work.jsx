import React, { useRef } from 'react';
import FlexCard from './FlexCardsTHing';
import { useScene, clamp } from '../scene';

const WORD = 'MY WORK';
const SPACING = 40;
const letters = WORD.split('');

const Work = () => {
    const bgRef = useRef(null);
    const wordRef = useRef(null);
    const letterRefs = useRef([]);
    const innerRefs = useRef([]);
    const last = useRef({});
    // random scattered start positions, chosen once per visit
    const initial = useRef(null);
    if (!initial.current) {
        initial.current = letters.map(() => ({
            x: Math.random() * (window.innerWidth * 2) - window.innerWidth,
            y: Math.random() * (window.innerHeight * 2) - window.innerHeight,
        }));
    }

    useScene((r) => {
        const L = last.current;
        const bgZ = r >= 4500 ? '250' : '-10';
        const wordZ = r >= 5100 ? '252' : '-10';
        const progress = clamp((r - 5000) / 500, 0, 1);       // letters fly in
        const rise = clamp((r - 5500) / 500, 0, 1);           // word moves to top
        const opacity = r >= 6100 && r <= 7000 ? clamp(1 - (r - 6100) / 400, 0, 1) : 1;
        const scale = r >= 5000 ? 1 : 0;

        if (L.bgZ !== bgZ) { L.bgZ = bgZ; bgRef.current.style.zIndex = bgZ; }
        if (L.wordZ !== wordZ) { L.wordZ = wordZ; wordRef.current.style.zIndex = wordZ; }
        if (L.rise !== rise) {
            L.rise = rise;
            wordRef.current.style.transform = `translate3d(0, calc(var(--app-h) * ${-0.35 * rise}), 0)`;
        }
        if (L.progress !== progress) {
            L.progress = progress;
            letterRefs.current.forEach((el, i) => {
                const tx = i * SPACING - (WORD.length / 2) * SPACING;
                const x = initial.current[i].x * (1 - progress) + tx * progress;
                const y = initial.current[i].y * (1 - progress);
                el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            });
        }
        if (L.opacity !== opacity || L.scale !== scale) {
            L.opacity = opacity;
            L.scale = scale;
            innerRefs.current.forEach((el) => {
                el.style.opacity = opacity;
                el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            });
        }
    });

    return (
        <div style={{ position: 'relative' }}>
            <div
                ref={bgRef}
                aria-hidden="true"
                style={{
                    zIndex: -10,
                    transition: 'z-index 0.5s ease-in-out',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: 'var(--app-h)',
                    backgroundColor: '#000000',
                }}
            />
            <div
                ref={wordRef}
                role="heading"
                aria-level="2"
                aria-label="My Work"
                style={{
                    position: 'absolute',
                    top: 'calc(var(--app-h) * 0.5)',
                    left: '51.8%',
                    fontFamily: 'CustomFont',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: 'white',
                    fontSize: '3rem',
                    zIndex: -10,
                }}
            >
                {letters.map((letter, index) => (
                    <div
                        key={index}
                        ref={(el) => { letterRefs.current[index] = el; }}
                        style={{ position: 'absolute', top: '50%', left: '50%' }}
                    >
                        <div
                            ref={(el) => { innerRefs.current[index] = el; }}
                            style={{
                                transform: 'translate(-50%, -50%) scale(0)',
                                transition: 'transform 0.5s, opacity 0.5s',
                            }}
                        >
                            {letter}
                        </div>
                    </div>
                ))}
            </div>
            <FlexCard />
        </div>
    );
};

export default Work;
