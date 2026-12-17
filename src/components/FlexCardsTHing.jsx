import React, { useRef, useState } from 'react';
import { FaJava, FaNetworkWired } from 'react-icons/fa';
import { SiArduino, SiSpacex } from 'react-icons/si';
import './FlexCardsThing.css';
import { useScene, clamp } from '../scene';

const Card = ({ image, title, icon, description, index, expanded, onClick }) => (
    <div
        className={`carder ${expanded ? 'expanded' : ''} ${index === 0 ? 'first-card' : ''}`}
        onClick={() => onClick(index)}
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(index); } }}
    >
        <img src={image} alt={title} loading="lazy" decoding="async" />
        <div className="card-content">
            <div className="card-icon">{icon}</div>
            <h3>{title}</h3>
            {expanded && <p className="card-description">{description}</p>}
        </div>
    </div>
);

const CARDS = [
    {
        image: `${process.env.PUBLIC_URL}/images/spacex_sat.jpg`,
        title: 'SpaceX',
        icon: <SiSpacex />,
        description: '(Software Engineering Intern), where I am implementing a validation system to ensure reliable end to end message delivery across multi hop communication paths. Summer 2026',
    },
    {
        image: `${process.env.PUBLIC_URL}/images/techlab.jpg`,
        title: 'Engineering IT',
        icon: <FaNetworkWired />,
        description: '(Labs specialist), where I support faculty, staff, and students in EWS computer lab facilities, ensuring lab security, enforcing policies, and maintaining equipment and facilities. Campus Job',
    },
    {
        image: `${process.env.PUBLIC_URL}/images/drone_prototype_2.png`,
        title: 'Drone Project',
        icon: <SiArduino />,
        description: '(In Development) A custom-built drone using a Raspberry Pi as the flight controller, stabilized with IMU data and controlled by code written by me.',
    },
    {
        image: `${process.env.PUBLIC_URL}/images/gridgame.png`,
        title: 'Multiplayer Grid Battle Royale',
        icon: <FaJava />,
        description: 'Object Oriented programming with real time response using server client infrastructure in a battle royale game.',
    },
];

const FlexCard = () => {
    const [expandedIndex, setExpandedIndex] = useState(0);
    const ref = useRef(null);
    const last = useRef({});

    useScene((r) => {
        const L = last.current;
        const z = r > 5500 ? '350' : '-10';
        // slides up from 120% to 22% of the screen height between 5500 and 6000
        const top = 1.2 - (1.2 - 0.22) * clamp((r - 5500) / 500, 0, 1);
        const opacity = r >= 6100 && r <= 7000 ? clamp(1 - (r - 6100) / 400, 0, 1) : 1;
        const el = ref.current;
        if (L.z !== z) { L.z = z; el.style.zIndex = z; }
        if (L.top !== top) { L.top = top; el.style.transform = `translate3d(0, calc(var(--app-h) * ${top}), 0)`; }
        if (L.opacity !== opacity) { L.opacity = opacity; el.style.opacity = opacity; }
    });

    return (
        <div className="containernewer" ref={ref} style={{ zIndex: -10, transform: 'translate3d(0, calc(var(--app-h) * 1.2), 0)' }}>
            {CARDS.map((card, index) => (
                <Card
                    key={card.title}
                    {...card}
                    index={index}
                    expanded={index === expandedIndex}
                    onClick={setExpandedIndex}
                />
            ))}
        </div>
    );
};

export default FlexCard;
