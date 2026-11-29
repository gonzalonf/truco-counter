interface WakeLockSentinel extends EventTarget {
    released: boolean;
    release: () => Promise<void>;
}

class ScreenWakeLockManager {
    private wakeLock: WakeLockSentinel | null = null;
    private isSupported = false;
    private visibilityChangeHandler: (() => void) | null = null;

    constructor() {
        this.isSupported = 'wakeLock' in navigator;
    }

    async requestWakeLock(): Promise<boolean> {
        if (!this.isSupported) {
            console.warn('Wake Lock API not supported');
            return false;
        }

        try {
            // Release any existing wake lock
            if (this.wakeLock && !this.wakeLock.released) {
                await this.wakeLock.release();
            }

            const browserNav = navigator as {
                wakeLock: { request(type: 'screen'): Promise<WakeLockSentinel> };
            };
            const wakeLock = (await browserNav.wakeLock.request('screen')) as WakeLockSentinel;
            this.wakeLock = wakeLock;

            // Setup event listeners for automatic release
            this.wakeLock?.addEventListener('release', () => {
                this.wakeLock = null;
                console.log('Screen wake lock released');
            });

            console.log('Screen wake lock acquired');
            return true;
        } catch (err) {
            console.warn('Failed to acquire screen wake lock:', err);
            return false;
        }
    }

    async releaseWakeLock(): Promise<void> {
        if (this.wakeLock && !this.wakeLock.released) {
            try {
                await this.wakeLock.release();
            } catch (err) {
                console.warn('Failed to release screen wake lock:', err);
            }
        }
        this.wakeLock = null;
    }

    setupVisibilityHandler(callback: () => Promise<void>) {
        if (this.visibilityChangeHandler) {
            document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
        }

        this.visibilityChangeHandler = async () => {
            if (!document.hidden && this.wakeLock?.released) {
                await callback();
            }
        };

        document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    }

    async initialize(): Promise<void> {
        if (!this.isSupported) return;

        // Request initial wake lock
        await this.requestWakeLock();

        // Setup automatic re-acquisition when page becomes visible again
        this.setupVisibilityHandler(async () => {
            await this.requestWakeLock();
        });
    }

    cleanup(): void {
        if (this.visibilityChangeHandler) {
            document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
            this.visibilityChangeHandler = null;
        }
        this.releaseWakeLock();
    }

    get isActive(): boolean {
        return this.wakeLock !== null && !this.wakeLock?.released;
    }
}

// Create and export singleton instance
const screenWakeLock = new ScreenWakeLockManager();

// Auto-initialize when module loads
screenWakeLock.initialize();

// Cleanup when page unloads
window.addEventListener('beforeunload', () => {
    screenWakeLock.cleanup();
});

export default screenWakeLock;
