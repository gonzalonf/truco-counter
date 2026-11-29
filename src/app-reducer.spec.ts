import { describe, expect, it } from 'vitest';

import reducer, { type AppState } from './app-reducer';

describe('App reducer', async () => {
    it('Should add new state object with added value assigned to payload when action type is "add"', () => {
        const initData: AppState = {
            points: [{ us: 0, them: 0 }],
            settings: {
                sound: { on: true },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 30,
            },
        };

        let result = reducer(initData, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 1, them: 0 });

        result = reducer(result, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 2, them: 0 });

        result = reducer(result, { type: 'add', payload: 'them' });

        expect(result.points.at(-1)).toEqual({ us: 2, them: 1 });
        expect(result.points.length).toBe(4);
    });

    it('Should subtract new state object with added value assigned to payload when action type is "subtract"', () => {
        const initData: AppState = {
            points: [{ us: 5, them: 2 }],
            settings: {
                sound: { on: true },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 30,
            },
        };

        let result = reducer(initData, { type: 'subtract', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 4, them: 2 });

        result = reducer(result, { type: 'subtract', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 3, them: 2 });

        result = reducer(result, { type: 'subtract', payload: 'them' });

        expect(result.points.at(-1)).toEqual({ us: 3, them: 1 });
        expect(result.points.length).toBe(4);
    });

    it('Should always set 0 to minimun value possible when subtracting from it"', () => {
        const initData: AppState = {
            points: [{ us: 1, them: 0 }],
            settings: {
                sound: { on: true },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 30,
            },
        };

        let result = reducer(initData, { type: 'subtract', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 0, them: 0 });

        result = reducer(result, { type: 'subtract', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 0, them: 0 });

        result = reducer(result, { type: 'subtract', payload: 'them' });

        expect(result.points.at(-1)).toEqual({ us: 0, them: 0 });
        expect(result.points.length).toBe(4);
    });

    it('Should always set 30 to maximum value possible when adding"', () => {
        const initData: AppState = {
            points: [{ us: 29, them: 30 }],
            settings: {
                sound: { on: true },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 30,
            },
        };

        let result = reducer(initData, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 30, them: 30 });

        result = reducer(result, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 30, them: 30 });

        result = reducer(result, { type: 'add', payload: 'them' });

        expect(result.points.at(-1)).toEqual({ us: 30, them: 30 });
        expect(result.points.length).toBe(4);
    });

    it('Should clamp at the selected game size', () => {
        const initData: AppState = {
            points: [{ us: 14, them: 0 }],
            settings: {
                sound: { on: false },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 15,
            },
        };

        let result = reducer(initData, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 15, them: 0 });

        result = reducer(result, { type: 'add', payload: 'us' });

        expect(result.points.at(-1)).toEqual({ us: 15, them: 0 });
    });

    it('Should change game size and reset the game', () => {
        const initData: AppState = {
            points: [{ us: 20, them: 10 }],
            settings: {
                sound: { on: false },
                batterySaver: { on: false, autoEnable: true },
                gameSize: 30,
            },
        };

        const result = reducer(initData, { type: 'set-game-size', payload: '15' });

        expect(result.settings.gameSize).toBe(15);
        expect(result.points).toEqual([{ us: 0, them: 0 }]);
    });

    it('Should migrate a missing game size to 30', () => {
        const initData = {
            points: [{ us: 0, them: 0 }],
            settings: { sound: { on: true }, batterySaver: { on: false, autoEnable: true } },
        } as unknown as AppState;

        const result = reducer(initData, { type: 'migrate-game-size' });

        expect(result.settings.gameSize).toBe(30);
    });
});
