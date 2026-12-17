import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import './fonts/fonts.css';
import Navbar from './components/Navbar';
import ParallaxSlider from './components/Parallaxcomponent';
import SVGImage from './components/AboutmeSlider';
import CoolText from './components/CoolText';
import BirdParagraph from './components/Trynew';
import SkillsSection from './components/SkillsSection';
import Work from './components/Work';
import Contacts from './components/Contacts';
import { FaPlay } from 'react-icons/fa';
import { CgScrollV } from 'react-icons/cg';
import { SCENE_MAX, getScene, useScene } from './scene';
import { attachInput, goTo, jump } from './scrollEngine';

const thumbBounds = () => ({ min: window.innerHeight * 0.1, max: window.innerHeight * 0.85 });

function ScrollThumb() {
    const ref = useRef(null);
    const drag = useRef(null);

    const place = (v) => {
        const { min, max } = thumbBounds();
        ref.current.style.transform = `translate3d(0, ${min + (v / SCENE_MAX) * (max - min)}px, 0)`;
    };
    useScene(place);
    useEffect(() => {
        const onResize = () => place(getScene());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const onPointerDown = (e) => {
        e.preventDefault();
        drag.current = { offset: e.clientY - ref.current.getBoundingClientRect().top };
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e) => {
        if (!drag.current) return;
        const { min, max } = thumbBounds();
        const top = Math.min(Math.max(e.clientY - drag.current.offset, min), max);
        jump(Math.round(((top - min) / (max - min)) * SCENE_MAX));
    };
    const onPointerEnd = () => { drag.current = null; };

    return (
        <div
            ref={ref}
            className="scroller"
            aria-hidden="true"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onLostPointerCapture={onPointerEnd}
        >
            <CgScrollV />
        </div>
    );
}

function PlayButton() {
    const [visible, setVisible] = useState(true);
    const shown = useRef(true);
    const clicked = useRef(false);

    useScene((v) => {
        if (v >= 100) clicked.current = false;
        const next = v < 100 && !clicked.current;
        if (next !== shown.current) {
            shown.current = next;
            setVisible(next);
        }
    });

    const play = () => {
        clicked.current = true;
        shown.current = false;
        setVisible(false);
        goTo(SCENE_MAX, 10000);
    };
    if (!visible) return null;
    return (
        <FaPlay
            className="playicon"
            role="button"
            tabIndex={0}
            aria-label="Play intro"
            onClick={play}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } }}
        />
    );
}

function App() {
    useEffect(() => attachInput(), []);

    return (
        <div className="app">
            <header className="App-header">
                <Navbar />
                <div className="center-content" role="heading" aria-level="1">
                    <p className="namemiddle">Muhammad</p>
                    <p className="namemiddle">Ali</p>
                </div>
                <ParallaxSlider />
                <SVGImage />
                <CoolText />
                <BirdParagraph />
                <SkillsSection />
                <Work />
                <Contacts />
                <PlayButton />
                <ScrollThumb />
                <img
                    src={`${process.env.PUBLIC_URL}/images/maincougarbackground.jpg`}
                    className="backgrdimg"
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    fetchpriority="high"
                />
            </header>
        </div>
    );
}

export default App;
