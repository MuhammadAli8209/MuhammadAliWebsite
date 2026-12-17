import React, { useEffect, useRef } from 'react';
import './AboutmeSlider.css';
import { useScene, getScene } from '../scene';
import { createBacteriaReveal } from '../bacteriaReveal';

const IMAGE = `${process.env.PUBLIC_URL}/images/abtmebckgroundtwo.jpg`;
const GROWTH = 1.3; // circle radius = scroll value * 1.3 (px)

// Which of "Who / Am / I / ?" is showing for a given scroll value.
const wordIndex = (v) => {
    if (v > 100 && v < 250) return 0;
    if (v > 250 && v < 500) return 1;
    if (v > 500 && v < 750) return 2;
    if (v > 750 && v < 980) return 3;
    return -1;
};

const DisplacementCircle = () => {
    const canvasRef = useRef(null);
    const fallbackRef = useRef(null);
    const fallbackImgRef = useRef(null);
    const wordRefs = useRef([]);
    const reveal = useRef(null);
    const growth = useRef(GROWTH);
    const lastWord = useRef(-2);
    const lastRadius = useRef(-1);

    const applyRadius = (radius) => {
        lastRadius.current = radius;
        if (reveal.current) {
            reveal.current.setRadius(radius);
        } else if (fallbackRef.current) {
            fallbackRef.current.style.clipPath = `circle(${radius}px at 50% 50%)`;
        }
    };

    // Make sure the circle always reaches the corners on very large screens.
    const computeGrowth = () => {
        const halfDiagonal = Math.hypot(window.innerWidth, window.innerHeight) / 2;
        growth.current = Math.max(GROWTH, (halfDiagonal + 50) / 1000);
    };

    useScene((v) => {
        applyRadius(Math.min(Math.max(v, 0), 1000) * growth.current);
        const idx = wordIndex(v);
        if (idx !== lastWord.current) {
            lastWord.current = idx;
            wordRefs.current.forEach((el, i) => { if (el) el.style.opacity = i === idx ? 1 : 0; });
        }
    });

    useEffect(() => {
        computeGrowth();
        const enableCssFallback = () => {
            if (reveal.current) { reveal.current.dispose(); reveal.current = null; }
            canvasRef.current.style.display = 'none';
            fallbackRef.current.style.display = 'block';
            fallbackImgRef.current.src = IMAGE;
            applyRadius(Math.min(Math.max(getScene(), 0), 1000) * growth.current);
        };
        reveal.current = createBacteriaReveal(canvasRef.current, IMAGE, { onFail: enableCssFallback });
        if (!reveal.current) enableCssFallback();
        else applyRadius(Math.min(Math.max(getScene(), 0), 1000) * growth.current);

        const onResize = () => {
            computeGrowth();
            if (reveal.current) reveal.current.resize();
            applyRadius(Math.min(Math.max(getScene(), 0), 1000) * growth.current);
        };
        window.addEventListener('resize', onResize);
        return () => {
            window.removeEventListener('resize', onResize);
            if (reveal.current) { reveal.current.dispose(); reveal.current = null; }
        };
    }, []);

    const setWord = (i) => (el) => { wordRefs.current[i] = el; };

    return (
        <div className="container">
            <canvas ref={canvasRef} className="bacteria-canvas" aria-hidden="true" />
            <div ref={fallbackRef} className="reveal-fallback" aria-hidden="true">
                <img ref={fallbackImgRef} alt="" />
            </div>
            <p className="centerwords who" ref={setWord(0)}>Who</p>
            <p className="centerwords am" ref={setWord(1)}>Am</p>
            <p className="centerwords i" ref={setWord(2)}>I</p>
            <p className="centerwords question" ref={setWord(3)}>?</p>
        </div>
    );
};

export default DisplacementCircle;
