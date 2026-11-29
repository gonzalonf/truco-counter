import { MouseEventHandler } from 'react';
import { hapticFeedback } from '../utils/haptic-feedback';

const Controls = ({
    count,
    increase,
    decrease,
    ariaLabel,
}: {
    count: number;
    increase: MouseEventHandler<HTMLButtonElement>;
    decrease: MouseEventHandler<HTMLButtonElement>;
    ariaLabel?: string;
}) => {
    const handleIncrease: MouseEventHandler<HTMLButtonElement> = (e) => {
        hapticFeedback.light();
        increase(e);
    };

    const handleDecrease: MouseEventHandler<HTMLButtonElement> = (e) => {
        hapticFeedback.light();
        decrease(e);
    };
    return (
        <div className="relative flex items-center" aria-label={ariaLabel}>
            <button
                aria-label="Decrement points"
                className="absolute flex h-12 min-h-[44px] w-12 min-w-[44px] transform items-center justify-center rounded-lg bg-red-200 font-bold shadow-md transition-all duration-150 hover:bg-red-300 active:scale-95 active:bg-red-400"
                style={{ right: '3.5rem' }}
                onClick={handleDecrease}
            >
                <span className="select-none text-2xl font-bold text-black">−</span>
            </button>
            <div
                aria-label="Displayed points"
                className="relative z-10 flex h-20 w-20 select-none items-center justify-center rounded-full border-4 border-emerald-700 bg-white p-3 text-2xl font-bold text-black shadow-xl"
            >
                {count}
            </div>
            <button
                aria-label="Increment points"
                className="absolute flex h-12 min-h-[44px] w-12 min-w-[44px] transform items-center justify-center rounded-lg bg-green-200 font-bold shadow-md transition-all duration-150 hover:bg-green-300 active:scale-95 active:bg-green-400"
                style={{ left: '3.5rem' }}
                onClick={handleIncrease}
            >
                <span className="select-none text-2xl font-bold text-black">+</span>
            </button>
        </div>
    );
};

export default Controls;
