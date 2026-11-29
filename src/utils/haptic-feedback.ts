class HapticFeedbackManager {
    private isSupported = false;

    constructor() {
        this.isSupported = 'vibrate' in navigator;
    }

    light(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate(10);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    medium(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate(25);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    heavy(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate(50);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    success(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate([10, 50, 10]);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    error(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate([100, 50, 100]);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    warning(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate([50, 30, 50]);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    pattern(pattern: number[]): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate(pattern);
        } catch (error) {
            console.warn('Haptic feedback failed:', error);
        }
    }

    stop(): void {
        if (!this.isSupported) return;
        try {
            navigator.vibrate(0);
        } catch (error) {
            console.warn('Haptic feedback stop failed:', error);
        }
    }
}

export const hapticFeedback = new HapticFeedbackManager();
