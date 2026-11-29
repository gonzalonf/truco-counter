import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { FiX } from 'solid-icons/fi';

import { useTranslations } from '../context/language';

const ButtonModalCustom = (props: {
    title?: string;
    children: JSX.Element;
    buttonContent: JSX.Element;
}) => {
    const [isOpen, setIsOpen] = createSignal(false);
    const translations = useTranslations();

    return (
        <>
            <button class="noStyleButton" onClick={() => setIsOpen(true)}>
                {props.buttonContent}
            </button>
            <Show when={isOpen()}>
                <div class="fixed left-0 top-0 z-10 flex h-full w-full flex-col items-center justify-center bg-zinc-500/[.6]">
                    <article class="dialog-surface flex max-h-[85dvh] w-72 max-w-[90vw] flex-col items-center justify-center overflow-y-auto rounded-xl p-4 shadow-xl">
                        <header class="flex w-full items-center justify-between gap-2">
                            <h3 class="text-left text-lg font-bold text-green-900">
                                {props.title}
                            </h3>
                            <button
                                class="noStyleButton flex items-center justify-center px-0 py-1 text-green-900"
                                aria-label={translations.close}
                                onClick={() => setIsOpen(false)}
                            >
                                <FiX size={20} />
                            </button>
                        </header>
                        <section class="flex w-full flex-col items-stretch justify-center gap-3 text-green-900">
                            {props.children}
                        </section>
                    </article>
                </div>
            </Show>
        </>
    );
};

export default ButtonModalCustom;
