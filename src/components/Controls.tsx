import type { JSX } from '@solidjs/web';
import { FiMinus, FiPlus } from 'solid-icons/fi';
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
        <div
            class="flex shrink-0 items-center gap-1 rounded-full bg-emerald-900/30 p-1 ring-1 ring-white/10 backdrop-blur-sm"
            aria-label={props.ariaLabel}
        >
            <button
                aria-label="Decrement points"
                disabled={props.count <= 0}
                class="flex h-[clamp(2.25rem,11vw,3rem)] w-[clamp(2.25rem,11vw,3rem)] shrink-0 items-center justify-center rounded-full bg-rose-400/90 p-0 text-white shadow-md ring-1 ring-white/20 transition-all duration-150 enabled:hover:bg-rose-400 enabled:active:scale-95 enabled:active:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100"
                onClick={handleDecrease}
            >
                <FiMinus size={22} />
            </button>
            <div
                aria-label="Displayed points"
                aria-live="polite"
                class="flex h-[clamp(3rem,14vw,4rem)] w-[clamp(3rem,14vw,4rem)] shrink-0 select-none items-center justify-center rounded-full border-4 border-emerald-700 bg-white text-3xl font-black tabular-nums text-black shadow-xl"
            >
                {props.count}
            </div>
            <button
                aria-label="Increment points"
                disabled={props.count >= 30}
                class="flex h-[clamp(2.25rem,11vw,3rem)] w-[clamp(2.25rem,11vw,3rem)] shrink-0 items-center justify-center rounded-full bg-emerald-400/90 p-0 text-white shadow-md ring-1 ring-white/20 transition-all duration-150 enabled:hover:bg-emerald-400 enabled:active:scale-95 enabled:active:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100"
                onClick={handleIncrease}
            >
                <FiPlus size={22} />
            </button>
        </div>
    );
};

export default Controls;
