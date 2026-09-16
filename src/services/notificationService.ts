import { NotificationAlert, NotificationSubscription, LaunchItem } from '../types';
import { soundEffects } from './soundEffects';

const SUBSCRIPTION_KEY = 'orbital_subscriptions_v1';
const ALERTS_KEY = 'orbital_alerts_history_v1';

class NotificationManager {
  private subscriptions: Map<string, NotificationSubscription> = new Map();
  private alerts: NotificationAlert[] = [];
  private listeners: Set<() => void> = new Set();
  private hasRequestedPermission: boolean = false;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const subData = localStorage.getItem(SUBSCRIPTION_KEY);
      if (subData) {
        const parsed: NotificationSubscription[] = JSON.parse(subData);
        parsed.forEach((sub) => this.subscriptions.set(sub.launchId, sub));
      }

      const alertData = localStorage.getItem(ALERTS_KEY);
      if (alertData) {
        this.alerts = JSON.parse(alertData);
      } else {
        // Initial welcome mission alert
        this.alerts = [
          {
            id: 'init-1',
            launchId: 'starship-ift-7',
            launchName: 'Starship / Super Heavy - Integrated Flight Test 7',
            title: 'Telemetry Feed Online',
            message: 'Orbital tracking telemetry and push alert daemon initialized. Subscriptions armed.',
            timestamp: new Date().toISOString(),
            level: 'info',
            read: false,
          },
        ];
      }
    } catch {
      // ignore JSON parse error
    }
  }

  private saveToStorage() {
    try {
      const subArray = Array.from(this.subscriptions.values());
      localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subArray));
      localStorage.setItem(ALERTS_KEY, JSON.stringify(this.alerts));
    } catch {
      // storage quota or disabled
    }
    this.notifyListeners();
  }

  public subscribeListener(cb: () => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb());
  }

  public getPermissionStatus(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  }

  public async requestPermission(): Promise<NotificationPermission | 'unsupported'> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const perm = await Notification.requestPermission();
      this.hasRequestedPermission = true;
      this.notifyListeners();
      return perm;
    } catch {
      return 'denied';
    }
  }

  public isSubscribed(launchId: string): boolean {
    return this.subscriptions.has(launchId);
  }

  public getSubscription(launchId: string): NotificationSubscription | undefined {
    return this.subscriptions.get(launchId);
  }

  public getAllSubscriptions(): NotificationSubscription[] {
    return Array.from(this.subscriptions.values());
  }

  public getAlerts(): NotificationAlert[] {
    return [...this.alerts];
  }

  public getUnreadAlertCount(): number {
    return this.alerts.filter((a) => !a.read).length;
  }

  public markAllAlertsRead() {
    this.alerts = this.alerts.map((a) => ({ ...a, read: true }));
    this.saveToStorage();
  }

  public clearAlerts() {
    this.alerts = [];
    this.saveToStorage();
  }

  public toggleSubscription(launch: LaunchItem, options?: Partial<NotificationSubscription>): boolean {
    if (this.subscriptions.has(launch.id)) {
      this.subscriptions.delete(launch.id);
      soundEffects.playQuindar(false);
      this.saveToStorage();
      return false;
    } else {
      const newSub: NotificationSubscription = {
        launchId: launch.id,
        launchName: launch.name,
        net: launch.net,
        tMinus24h: options?.tMinus24h ?? true,
        tMinus1h: options?.tMinus1h ?? true,
        tMinus10m: options?.tMinus10m ?? true,
        tMinus1m: options?.tMinus1m ?? true,
        liftoff: options?.liftoff ?? true,
        statusChange: options?.statusChange ?? true,
        subscribedAt: new Date().toISOString(),
      };
      this.subscriptions.set(launch.id, newSub);
      soundEffects.playQuindar(true);

      // Add instant alert confirmation
      this.dispatchAlert({
        launchId: launch.id,
        launchName: launch.name,
        title: `Subscribed: ${launch.name}`,
        message: `Alerts active for T-24h, T-1h, T-10m, and Liftoff. Push notifications armed.`,
        level: 'success',
      });

      this.saveToStorage();
      return true;
    }
  }

  public updateSubscription(launchId: string, updates: Partial<NotificationSubscription>) {
    const existing = this.subscriptions.get(launchId);
    if (!existing) return;
    const updated = { ...existing, ...updates };
    this.subscriptions.set(launchId, updated);
    this.saveToStorage();
  }

  /**
   * Dispatch an alert both to the in-app notification center and to the system browser notification if permitted
   */
  public dispatchAlert(params: {
    launchId: string;
    launchName: string;
    title: string;
    message: string;
    level: 'info' | 'warning' | 'critical' | 'success';
  }) {
    const alert: NotificationAlert = {
      id: 'alert-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      launchId: params.launchId,
      launchName: params.launchName,
      title: params.title,
      message: params.message,
      timestamp: new Date().toISOString(),
      level: params.level,
      read: false,
    };

    this.alerts.unshift(alert);
    if (this.alerts.length > 50) {
      this.alerts = this.alerts.slice(0, 50);
    }

    // Play audible notification chime
    if (params.level === 'warning' || params.level === 'critical') {
      soundEffects.playAlert('warning');
    } else if (params.level === 'success') {
      soundEffects.playAlert('success');
    } else {
      soundEffects.playAlert('info');
    }

    // Try System Web Notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(params.title, {
          body: params.message,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: `${params.launchId}-${Date.now()}`,
          silent: soundEffects.isMuted,
        });
      } catch {
        // Handle iframe security restriction on some browsers
      }
    }

    this.saveToStorage();
  }

  /**
   * Trigger a test notification so the user can verify system push & audio works
   */
  public triggerTestNotification(launch?: LaunchItem) {
    const targetName = launch ? launch.name : 'Falcon 9 • Starlink Group 12-4';
    const targetId = launch ? launch.id : 'test-launch-f9';

    this.dispatchAlert({
      launchId: targetId,
      launchName: targetName,
      title: `T-10 Minutes: ${targetName}`,
      message: `Terminal countdown sequence initiated. Range is GREEN, weather GO (95%). All propulsion systems pressurized.`,
      level: 'warning',
    });
  }
}

export const notificationManager = new NotificationManager();
