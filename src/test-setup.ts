const createMemoryStorage = (): Storage => {
    const store = new Map<string, string>();

    return {
        get length() {
            return store.size;
        },
        clear: () => store.clear(),
        getItem: (key: string) => store.get(key) ?? null,
        key: (index: number) => Array.from(store.keys())[index] ?? null,
        removeItem: (key: string) => {
            store.delete(key);
        },
        setItem: (key: string, value: string) => {
            store.set(key, String(value));
        },
    };
};

const ensureStorage = (key: 'localStorage' | 'sessionStorage') => {
    try {
        if (!window[key]) throw new Error('missing storage');
    } catch {
        Object.defineProperty(window, key, {
            configurable: true,
            value: createMemoryStorage(),
        });
    }
};

ensureStorage('localStorage');
ensureStorage('sessionStorage');

// jsdom does not implement media playback, and the reducer plays sounds.
Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: () => Promise.resolve(),
});
Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: () => undefined,
});
