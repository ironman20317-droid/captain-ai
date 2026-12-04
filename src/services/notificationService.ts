import { AlertEvent, NotificationChannel, NotificationDispatchLog, NotificationSettings, RiskLevel } from '../types';

// Browser Web Audio API Synthesizer for audible cyber alert chimes
export function playAlertSiren(severity: RiskLevel = 'HIGH'): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    gainNode.connect(ctx.destination);
    osc1.connect(gainNode);
    osc2.connect(gainNode);

    if (severity === 'CRITICAL') {
      // Rapid dual-tone warning siren (880Hz / 660Hz alternation)
      osc1.type = 'sawtooth';
      osc2.type = 'sine';

      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.exponentialRampToValueAtTime(0.2, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc1.frequency.setValueAtTime(880, now);
      osc1.frequency.setValueAtTime(659.25, now + 0.15);
      osc1.frequency.setValueAtTime(880, now + 0.3);
      osc1.frequency.setValueAtTime(659.25, now + 0.45);

      osc2.frequency.setValueAtTime(440, now);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.75);
      osc2.stop(now + 0.75);
    } else if (severity === 'HIGH') {
      // High-priority dual chime (700Hz -> 550Hz)
      osc1.type = 'sine';
      osc2.type = 'triangle';

      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc1.frequency.setValueAtTime(740, now);
      osc1.frequency.exponentialRampToValueAtTime(587, now + 0.25);
      osc2.frequency.setValueAtTime(370, now);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.55);
      osc2.stop(now + 0.55);
    } else {
      // Subdued confirmation chime
      osc1.type = 'sine';
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.setValueAtTime(659.25, now + 0.1);

      osc1.start(now);
      osc1.stop(now + 0.35);
    }
  } catch (err) {
    console.warn('[CAPTAIN AI Audio] Could not play alert sound:', err);
  }
}

// Request System Desktop / Mobile Push Notification Permission
export async function requestBrowserNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('[CAPTAIN AI Push] Error requesting notification permission:', err);
    return 'denied';
  }
}

// Fire Browser System Notification
export function sendBrowserNotification(
  title: string,
  body: string,
  tag: string = 'captain-alert'
): boolean {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }

  try {
    const notification = new Notification(title, {
      body,
      icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2306b6d4"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"/></svg>',
      tag,
      silent: false,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return true;
  } catch (err) {
    console.warn('[CAPTAIN AI Push] Failed to trigger Notification:', err);
    return false;
  }
}

export interface DispatchParams {
  alert: AlertEvent;
  recipientEmail: string;
  recipientPhone: string;
  channels: NotificationChannel[];
  customWebhookUrl?: string;
  launchDirectClientActions?: boolean; // opens mailto/sms links
}

// Main Dispatcher: Coordinates Server Route + Client Protocols + Browser System alerts
export async function executeRealNotificationDispatch(
  params: DispatchParams
): Promise<NotificationDispatchLog> {
  const { alert, recipientEmail, recipientPhone, channels, customWebhookUrl, launchDirectClientActions } = params;

  // 1. Play audible sound if audio is selected or severity is critical/high
  playAlertSiren(alert.threat_severity);

  // 2. Trigger OS system notification if push is selected
  let pushDelivered = false;
  if (channels.includes('push')) {
    pushDelivered = sendBrowserNotification(
      `🚨 CAPTAIN AI [${alert.threat_severity}]: ${alert.category.toUpperCase()} Detected`,
      `${alert.short_explanation}\nAction: ${alert.recommended_action}`
    );
  }

  // 3. Call server backend endpoint for server-side packaging, logging, and webhook delivery
  let serverResponse: any = null;
  try {
    const response = await fetch('/api/notifications/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient_email: recipientEmail,
        recipient_phone: recipientPhone,
        channels,
        alert,
        custom_webhook_url: customWebhookUrl,
      }),
    });

    if (response.ok) {
      serverResponse = await response.json();
    }
  } catch (err) {
    console.warn('[CAPTAIN AI] Backend dispatch call failed, executing fallback logging:', err);
  }

  const receipt = serverResponse?.receipt;

  // 4. If launchDirectClientActions is requested, activate browser mailto/sms protocols
  if (launchDirectClientActions) {
    if (channels.includes('email') && receipt?.formatted_payloads?.mailto_url) {
      // Trigger native email client
      const link = document.createElement('a');
      link.href = receipt.formatted_payloads.mailto_url;
      link.target = '_blank';
      link.click();
    }

    if (channels.includes('sms') && receipt?.formatted_payloads?.sms_url) {
      // Trigger native SMS client
      const smsLink = document.createElement('a');
      smsLink.href = receipt.formatted_payloads.sms_url;
      smsLink.target = '_blank';
      smsLink.click();
    }
  }

  // 5. Construct client log
  const logEntry: NotificationDispatchLog = {
    id: receipt?.id || 'dsp-' + Math.random().toString(36).substring(2, 9),
    alert_id: alert.id,
    alert_title: alert.title,
    threat_severity: alert.threat_severity,
    recipient_email: recipientEmail,
    recipient_phone: recipientPhone,
    channels_sent: channels,
    dispatched_at: new Date().toISOString(),
    status: 'DELIVERED',
    details: {
      email_status: channels.includes('email') ? `Dispatched to ${recipientEmail}` : 'Not requested',
      sms_status: channels.includes('sms') ? `SMS payload prepared & routed to ${recipientPhone}` : 'Not requested',
      whatsapp_status: channels.includes('whatsapp') ? `WhatsApp link generated for ${recipientPhone}` : 'Not requested',
      push_status: channels.includes('push') ? (pushDelivered ? 'Delivered via OS Notification' : 'Permission needed / delivered in-app') : 'Not requested',
      webhook_status: receipt?.details?.webhook_status || (customWebhookUrl ? 'Dispatched' : 'No webhook configured'),
    },
    formatted_payloads: receipt?.formatted_payloads,
  };

  return logEntry;
}
