import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRoot, flush } from 'solid-js';

import useCachedReducer from './useCachedReducer';
import type { Action } from './useCachedReducer';

const reducer = (state: number, action: { type: string }) => {
    switch (action.type) {
        case 'increment':
            return state + 1;
        case 'decrement':
            return state - 1;
        default:
            return state;
    }
};

describe('useCachedReducer', () => {
    beforeEach(() => {
        window.sessionStorage.clear();
    });

    afterEach(() => {
        window.sessionStorage.clear();
    });

    it('Should receive a reducer and a default state and provide a signal and a dispatch function', () => {
        let state!: () => number;
        let dispatch!: (action: Action) => void;

        const dispose = createRoot((rootDispose) => {
            [state, dispatch] = useCachedReducer<number>(reducer, 0, 'value');
            return rootDispose;
        });

        dispatch({ type: 'increment' });
        dispatch({ type: 'increment' });
        flush();

        expect(state()).toBe(2);
        dispose();
    });

    it('Should persist previous state from sessionStorage', () => {
        window.sessionStorage.setItem('value', JSON.stringify(5));

        let state!: () => number;

        const dispose = createRoot((rootDispose) => {
            [state] = useCachedReducer<number>(reducer, 0, 'value');
            return rootDispose;
        });

        expect(state()).toBe(5);
        dispose();
    });
});
