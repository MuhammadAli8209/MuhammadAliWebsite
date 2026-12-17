import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { HiChevronDown } from 'react-icons/hi';
import './Parallaxcomponent.css';
import { useScene } from '../scene';

// [selector, how far (px) the chevron drifts opposite to the cursor]
const LAYERS = [['.one', -50], ['.two', -100], ['.three', -250]];

const ParallaxSlider = () => {
    const containerRef = useRef(null);
    const visible = useRef(true);

    useScene((v) => {
        const show = v <= 980;
        if (show !== visible.current) {
            visible.current = show;
            containerRef.current.style.visibility = show ? 'visible' : 'hidden';
        }
    });

    useEffect(() => {
        // Cursor parallax only makes sense with a real pointer.
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
        const container = containerRef.current;
        const movers = LAYERS.map(([sel, amount]) => {
            const el = container.querySelector(sel);
            const opts = { duration: 1, ease: 'power1.out' };
            return { amount, x: gsap.quickTo(el, 'x', opts), y: gsap.quickTo(el, 'y', opts) };
        });
        const onMove = (e) => {
            if (!visible.current) return;
            const w = window.innerWidth;
            const h = window.innerHeight;
            const nx = (e.clientX - w / 2) / w;
            const ny = (e.clientY - h / 2) / h;
            movers.forEach((m) => { m.x(nx * m.amount); m.y(ny * m.amount); });
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
    }, []);

    return (
        <div id="container" className="parallax-container" ref={containerRef}>
            <HiChevronDown className="slide one" />
            <HiChevronDown className="slide two" />
            <HiChevronDown className="slide three" />
        </div>
    );
};

export default ParallaxSlider;
