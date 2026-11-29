import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

import { useTranslations } from '../context/language';

type MyCallback = () => void;

const ConfirmButtonWithModal = (props: {
    callback: MyCallback;
    disabled?: boolean;
    children: JSX.Element;
}) => {
    const [isOpen, setIsOpen] = createSignal(false);
    const translations = useTranslations();

    const handleConfirm = () => {
        setIsOpen(false);
        props.callback();
    };

    return (
        <>
            <button
                type="button"
                disabled={props.disabled}
                class="inline-flex min-h-[44px] items-center justify-center rounded-lg border-none bg-emerald-950 px-4 py-2 font-semibold text-white shadow-md transition-colors enabled:hover:bg-emerald-900 enabled:active:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => setIsOpen(true)}
            >
                {props.children}
            </button>
            <Show when={isOpen()}>
                <div class="fixed left-0 top-0 flex h-full w-full items-center justify-center bg-zinc-500/[.6]">
                    <section class="dialog-surface flex w-64 max-w-[90vw] flex-col items-center justify-center gap-3 rounded-xl p-4 shadow-xl">
                        <h3 class="text-lg font-bold text-green-900">{translations.reset}</h3>
                        <section class="mb-2 select-none text-green-900">
                            {translations.resetPrompt}
                        </section>
                        <section class="flex w-full justify-end gap-2">
                            <button
                                type="button"
                                class="min-h-[44px] select-none rounded-lg border border-emerald-300 bg-transparent px-4 py-2 font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 active:bg-emerald-200"
                                onClick={() => setIsOpen(false)}
                            >
                                {translations.no}
                            </button>
                            <button
                                type="button"
                                class="min-h-[44px] select-none rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
                                onClick={handleConfirm}
                            >
                                {translations.yes}
                            </button>
                        </section>
                    </section>
                </div>
            </Show>
        </>
    );
};

export default ConfirmButtonWithModal;
