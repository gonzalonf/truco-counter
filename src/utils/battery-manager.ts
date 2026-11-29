interface BatteryManager extends EventTarget {
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
    level: number;
}

interface BatteryInfo {
    level: number;
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
}

class BatteryManagerClass {
    private battery: BatteryManager | null = null;
    private listeners: Set<(batteryInfo: BatteryInfo) => void> = new Set();
    private updateInterval: ReturnType<typeof setInterval> | null = null;

    async init(): Promise<boolean> {
        try {
            if ('getBattery' in navigator) {
                const browserNav = navigator as { getBattery(): Promise<BatteryManager> };
                this.battery = await browserNav.getBattery();
                this.setupEventListeners();
                return true;
            }
            return false;
        } catch (error) {
            console.warn('Battery API not available:', error);
            return false;
        }
    }

    private setupEventListeners() {
        if (!this.battery) return;

        const updateBatteryInfo = () => {
            if (!this.battery) return;
            const batteryInfo: BatteryInfo = {
                level: this.battery.level,
                charging: this.battery.charging,
                chargingTime: this.battery.chargingTime,
                dischargingTime: this.battery.dischargingTime,
            };
            this.listeners.forEach((listener) => listener(batteryInfo));
        };

        this.battery.addEventListener('levelchange', updateBatteryInfo);
        this.battery.addEventListener('chargingchange', updateBatteryInfo);
        this.battery.addEventListener('chargingtimechange', updateBatteryInfo);
        this.battery.addEventListener('dischargingtimechange', updateBatteryInfo);

        // Initial update
        updateBatteryInfo();
    }

    getBatteryInfo(): BatteryInfo | null {
        if (!this.battery) return null;
        return {
            level: this.battery.level,
            charging: this.battery.charging,
            chargingTime: this.battery.chargingTime,
            dischargingTime: this.battery.dischargingTime,
        };
    }

    addListener(listener: (batteryInfo: BatteryInfo) => void) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    shouldEnableBatterySaver(): boolean {
        const batteryInfo = this.getBatteryInfo();
        if (!batteryInfo) return false;

        // Enable battery saver when battery is below 20% and not charging
        return batteryInfo.level < 0.2 && !batteryInfo.charging;
    }

    startPeriodicCheck(intervalMs = 30000) {
        this.updateInterval = setInterval(() => {
            const batteryInfo = this.getBatteryInfo();
            if (batteryInfo) {
                this.listeners.forEach((listener) => listener(batteryInfo));
            }
        }, intervalMs);
    }

    stopPeriodicCheck() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    cleanup() {
        this.stopPeriodicCheck();
        this.listeners.clear();
        this.battery = null;
    }
}

export const batteryManager = new BatteryManagerClass();
export type { BatteryInfo };
