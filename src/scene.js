import { useEffect, useRef } from 'react';

// The whole site is driven by one number (0..7000) that follows the user's
// scrolling. Instead of pushing it through React state 60x/second, components
// subscribe here and update their own DOM nodes directly.
export const SCENE_MAX = 7000;

const listeners = new Set();
let current = 0;

export const getScene = () => current;

export function setScene(value) {
    current = value;
    listeners.forEach((fn) => fn(value));
}

export function subscribeScene(fn) {
    listeners.add(fn);
    fn(current);
    return () => listeners.delete(fn);
}

export function useScene(callback) {
    const ref = useRef(callback);
    ref.current = callback;
    useEffect(() => subscribeScene((v) => ref.current(v)), []);
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
