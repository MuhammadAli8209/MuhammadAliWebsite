import React, { useRef } from 'react';
import './SkillsSection.css';
import { FaReact, FaHtml5, FaCss3Alt, FaJs, FaPython, FaJava, FaGithub } from 'react-icons/fa';
import { SiCplusplus, SiVisualstudiocode } from 'react-icons/si';
import { IoLogoFirebase } from 'react-icons/io5';
import { useScene, clamp } from '../scene';

const SKILLS = [
    { Icon: FaReact, top: '10%', left: '20%', name: 'React', description: 'A JavaScript library for building user interfaces.' },
    { Icon: IoLogoFirebase, top: '30%', left: '50%', name: 'Firebase', description: 'A platform developed by Google for creating mobile and web applications.' },
    { Icon: FaHtml5, top: '60%', left: '70%', name: 'HTML', description: 'The standard markup language for creating web pages.' },
    { Icon: FaCss3Alt, top: '70%', left: '10%', name: 'CSS', description: 'A style sheet language used for describing the presentation of a document written in a markup language.' },
    { Icon: FaJs, top: '40%', left: '80%', name: 'JavaScript', description: 'A programming language commonly used in web development.' },
    { Icon: FaPython, top: '20%', left: '60%', name: 'Python', description: 'A high-level programming language for general-purpose programming.' },
    { Icon: FaJava, top: '70%', left: '30%', name: 'Java', description: 'A high-level, class-based, object-oriented programming language.' },
    { Icon: SiCplusplus, top: '80%', left: '50%', name: 'C++', description: 'A fast, powerful language for system-level and performance-critical programming.' },
    { Icon: FaGithub, top: '40%', left: '20%', name: 'GitHub', description: 'A platform for version control and collaboration, allowing developers to manage and share code.' },
    { Icon: SiVisualstudiocode, top: '80%', left: '80%', name: 'VS Code', description: 'A popular code editor developed by Microsoft, known for its versatility and rich extension ecosystem.' },
].map((s) => {
    const left = parseFloat(s.left);
    // keep tooltips on screen for icons near the edges
    return { ...s, align: left >= 65 ? 'align-right' : left <= 25 ? 'align-left' : '' };
});

// SVG displacement filters on full-screen HTML are very slow on iOS/touch
// GPUs, so those devices get a cheaper blur+fade version of the same dissolve.
const LITE = (() => {
    if (typeof navigator === 'undefined') return false;
    const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    return iOS || coarse;
})();

const SkillsSection = () => {
    const sectionRef = useRef(null);
    const revealRef = useRef(null);
    const textRef = useRef(null);
    const iconRefs = useRef([]);
    const turbRef = useRef(null);
    const dispRef = useRef(null);
    const funcRefs = useRef([]);
    const alphaRef = useRef(null);
    const directions = useRef(null);
    const last = useRef({});

    if (!directions.current) {
        directions.current = SKILLS.map(() => ({
            x: (Math.random() - 0.5) * 2 * 100,
            y: (Math.random() - 0.5) * 2 * 100,
        }));
    }

    useScene((r) => {
        const section = sectionRef.current;
        const L = last.current;
        const revealWidth = clamp((r - 3500) / 5, 0, 100);
        const textOpacity = clamp((r - 3700) / 300, 0, 1);
        const move = clamp((r - 4000) / 500, 0, 1);
        const s = clamp((r - 4500) / 500, 0, 1);   // dissolve strength
        const zIndex = r >= 3500 ? '299' : 'auto';
        const visibility = r > 3500 && s < 1 ? 'visible' : 'hidden';

        if (L.zIndex !== zIndex) { L.zIndex = zIndex; section.style.zIndex = zIndex; }
        if (L.visibility !== visibility) { L.visibility = visibility; section.style.visibility = visibility; }
        if (L.revealWidth !== revealWidth) { L.revealWidth = revealWidth; revealRef.current.style.width = `${revealWidth}%`; }
        if (L.textOpacity !== textOpacity) { L.textOpacity = textOpacity; textRef.current.style.opacity = textOpacity; }
        if (L.move !== move) {
            L.move = move;
            iconRefs.current.forEach((el, i) => {
                el.style.transform = `translate(${directions.current[i].x * move}px, ${directions.current[i].y * move}px)`;
            });
        }
        if (L.s === s) return;
        L.s = s;

        if (LITE) {
            section.style.opacity = 1 - s;
            section.style.filter = s > 0 ? `blur(${s * 12}px)` : 'none';
            return;
        }
        // The (expensive) filter only exists while it is actually dissolving.
        if (s > 0 && s < 1) {
            section.style.filter = 'url(#liquidFilter)';
            turbRef.current.setAttribute('baseFrequency', s * 0.08);
            dispRef.current.setAttribute('scale', s * 50);
            funcRefs.current.forEach((f) => f.setAttribute('slope', 1 - s));
            alphaRef.current.setAttribute('intercept', -s);
        } else {
            section.style.filter = 'none';
        }
    });

    return (
        <>
            <svg className="skills-filter-defs" aria-hidden="true" focusable="false">
                <filter id="liquidFilter" x="0" y="0" width="1" height="1">
                    <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0" numOctaves="3" result="turbulence" />
                    <feDisplacementMap ref={dispRef} in="SourceGraphic" in2="turbulence" scale="0" />
                    <feComponentTransfer>
                        <feFuncR ref={(el) => { funcRefs.current[0] = el; }} type="linear" slope="1" />
                        <feFuncG ref={(el) => { funcRefs.current[1] = el; }} type="linear" slope="1" />
                        <feFuncB ref={(el) => { funcRefs.current[2] = el; }} type="linear" slope="1" />
                        <feFuncA ref={alphaRef} type="linear" slope="1" intercept="0" />
                    </feComponentTransfer>
                </filter>
            </svg>
            <div className="skills-section" ref={sectionRef}>
                <div className="reveal-container" ref={revealRef}>
                    <img
                        src={`${process.env.PUBLIC_URL}/images/skillsbackgroundtwo.jpg`}
                        className="skills-background"
                        alt=""
                        decoding="async"
                    />
                    <div className="reveal-text" ref={textRef}>Skills</div>
                    {SKILLS.map(({ Icon, top, left, name, description, align }, index) => (
                        <div
                            key={name}
                            className={`skill-icon-container ${align}`}
                            style={{ top, left }}
                            ref={(el) => { iconRefs.current[index] = el; }}
                        >
                            <div className="skill-icon" role="img" aria-label={name}>
                                <Icon />
                                <div className="tooltip">
                                    <h4>{name}</h4>
                                    <p>{description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default SkillsSection;
