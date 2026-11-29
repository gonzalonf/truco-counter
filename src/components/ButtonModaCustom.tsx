import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

import { useTranslations } from '../context/language';

const ButtonModalCustom = (props: { children: JSX.Element; buttonContent: JSX.Element }) => {
    const [isOpen, setIsOpen] = createSignal(false);
    const translations = useTranslations();

    return (
        <>
            <button class="noStyleButton" onClick={() => setIsOpen(true)}>
                {props.buttonContent}
            </button>
            <Show when={isOpen()}>
                <div class="fixed left-0 top-0 z-10 flex h-full w-full flex-col items-center justify-center bg-zinc-500/[.6]">
                    <article class="flex w-72 max-w-[90vw] flex-col items-center justify-center rounded-xl bg-white p-4 shadow-xl">
                        <section class="flex w-full items-center justify-end">
                            <button
                                class="noStyleButton text-black"
                                aria-label="close button"
                                onClick={() => setIsOpen(false)}
                            >
                                {translations.close} ✖
                            </button>
                        </section>
                        <section class="flex w-full flex-col items-stretch justify-center gap-3 text-black">
                            {props.children}
                        </section>
                    </article>
                </div>
            </Show>
        </>
    );
};

export default ButtonModalCustom;
