import { afterEach, describe, expect, it } from 'vitest';
import { render, cleanup } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';

import GameStageIndicator from './GameStageIndicator';

describe('GameStageIndicator', () => {
    afterEach(cleanup);

    it('Should update when the points cross the 15 threshold', () => {
        const [points, setPoints] = createSignal(14);
        const { getByText } = render(() => <GameStageIndicator points={points()} />);

        expect(getByText('BAD 15')).toBeTruthy();

        setPoints(16);
        flush();

        expect(getByText('GOOD 15')).toBeTruthy();
    });
});
