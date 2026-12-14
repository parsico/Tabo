/* Cross-browser MV3 background service worker for Tabo Focus Timer alarms */
const api = typeof browser !== 'undefined' ? browser : chrome;

const ALARM_NAME = 'tabo-focus-complete';

api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') return;
  if (message.type === 'TABO_SET_TIMER') {
    const { endTime, phaseLabel } = message;
    api.alarms.clear(ALARM_NAME).then(() => {
      if (typeof endTime === 'number' && endTime > Date.now()) {
        api.alarms.create(ALARM_NAME, { when: endTime });
        api.storage.local.set({
          tabo_active_alarm: { endTime, phaseLabel: phaseLabel || 'Focus' }
        });
      }
    });
    sendResponse({ ok: true });
  } else if (message.type === 'TABO_CLEAR_TIMER') {
    api.alarms.clear(ALARM_NAME).then(() => {
      api.storage.local.remove('tabo_active_alarm');
    });
    sendResponse({ ok: true });
  }
  return true;
});

api.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  api.storage.local.get('tabo_active_alarm').then((data) => {
    const info = data?.tabo_active_alarm;
    const phase = info?.phaseLabel || 'Focus';
    api.notifications.create('tabo-timer-done', {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Tabo — ' + phase,
      message: phase + ' session completed.'
    });
    api.storage.local.remove('tabo_active_alarm');
  });
});
