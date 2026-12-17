import { setScene, SCENE_MAX, clamp } from './scene';

// Smoothing time constant. 158ms == the original "move 10% of the gap per
// 60fps frame", but independent of the display's refresh rate (120Hz iPads etc).
const TAU = 158;
const SNAP = 0.25;
const WHEEL_SENSITIVITY = 0.7;
const TOUCH_SENSITIVITY = 2.5;

let target = 0;
let current = 0;
let raf = 0;
let lastT = 0;
let tween = null;

const bound = (v) => clamp(v, 0, SCENE_MAX);

function frame(t) {
    raf = 0;
    if (tween) {
        const p = clamp((t - tween.start) / tween.duration, 0, 1);
        target = tween.from + (tween.to - tween.from) * p;
        if (p >= 1) tween = null;
    }
    const dt = clamp(t - lastT, 0, 64);
    lastT = t;
    const diff = target - current;
    current = Math.abs(diff) <= SNAP ? target : current + diff * (1 - Math.exp(-dt / TAU));
    setScene(current);
    // The loop stops itself once everything has settled: zero idle cost.
    if (tween || current !== target) raf = requestAnimationFrame(frame);
}

function wake() {
    if (!raf) {
        lastT = performance.now() - 16;
        raf = requestAnimationFrame(frame);
    }
}

export function nudge(delta) {
    tween = null;
    target = bound(target + delta);
    wake();
}

export function goTo(value, duration = 1000) {
    tween = { from: current, to: bound(value), start: performance.now(), duration };
    wake();
}

// Used by the draggable scroll handle: no smoothing.
export function jump(value) {
    tween = null;
    target = current = bound(value);
    wake();
}

const closest = (el, sel) => (el && el.closest ? el.closest(sel) : null);
const inPopup = (el) => closest(el, '.popup-overlay');
const isEditable = (el) => closest(el, 'input, textarea, select, [contenteditable="true"]');

export function attachInput() {
    const onWheel = (e) => {
        if (e.ctrlKey || inPopup(e.target)) return; // ctrl+wheel = pinch zoom
        let dy = e.deltaY;
        // Firefox reports lines (deltaMode 1), not pixels. Normalise.
        if (e.deltaMode === 1) dy *= 33;
        else if (e.deltaMode === 2) dy *= window.innerHeight;
        nudge(dy * WHEEL_SENSITIVITY);
    };

    let lastY = null;
    const onTouchStart = (e) => {
        const ok = e.touches.length === 1 && !inPopup(e.target) && !closest(e.target, '.scroller');
        lastY = ok ? e.touches[0].clientY : null;
    };
    const onTouchMove = (e) => {
        if (lastY === null || e.touches.length !== 1) return;
        const y = e.touches[0].clientY;
        nudge((lastY - y) * TOUCH_SENSITIVITY); // incremental, not cumulative
        lastY = y;
    };
    const onTouchEnd = () => { lastY = null; };

    const onKey = (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
        if (isEditable(e.target) || inPopup(e.target)) return;
        if (e.key === ' ' && closest(e.target, 'button, a, [role="button"]')) return;
        switch (e.key) {
            case 'ArrowDown': nudge(120); break;
            case 'ArrowUp': nudge(-120); break;
            case 'PageDown': nudge(500); break;
            case 'PageUp': nudge(-500); break;
            case ' ': nudge(e.shiftKey ? -500 : 500); break;
            case 'Home': goTo(0, 800); break;
            case 'End': goTo(SCENE_MAX, 800); break;
            default: return;
        }
        e.preventDefault();
    };

    const passive = { passive: true };
    window.addEventListener('wheel', onWheel, passive);
    window.addEventListener('touchstart', onTouchStart, passive);
    window.addEventListener('touchmove', onTouchMove, passive);
    window.addEventListener('touchend', onTouchEnd, passive);
    window.addEventListener('touchcancel', onTouchEnd, passive);
    window.addEventListener('keydown', onKey);
    return () => {
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
        window.removeEventListener('touchcancel', onTouchEnd);
        window.removeEventListener('keydown', onKey);
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    };
}
