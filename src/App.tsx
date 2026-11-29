import { useContext, useState, useEffect } from 'react';
import './App.css';

import ConfirmButtonWithModal from './components/ButtonModal';
import Controls from './components/Controls';
import PointsVisualizer from './components/PointsVisualizer/PointsVisualizer';
import GameStageIndicator from './components/GameStageIndicator';

import LanguageContext from './context/language';
import useCachedReducer from './hooks/useCachedReducer';
import reducer, { AppState, initialData } from './app-reducer';
import ButtonModalCustom from './components/ButtonModaCustom';
import { batteryManager } from './utils/battery-manager';

import CustomSwitch from './components/Switch/Switch';

function App() {
    const [appState, dispatch] = useCachedReducer<AppState>(reducer, initialData, 'appState', true);

    // Ensure batterySaver settings exist (migration for existing cached data)
    useEffect(() => {
        if (!appState.settings.batterySaver) {
            dispatch({ type: 'migrate-battery-saver' });
        }
    }, [appState.settings.batterySaver, dispatch]);
    const translations = useContext(LanguageContext);
    const currentPoints = appState.points[appState.points?.length - 1];
    const { settings } = appState;

    // Defensive checks for batterySaver settings
    const batterySaver = settings.batterySaver || { on: false, autoEnable: true };

    const [toggleCog, setToggleCog] = useState(false);

    // Initialize battery manager and setup auto battery saver
    useEffect(() => {
        const initBatteryManager = async () => {
            const isSupported = await batteryManager.init();
            if (isSupported && batterySaver.autoEnable) {
                // Check battery level and enable battery saver if needed
                if (batteryManager.shouldEnableBatterySaver()) {
                    dispatch({ type: 'toggle-battery-saver' });
                }

                // Listen for battery level changes
                batteryManager.addListener((batteryInfo) => {
                    if (batterySaver.autoEnable) {
                        const shouldEnable = batteryInfo.level < 0.2 && !batteryInfo.charging;
                        const isCurrentlyEnabled = batterySaver.on;

                        if (shouldEnable !== isCurrentlyEnabled) {
                            dispatch({ type: 'toggle-battery-saver' });
                        }
                    }
                });
            }
        };

        initBatteryManager();

        return () => {
            batteryManager.cleanup();
        };
    }, [dispatch, batterySaver.autoEnable, batterySaver.on]);

    return (
        <div className="flex h-screen items-center justify-center bg-emerald-950">
            <main
                className="glass-emerald mobile-transition relative h-screen w-full max-w-md overflow-hidden p-2"
                style={{
                    height: '100vh',
                    maxHeight: '100dvh',
                    paddingTop: 'max(8px, env(safe-area-inset-top))',
                    paddingLeft: 'max(8px, env(safe-area-inset-left))',
                    paddingRight: 'max(8px, env(safe-area-inset-right))',
                    paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
                }}
            >
                <h1 className="select-none bg-emerald-950 -tracking-widest text-white shadow-black drop-shadow-md">
                    {translations.title}
                </h1>
                <section className="flex justify-between">
                    <div className="flex">
                        {/* <div className="select-none">lang: EN</div>
                        <div className="select-none">Game: 15</div> */}
                        <button
                            className="min-h-[44px] min-w-[44px] cursor-pointer select-none rounded-lg p-3 opacity-90 contrast-200 grayscale saturate-50 transition-all duration-150 hover:opacity-100 active:scale-95"
                            onClick={() => dispatch({ type: 'toggle-sound' })}
                            aria-label={settings.sound.on ? 'Sound on' : 'Sound off'}
                        >
                            <span className="text-2xl">{settings.sound.on ? '🔈' : '🔇'}</span>
                        </button>
                    </div>
                    <ButtonModalCustom
                        buttonContent={
                            <div
                                className="cursor-pointer select-none font-bold text-black brightness-3 hue-rotate-90 sepia"
                                onClick={() => setToggleCog(!toggleCog)}
                            >
                                <span
                                    className={`inline-block transform transition-all duration-500 ${
                                        toggleCog ? 'rotate-90' : 'rotate-0'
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
                            checked={settings.sound.on}
                            onChangeHandler={() => dispatch({ type: 'toggle-sound' })}
                        />
                        <CustomSwitch
                            label={translations.batterySaver}
                            switchKey="batterySaverOn"
                            checked={batterySaver.on}
                            onChangeHandler={() => dispatch({ type: 'toggle-battery-saver' })}
                        />
                        <CustomSwitch
                            label={translations.autoBatterySaver}
                            switchKey="autoBatterySaverOn"
                            checked={batterySaver.autoEnable}
                            onChangeHandler={() => dispatch({ type: 'toggle-auto-battery-saver' })}
                        />
                    </ButtonModalCustom>
                </section>
                <article className="m-auto grid max-w-md">
                    <div className="top-left border-b-2 border-r-2 border-white">
                        <div className="card glass mobile-transition rounded-lg p-3">
                            <h2 className="select-none text-3xl font-bold text-green-100">
                                {translations.us} {/* ✎ ✖ */}
                            </h2>
                        </div>
                    </div>
                    <div className="top-right border-b-2 border-white">
                        <div className="card glass mobile-transition rounded-lg p-3">
                            <h2 className="select-none text-3xl font-bold text-green-100">
                                {translations.them} {/* ✎ ✖ */}
                            </h2>
                        </div>
                    </div>
                    <div className="mid-left border-r-2 border-white">
                        <GameStageIndicator points={currentPoints.us} />
                        <button
                            className="h-full w-full cursor-pointer transition-transform duration-150 active:scale-95"
                            onClick={() => dispatch({ type: 'add', payload: 'us' })}
                            aria-label={`Add point to ${translations.us}`}
                        >
                            <PointsVisualizer
                                count={currentPoints.us}
                                batterySaver={batterySaver.on}
                            />
                        </button>
                    </div>
                    <div className="mid-right">
                        <GameStageIndicator points={currentPoints.them} />
                        <button
                            className="h-full w-full cursor-pointer transition-transform duration-150 active:scale-95"
                            onClick={() => dispatch({ type: 'add', payload: 'them' })}
                            aria-label={`Add point to ${translations.them}`}
                        >
                            <PointsVisualizer
                                count={currentPoints.them}
                                batterySaver={batterySaver.on}
                            />
                        </button>
                    </div>
                    <section className="bottom bottom-0 left-0 flex w-full flex-wrap content-center justify-center p-4">
                        <div className="mb-2 flex w-full justify-around pb-2">
                            <Controls
                                ariaLabel="Our points controller"
                                count={currentPoints.us}
                                increase={() => dispatch({ type: 'add', payload: 'us' })}
                                decrease={() => dispatch({ type: 'subtract', payload: 'us' })}
                            />
                            <Controls
                                ariaLabel="Their points controller"
                                count={currentPoints.them}
                                increase={() => dispatch({ type: 'add', payload: 'them' })}
                                decrease={() => dispatch({ type: 'subtract', payload: 'them' })}
                            />
                        </div>
                        {/* <button onClick={() => dispatch({type: 'reset', payload: ''})}>Previous</button> */}
                        {/* <button onClick={() => dispatch({type: 'reset', payload: ''})}>Next</button> */}
                        <ConfirmButtonWithModal
                            callback={() => dispatch({ type: 'reset', payload: '' })}
                        >
                            <span className="select-none bg-black text-white">
                                {translations.reset}
                            </span>
                        </ConfirmButtonWithModal>
                    </section>
                </article>
                {(currentPoints.us >= 30 || currentPoints.them >= 30) && (
                    <div className="fixed left-0 top-0 flex h-full w-full items-center justify-center bg-zinc-500/[.6]">
                        <section className="flex h-52 w-52 select-none flex-col items-center justify-center bg-white text-black">
                            🏆{' '}
                            {currentPoints.us >= 30
                                ? translations.youWinMsg
                                : translations.theyWinMsg}
                            <button
                                className="mt-2 select-none bg-red-200 text-black"
                                onClick={() => dispatch({ type: 'back', payload: '' })}
                            >
                                {translations.goBack}
                            </button>
                            <button
                                className="mt-2 select-none bg-blue-200 text-black"
                                onClick={() => dispatch({ type: 'reset', payload: '' })}
                            >
                                {translations.playAgain}
                            </button>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
