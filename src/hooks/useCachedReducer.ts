import { createEffect, createSignal } from 'solid-js';

export type Action = {
    type: string;
    payload?: string;
};

type Reducer<T> = (state: T, action: Action) => T;

const getStorage = (useLocalStorage: boolean): Storage | null => {
    try {
        return useLocalStorage ? window.localStorage : window.sessionStorage;
    } catch {
        return null;
    }
};

/**
 * useCachedReducer - reducer with Storage persistence, using Solid signals.
 */
const useCachedReducer = <T>(
    reducer: Reducer<T>,
    initialState: T,
    storeKey: string,
    useLocalStorage = false,
): [() => T, (action: Action) => void] => {
    const storage = getStorage(useLocalStorage);

    const readStoredState = (): T => {
        try {
            const stored = storage?.getItem(storeKey);
            return stored ? (JSON.parse(stored) as T) : initialState;
        } catch {
            return initialState;
        }
    };

    const [state, setState] = createSignal<T>(readStoredState() as never);

    const dispatch = (action: Action) => {
        setState((current) => reducer(current, action));
    };

    createEffect(
        () => state(),
        (value) => {
            storage?.setItem(storeKey, JSON.stringify(value));
        },
    );

    return [state, dispatch];
};

export default useCachedReducer;
