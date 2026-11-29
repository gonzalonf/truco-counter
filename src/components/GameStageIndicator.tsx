import { Show } from 'solid-js';
import { useTranslations } from '../context/language';

const GameStageIndicator = (props: { points: number }) => {
    const translations = useTranslations();

    return (
        <Show
            when={props.points > 15}
            fallback={
                <div class="select-none bg-yellow-200 text-xl font-bold text-red-700">
                    {translations.bad15}
                </div>
            }
        >
            <div class="select-none bg-yellow-200 text-xl font-bold text-green-700">
                {translations.good15}
            </div>
        </Show>
    );
};

export default GameStageIndicator;
