import React, { useEffect, useRef, useState } from 'react';
import './Trynew.css';
import gsap from 'gsap';
import { FaUserGraduate } from 'react-icons/fa';
import { GoGoal } from 'react-icons/go';
import { MdDeveloperBoard, MdRocketLaunch } from 'react-icons/md';
import { useScene, getScene, clamp } from '../scene';

const ICONS = [
    {
        key: 'one', Icon: MdRocketLaunch, cls: 'onebob', label: 'Illinois Space Society',
        text: 'Avionics Software Lead (25-26) of Illinois Space Society, developing software for rocketry and ground support systems. I also enjoy working on personal projects relating to these systems.',
    },
    {
        key: 'two', Icon: MdDeveloperBoard, cls: 'twobob', label: 'Electronics projects',
        text: 'I spend a lot of time working on electronic systems and learning new things. I love combining software and hardware while configuring them to my needs.',
    },
    {
        key: 'three', Icon: FaUserGraduate, cls: 'threebob', label: 'Coursework',
        text: 'Courses: Linear Algebra, Data Structures, Computer Architecture, Relativity, Quantum Physics, and Differential Equations.',
    },
    {
        key: 'four', Icon: GoGoal, cls: 'fourbob', label: 'Future goals',
        text: 'Future goal: Graduate with a Bachelors Degree (Maybe Masters in the future) and contribute meaningfully to innovations in science and technology.',
    },
];

const BirdParagraph = () => {
    const [active, setActive] = useState(null);
    const rootRef = useRef(null);
    const signsRef = useRef(null);
    const iconEls = useRef([]);
    const rest = useRef([]);       // resting (CSS) position of each icon
    const visible = useRef(false);
    const spread = useRef(false);

    const apply = (r) => {
        const root = rootRef.current;
        const signs = signsRef.current;
        const icons = iconEls.current;
        if (!root || icons.length !== 4) return;

        if (!(r > 2500 && r < 4000)) {
            if (visible.current) { visible.current = false; root.style.visibility = 'hidden'; }
            return;
        }
        if (!visible.current) { visible.current = true; root.style.visibility = 'visible'; }
        root.style.opacity = clamp((r - 2500) / 200, 0, 1);
        signs.style.bottom = `${(7 / 100) * (Math.min(r, 2770) - 2500)}%`;

        if (r <= 2770) {
            if (spread.current) {
                spread.current = false;
                icons.forEach((el) => { el.style.left = ''; el.style.top = ''; });
            }
            return;
        }
        spread.current = true;
        // Icons fly outwards between 2770 and 3500. They ease out of their
        // resting spot over the first 80 units so nothing "pops".
        const w = clamp((r - 2770) / 80, 0, 1);
        const pos = ((Math.min(r, 3500) - 2700) / 630) * 330;
        // Sideways travel: unchanged on laptops, but on phones keep the icons out at
        // the screen edges (beside the text, not on top of it).
        const maxLeft = Math.max(window.innerWidth * 0.6 - 150, window.innerWidth * 0.5 - 70);
        const left = Math.min(pos + 50, maxLeft);
        const targets = [
            { left, top: -pos },
            { left: left * 0.4 + 15 },
            { left: -left, top: -pos },
            { left: -(left * 0.4 + 15) },
        ];
        icons.forEach((el, i) => {
            const rs = rest.current[i] || { left: 0, top: 0 };
            el.style.left = `${rs.left + (targets[i].left - rs.left) * w}px`;
            if (targets[i].top !== undefined) el.style.top = `${rs.top + (targets[i].top - rs.top) * w}px`;
        });
    };
    useScene(apply);

    useEffect(() => {
        iconEls.current = Array.from(signsRef.current.querySelectorAll('.icon'));
        const measure = () => {
            const icons = iconEls.current;
            icons.forEach((el) => { el.style.left = ''; el.style.top = ''; });
            const base = signsRef.current.getBoundingClientRect();
            rest.current = icons.map((el) => {
                const b = el.getBoundingClientRect();
                return { left: b.left - base.left, top: b.top - base.top };
            });
            spread.current = false;
            apply(getScene());
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const select = (index) => {
        const key = ICONS[index].key;
        if (active === key) {
            setActive(null);
            return;
        }
        setActive(key);
        gsap.to(iconEls.current[index], { scale: 1.2, duration: 0.3, yoyo: true, repeat: 1, overwrite: 'auto' });
    };

    return (
        <div className="trynewthing" ref={rootRef}>
            <div className="content-area">
                <div key={active || 'original'} className="fade-text">
                    {active === null ? (
                        <>
                            <p>
                                Hi, I'm Muhammad — a Computer Science and Physics student at UIUC.
                                I build interdisciplinary projects combining software, hardware, and Physics, particularly in aerospace and technology.
                            </p>
                            <p>(Click the icons to learn more)</p>
                        </>
                    ) : (
                        <p className="expanded-content">{ICONS.find((i) => i.key === active).text}</p>
                    )}
                </div>
            </div>

            <div className="icon-container" ref={signsRef}>
                {ICONS.map(({ key, Icon, cls, label }, index) => (
                    <div key={key} onClick={() => select(index)} className="icon-wrapper">
                        <Icon
                            className={`icon ${cls} ${active === key ? 'active-icon' : ''}`}
                            role="button"
                            tabIndex={0}
                            aria-label={label}
                            aria-pressed={active === key}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); select(index); }
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BirdParagraph;
