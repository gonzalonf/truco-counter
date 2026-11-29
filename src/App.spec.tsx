import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@solidjs/testing-library';
import { flush } from 'solid-js';

import MyApp from './App';
import { LanguageProvider } from './context/language';

const renderApp = () =>
    render(() => (
        <LanguageProvider>
            <MyApp />
        </LanguageProvider>
    ));

const appStateWithUsPoints = (us: number) =>
    JSON.stringify({
        points: [{ us, them: 0 }],
        settings: { sound: { on: false }, batterySaver: { on: false, autoEnable: true } },
    });

describe('App', () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    afterEach(cleanup);

    it('Should increment on click', () => {
        renderApp();

        const ourControllerIncrement = screen.getAllByLabelText('Increment points')[0];
        fireEvent.click(ourControllerIncrement);
        flush();

        const ourControllerDisplay = screen.getAllByLabelText('Displayed points')[0];

        expect(ourControllerDisplay.textContent).toBe('1');

        fireEvent.click(ourControllerIncrement);
        flush();

        expect(ourControllerDisplay.textContent).toBe('2');
    });

    it('Should decrement on click', () => {
        window.localStorage.setItem('appState', appStateWithUsPoints(2));
        renderApp();

        const ourControllerDecrement = screen.getAllByLabelText('Decrement points')[0];
        fireEvent.click(ourControllerDecrement);
        flush();

        const ourControllerDisplay = screen.getAllByLabelText('Displayed points')[0];

        expect(ourControllerDisplay.textContent).toBe('1');

        fireEvent.click(ourControllerDecrement);
        flush();

        expect(ourControllerDisplay.textContent).toBe('0');
    });
});
