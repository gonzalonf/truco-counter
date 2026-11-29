import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { FiRotateCcw, FiSettings, FiVolume2, FiVolumeX } from 'solid-icons/fi';
import { IoTrophyOutline } from 'solid-icons/io';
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

    // Ensure batterySaver and gameSize settings exist (migration for existing cached data)
    createEffect(
        () => ({
            batterySaver: appState().settings.batterySaver,
            gameSize: appState().settings.gameSize,
        }),
        ({ batterySaver: batterySaverSettings, gameSize: gameSizeSetting }) => {
            if (!batterySaverSettings) {
                dispatch({ type: 'migrate-battery-saver' });
            }
            if (!gameSizeSetting) {
                dispatch({ type: 'migrate-game-size' });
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

    const gameSize = () => appState().settings.gameSize ?? 30;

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
                            class="flex min-h-[44px] min-w-[44px] cursor-pointer select-none items-center justify-center rounded-lg border-none bg-transparent p-2 font-bold text-green-100 transition-all duration-150 hover:bg-transparent hover:text-white active:scale-95"
                            onClick={() => dispatch({ type: 'toggle-sound' })}
                            aria-label={
                                appState().settings.sound.on ? 'Sound on' : 'Sound off'
                            }
                        >
                            <Show
                                when={appState().settings.sound.on}
                                fallback={<FiVolumeX size={24} />}
                            >
                                <FiVolume2 size={24} />
                            </Show>
                        </button>
                    </div>
                    <ButtonModalCustom
                        title={translations.settings}
                        buttonContent={
                            <div
                                class="flex cursor-pointer select-none items-center gap-1 font-bold text-green-100"
                                onClick={() => setToggleCog(!toggleCog())}
                            >
                                <span
                                    class={`inline-flex transform transition-all duration-500 ${
                                        toggleCog() ? 'rotate-90' : 'rotate-0'
                                    }`}
                                >
                                    <FiSettings size={20} />
                                </span>
                                Settings
                            </div>
                        }
                    >
                        <fieldset class="flex flex-col gap-2">
                            <legend class="text-left text-sm font-semibold text-green-900">
                                {translations.gameLength}
                            </legend>
                            <div class="flex gap-2">
                                {[15, 30].map((size) => (
                                    <label
                                        class={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                                            gameSize() === size
                                                ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                                                : 'border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="gameSize"
                                            value={size}
                                            checked={gameSize() === size}
                                            onChange={() =>
                                                dispatch({
                                                    type: 'set-game-size',
                                                    payload: String(size),
                                                })
                                            }
                                            class="accent-emerald-600"
                                        />
                                        {size}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <div class="h-px w-full bg-emerald-200" />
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
                        <GameStageIndicator points={currentPoints().us} gameSize={gameSize()} />
                        <button
                            class="h-full w-full cursor-pointer"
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
                        <GameStageIndicator points={currentPoints().them} gameSize={gameSize()} />
                        <button
                            class="h-full w-full cursor-pointer"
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
                        <div class="mb-2 flex w-full flex-wrap justify-around gap-2 pb-2">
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
                            disabled={currentPoints().us === 0 && currentPoints().them === 0}
                            callback={() => dispatch({ type: 'reset', payload: '' })}
                        >
                            <span class="inline-flex select-none items-center gap-1.5">
                                <FiRotateCcw size={16} />
                                {translations.reset}
                            </span>
                        </ConfirmButtonWithModal>
                    </section>
                </article>
                <Show when={currentPoints().us >= gameSize() || currentPoints().them >= gameSize()}>
                    <div class="fixed left-0 top-0 flex h-full w-full items-center justify-center bg-zinc-500/[.6]">
                        <section class="dialog-surface flex w-64 max-w-[90vw] select-none flex-col items-center justify-center gap-2 rounded-xl p-4 text-green-900 shadow-xl">
                            <h3 class="text-lg font-bold">{translations.gameOver}</h3>
                            <div class="flex flex-col items-center gap-1 text-base font-semibold">
                                <IoTrophyOutline size={32} color="#f59e0b" />
                                {currentPoints().us >= gameSize()
                                    ? translations.youWinMsg
                                    : translations.theyWinMsg}
                            </div>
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
