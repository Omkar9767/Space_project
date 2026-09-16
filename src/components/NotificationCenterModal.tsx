import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  Info,
  Trash2,
  Volume2,
  VolumeX,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { soundEffects } from '../services/soundEffects';
import { NotificationAlert, NotificationSubscription } from '../types';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [alerts, setAlerts] = useState<NotificationAlert[]>([]);
  const [subscriptions, setSubscriptions] = useState<NotificationSubscription[]>([]);
  const [permission, setPermission] = useState<string>('default');
  const [isMuted, setIsMuted] = useState<boolean>(soundEffects.isMuted);

  useEffect(() => {
    if (!isOpen) return;

    notificationManager.markAllAlertsRead();
    setAlerts(notificationManager.getAlerts());
    setSubscriptions(notificationManager.getAllSubscriptions());
    setPermission(notificationManager.getPermissionStatus());
    setIsMuted(soundEffects.isMuted);

    const unsub = notificationManager.subscribeListener(() => {
      setAlerts(notificationManager.getAlerts());
      setSubscriptions(notificationManager.getAllSubscriptions());
      setPermission(notificationManager.getPermissionStatus());
    });

    return unsub;
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRequestPermission = async () => {
    soundEffects.playQuindar(true);
    const result = await notificationManager.requestPermission();
    setPermission(result);
  };

  const handleTestNotification = () => {
    notificationManager.triggerTestNotification();
  };

  const handleClearAlerts = () => {
    soundEffects.playTelemetryPing();
    notificationManager.clearAlerts();
    setAlerts([]);
  };

  const handleUnsubscribe = (launchId: string) => {
    // Find launch item to pass to toggle
    const sub = subscriptions.find((s) => s.launchId === launchId);
    if (sub) {
      notificationManager.toggleSubscription({
        id: sub.launchId,
        name: sub.launchName,
        net: sub.net,
      } as any);
    }
  };

  const handleToggleAudio = () => {
    const next = soundEffects.toggleMute();
    setIsMuted(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div
        className="relative w-full max-w-2xl rounded-2xl border border-cyan-500/40 bg-[#060a12] text-slate-100 shadow-[0_0_60px_rgba(6,182,212,0.15)] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-[#080d18] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-500 text-black">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display-telemetry text-lg font-bold text-slate-100">
                MISSION COUNTDOWN PUSH ALERTS & TELEMETRY LOG
              </h3>
              <p className="text-xs font-mono-telemetry text-slate-400">
                Manage upcoming launch triggers, browser push daemon, and alert audio.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs font-mono-telemetry">
          {/* Permission Card */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#080c16] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300 font-bold uppercase">BROWSER PUSH STATUS:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    permission === 'granted'
                      ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                      : permission === 'denied'
                      ? 'bg-red-950/60 text-red-400 border border-red-500/30'
                      : 'bg-amber-950/60 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {permission.toUpperCase()}
                </span>
              </div>

              {permission !== 'granted' && (
                <button
                  onClick={handleRequestPermission}
                  className="px-3 py-1.5 rounded bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition-colors text-[11px]"
                >
                  ENABLE BROWSER NOTIFICATIONS
                </button>
              )}
            </div>

            <p className="text-slate-400 text-[11px]">
              When enabled, receive system notifications at T-24h, T-1h, T-10m, and Liftoff even if you switch tabs.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={handleTestNotification}
                className="flex items-center space-x-1.5 px-3 py-1 rounded border border-cyan-500/40 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/40 transition-colors text-[10px]"
              >
                <Send className="w-3 h-3" />
                <span>TEST PUSH & SOUND ALERT</span>
              </button>

              <button
                onClick={handleToggleAudio}
                className="flex items-center space-x-1.5 px-3 py-1 rounded border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 transition-colors text-[10px]"
              >
                {isMuted ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
                <span>MISSION SOUNDS: {isMuted ? 'MUTED' : 'ACTIVE'}</span>
              </button>
            </div>
          </div>

          {/* Subscribed Missions List */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="uppercase text-cyan-400 font-bold">
                ACTIVE LAUNCH SUBSCRIPTIONS ({subscriptions.length})
              </span>
              <span className="text-[10px] text-slate-500">ARMED DAEMONS</span>
            </div>

            {subscriptions.length > 0 ? (
              <div className="space-y-2">
                {subscriptions.map((sub) => (
                  <div
                    key={sub.launchId}
                    className="p-3 rounded-lg border border-slate-800 bg-[#070b14] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-slate-200 text-sm font-display-telemetry">
                        {sub.launchName}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                        <span className="text-slate-400">Triggers:</span>
                        {sub.tMinus24h && <span className="px-1.5 rounded bg-slate-900 text-slate-300">T-24h</span>}
                        {sub.tMinus1h && <span className="px-1.5 rounded bg-slate-900 text-slate-300">T-1h</span>}
                        {sub.tMinus10m && <span className="px-1.5 rounded bg-cyan-950 text-cyan-300">T-10m</span>}
                        {sub.liftoff && <span className="px-1.5 rounded bg-emerald-950 text-emerald-300">Liftoff</span>}
                      </div>
                    </div>

                    <button
                      onClick={() => handleUnsubscribe(sub.launchId)}
                      title="Disarm notifications for this launch"
                      className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-900/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-lg border border-slate-900 bg-[#070b14] text-center text-slate-500">
                No active countdown subscriptions armed. Click the bell icon on any launch card to subscribe.
              </div>
            )}
          </div>

          {/* Telemetry Alert History Feed */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="uppercase text-slate-400 font-bold">
                TELEMETRY NOTIFICATION LOG
              </span>
              {alerts.length > 0 && (
                <button
                  onClick={handleClearAlerts}
                  className="text-[10px] text-slate-500 hover:text-red-400 transition-colors"
                >
                  CLEAR LOG
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {alerts.length > 0 ? (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 rounded-lg border border-slate-800/80 bg-[#070b14] space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5">
                        {alert.level === 'warning' || alert.level === 'critical' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : alert.level === 'success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        )}
                        <span className="font-bold text-slate-200">{alert.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{alert.message}</p>
                  </div>
                ))
              ) : (
                <div className="p-3 text-center text-slate-500">Alert log empty.</div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#080d18] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-cyan-500 text-black font-mono-telemetry font-bold text-xs uppercase tracking-wider hover:bg-cyan-400 transition-colors"
          >
            DISMISS
          </button>
        </div>
      </div>
    </div>
  );
};
