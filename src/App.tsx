import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import './App.css';

import ConfirmButtonWithModal from './components/ButtonModal';
import Controls from './components/Controls';
import PointsVisualizer from './components/PointsVisualizer/PointsVisualizer';
import GameStageIndicator from './components/GameStageIndicator';

import { useTranslations } from './context/language';
import useCachedReducer from './hooks/useCachedReducer';
import reducer, { AppState, initialData } from './app-reducer';
import ButtonModalCustom from './components/ButtonModaCustom';
import { batteryManager } from './utils/battery-manager';

import CustomSwitch from './components/Switch/Switch';

function App() {
    const [appState, dispatch] = useCachedReducer<AppState>(reducer, initialData, 'appState', true);

    const translations = useTranslations();

    // Ensure batterySaver settings exist (migration for existing cached data)
    createEffect(
        () => appState().settings.batterySaver,
        (batterySaverSettings) => {
            if (!batterySaverSettings) {
                dispatch({ type: 'migrate-battery-saver' });
            }
        },
    );

    const currentPoints = createMemo(() => {
        const points = appState().points;
        return points[points.length - 1];
    });

    // Defensive checks for batterySaver settings
    const batterySaver = () =>
        appState().settings.batterySaver || { on: false, autoEnable: true };

    const [toggleCog, setToggleCog] = createSignal(false);

    // Initialize battery manager and setup auto battery saver
    createEffect(
        () => batterySaver().autoEnable,
        (autoEnable) => {
            let cancelled = false;

            const initBatteryManager = async () => {
                const isSupported = await batteryManager.init();
                if (!isSupported || cancelled || !autoEnable) return;

                // Check battery level and enable battery saver if needed
                if (batteryManager.shouldEnableBatterySaver() && !batterySaver().on) {
                    dispatch({ type: 'toggle-battery-saver' });
                }

                // Listen for battery level changes
                batteryManager.addListener((batteryInfo) => {
                    if (!batterySaver().autoEnable) return;

                    const shouldEnable = batteryInfo.level < 0.2 && !batteryInfo.charging;
                    if (shouldEnable !== batterySaver().on) {
                        dispatch({ type: 'toggle-battery-saver' });
                    }
                });
            };

            initBatteryManager();

            return () => {
                cancelled = true;
                batteryManager.cleanup();
            };
        },
    );

    return (
        <div class="flex h-screen items-center justify-center bg-emerald-950">
            <main
                class="glass-emerald mobile-transition relative h-screen w-full max-w-md overflow-hidden p-2"
                style={{
                    height: '100vh',
                    'max-height': '100dvh',
                    'padding-top': 'max(8px, env(safe-area-inset-top))',
                    'padding-left': 'max(8px, env(safe-area-inset-left))',
                    'padding-right': 'max(8px, env(safe-area-inset-right))',
                    'padding-bottom': 'max(8px, env(safe-area-inset-bottom))',
                }}
            >
                <h1 class="select-none bg-emerald-950 -tracking-widest text-white shadow-black drop-shadow-md">
                    {translations.title}
                </h1>
                <section class="flex justify-between">
                    <div class="flex">
                        {/* <div class="select-none">lang: EN</div>
                        <div class="select-none">Game: 15</div> */}
                        <button
                            class="min-h-[44px] min-w-[44px] cursor-pointer select-none rounded-lg p-3 opacity-90 contrast-200 grayscale saturate-50 transition-all duration-150 hover:opacity-100 active:scale-95"
                            onClick={() => dispatch({ type: 'toggle-sound' })}
                            aria-label={
                                appState().settings.sound.on ? 'Sound on' : 'Sound off'
                            }
                        >
                            <span class="text-2xl">
                                {appState().settings.sound.on ? '🔈' : '🔇'}
                            </span>
                        </button>
                    </div>
                    <ButtonModalCustom
                        buttonContent={
                            <div
                                class="cursor-pointer select-none font-bold text-black brightness-3 hue-rotate-90 sepia"
                                onClick={() => setToggleCog(!toggleCog())}
                            >
                                <span
                                    class={`inline-block transform transition-all duration-500 ${
                                        toggleCog() ? 'rotate-90' : 'rotate-0'
                                    }`}
                                >
                                    ⚙️
                                </span>{' '}
                                Settings
                            </div>
                        }
                    >
                        <CustomSwitch
                            label={translations.sound}
                            switchKey="soundOn"
                            checked={appState().settings.sound.on}
                            onChangeHandler={() => dispatch({ type: 'toggle-sound' })}
                        />
                        <CustomSwitch
                            label={translations.batterySaver}
                            switchKey="batterySaverOn"
                            checked={batterySaver().on}
                            onChangeHandler={() => dispatch({ type: 'toggle-battery-saver' })}
                        />
                        <CustomSwitch
                            label={translations.autoBatterySaver}
                            switchKey="autoBatterySaverOn"
                            checked={batterySaver().autoEnable}
                            onChangeHandler={() => dispatch({ type: 'toggle-auto-battery-saver' })}
                        />
                    </ButtonModalCustom>
                </section>
                <article class="m-auto grid max-w-md">
                    <div class="top-left border-b-2 border-r-2 border-white">
                        <div class="card glass mobile-transition rounded-lg p-3">
                            <h2 class="select-none text-3xl font-bold text-green-100">
                                {translations.us} {/* ✎ ✖ */}
                            </h2>
                        </div>
                    </div>
                    <div class="top-right border-b-2 border-white">
                        <div class="card glass mobile-transition rounded-lg p-3">
                            <h2 class="select-none text-3xl font-bold text-green-100">
                                {translations.them} {/* ✎ ✖ */}
                            </h2>
                        </div>
                    </div>
                    <div class="mid-left border-r-2 border-white">
                        <GameStageIndicator points={currentPoints().us} />
                        <button
                            class="h-full w-full cursor-pointer transition-transform duration-150 active:scale-95"
                            onClick={() => dispatch({ type: 'add', payload: 'us' })}
                            aria-label={`Add point to ${translations.us}`}
                        >
                            <PointsVisualizer
                                count={currentPoints().us}
                                batterySaver={batterySaver().on}
                            />
                        </button>
                    </div>
                    <div class="mid-right">
                        <GameStageIndicator points={currentPoints().them} />
                        <button
                            class="h-full w-full cursor-pointer transition-transform duration-150 active:scale-95"
                            onClick={() => dispatch({ type: 'add', payload: 'them' })}
                            aria-label={`Add point to ${translations.them}`}
                        >
                            <PointsVisualizer
                                count={currentPoints().them}
                                batterySaver={batterySaver().on}
                            />
                        </button>
                    </div>
                    <section class="bottom bottom-0 left-0 flex w-full flex-wrap content-center justify-center p-4">
                        <div class="mb-2 flex w-full justify-around pb-2">
                            <Controls
                                ariaLabel="Our points controller"
                                count={currentPoints().us}
                                increase={() => dispatch({ type: 'add', payload: 'us' })}
                                decrease={() => dispatch({ type: 'subtract', payload: 'us' })}
                            />
                            <Controls
                                ariaLabel="Their points controller"
                                count={currentPoints().them}
                                increase={() => dispatch({ type: 'add', payload: 'them' })}
                                decrease={() => dispatch({ type: 'subtract', payload: 'them' })}
                            />
                        </div>
                        {/* <button onClick={() => dispatch({type: 'reset', payload: ''})}>Previous</button> */}
                        {/* <button onClick={() => dispatch({type: 'reset', payload: ''})}>Next</button> */}
                        <ConfirmButtonWithModal
                            callback={() => dispatch({ type: 'reset', payload: '' })}
                        >
                            <span class="select-none bg-black text-white">
                                {translations.reset}
                            </span>
                        </ConfirmButtonWithModal>
                    </section>
                </article>
                <Show when={currentPoints().us >= 30 || currentPoints().them >= 30}>
                    <div class="fixed left-0 top-0 flex h-full w-full items-center justify-center bg-zinc-500/[.6]">
                        <section class="flex h-52 w-52 select-none flex-col items-center justify-center bg-white text-black">
                            🏆{' '}
                            {currentPoints().us >= 30
                                ? translations.youWinMsg
                                : translations.theyWinMsg}
                            <button
                                class="mt-2 select-none bg-red-200 text-black"
                                onClick={() => dispatch({ type: 'back', payload: '' })}
                            >
                                {translations.goBack}
                            </button>
                            <button
                                class="mt-2 select-none bg-blue-200 text-black"
                                onClick={() => dispatch({ type: 'reset', payload: '' })}
                            >
                                {translations.playAgain}
                            </button>
                        </section>
                    </div>
                </Show>
            </main>
        </div>
    );
}

export default App;
