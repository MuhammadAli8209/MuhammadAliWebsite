import React, { useState } from 'react';
import './Navbar.css';
import { goTo } from '../scrollEngine';

const ITEMS = [
    { label: 'About', value: 3450, cls: 'abtmemenu', on: 'abtmenuactive' },
    { label: 'Skills', value: 4400, cls: 'skillsmenu', on: 'skillsmenuactive' },
    { label: 'Work', value: 6000, cls: 'work', on: 'workmenuactive' },
    { label: 'Contact', value: 7000, cls: 'contact', on: 'contactmenuactive' },
];

const onActivate = (fn) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        fn(e);
    }
};

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const toggle = () => setOpen((o) => !o);
    // Clicking an item scrolls there, then the click bubbles up to the
    // hamburger which closes the menu (same behaviour as before).
    const go = (value) => () => goTo(value, 1000);

    return (
        <div className="navbarcontent">
            <div
                className={`hamburger-menu ${open ? 'menu-open' : ''}`}
                onClick={toggle}
                onKeyDown={onActivate(toggle)}
                role="button"
                tabIndex={0}
                aria-label="Menu"
                aria-expanded={open}
            >
                <div className={`bar ${open ? 'bar-1-active' : ''}`}></div>
                <div className={`bar ${open ? 'bar-2-active' : ''}`}></div>
                <div className={`bar ${open ? 'bar-3-active' : ''}`}></div>
                <div className="navbarcontent">
                    {ITEMS.map((it) => (
                        <div
                            key={it.label}
                            className={`${it.cls} ${open ? it.on : ''}`}
                            role="button"
                            tabIndex={open ? 0 : -1}
                            onClick={go(it.value)}
                            onKeyDown={onActivate(() => { go(it.value)(); toggle(); })}
                        >
                            {it.label}
                        </div>
                    ))}
                </div>

                <div className={`sidebar ${open ? 'sidebar-active' : ''}`}>
                    <div className="menumiddle">Menu</div>
                    {ITEMS.map((it) => (
                        <div
                            key={it.label}
                            className="menu-item"
                            role="button"
                            tabIndex={open ? 0 : -1}
                            onClick={go(it.value)}
                            onKeyDown={onActivate(() => { go(it.value)(); toggle(); })}
                        >
                            {it.label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Navbar;
