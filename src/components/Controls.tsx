import type { JSX } from '@solidjs/web';
import { hapticFeedback } from '../utils/haptic-feedback';

const Controls = (props: {
    count: number;
    increase: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
    decrease: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
    ariaLabel?: string;
}) => {
    const handleIncrease: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (e) => {
        hapticFeedback.light();
        props.increase(e);
    };

    const handleDecrease: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (e) => {
        hapticFeedback.light();
        props.decrease(e);
    };
    return (
        <div class="relative flex items-center" aria-label={props.ariaLabel}>
            <button
                aria-label="Decrement points"
                class="absolute flex h-12 min-h-[44px] w-12 min-w-[44px] transform items-center justify-center rounded-lg bg-red-200 font-bold shadow-md transition-all duration-150 hover:bg-red-300 active:scale-95 active:bg-red-400"
                style={{ right: '3.5rem' }}
                onClick={handleDecrease}
            >
                <span class="select-none text-2xl font-bold text-black">−</span>
            </button>
            <div
                aria-label="Displayed points"
                class="relative z-10 flex h-20 w-20 select-none items-center justify-center rounded-full border-4 border-emerald-700 bg-white p-3 text-2xl font-bold text-black shadow-xl"
            >
                {props.count}
            </div>
            <button
                aria-label="Increment points"
                class="absolute flex h-12 min-h-[44px] w-12 min-w-[44px] transform items-center justify-center rounded-lg bg-green-200 font-bold shadow-md transition-all duration-150 hover:bg-green-300 active:scale-95 active:bg-green-400"
                style={{ left: '3.5rem' }}
                onClick={handleIncrease}
            >
                <span class="select-none text-2xl font-bold text-black">+</span>
            </button>
        </div>
    );
};

export default Controls;
