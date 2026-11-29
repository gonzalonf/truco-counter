import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

import { useTranslations } from '../context/language';

type MyCallback = () => void;

const ConfirmButtonWithModal = (props: { callback: MyCallback; children: JSX.Element }) => {
    const [isOpen, setIsOpen] = createSignal(false);
    const translations = useTranslations();

    const handleConfirm = () => {
        setIsOpen(false);
        props.callback();
    };

    return (
        <>
            <button onClick={() => setIsOpen(true)}>{props.children}</button>
            <Show when={isOpen()}>
                <div class="fixed left-0 top-0 flex h-full w-full items-center justify-center bg-zinc-500/[.6]">
                    <section class="dialog-surface flex w-64 max-w-[90vw] flex-col items-center justify-center gap-3 rounded-xl p-4 shadow-xl">
                        <h3 class="text-lg font-bold text-green-900">{translations.reset}</h3>
                        <section class="mb-2 select-none text-green-900">
                            {translations.resetPrompt}
                        </section>
                        <section>
                            <button
                                class="select-none bg-red-200 text-black"
                                onClick={() => setIsOpen(false)}
                            >
                                {translations.no}
                            </button>
                            <button
                                class="ml-2 select-none bg-blue-200 text-black"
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
