// Mashq serveri — Phase 0 prototipida haqiqiy server o'rnida (outbox transport kontrakti).
// Hech qayerga signal yoki qo'ng'iroq ketmaydi. Sinovchi internetni "o'chira" oladi.
// Server idempotent: bir xil ID qayta kelsa, bitta yozuv qoladi (haqiqiy server ham shunday ishlaydi).

export function createDrillServer({ now, schedule, latencyMs = 700 }) {
  let online = true;
  const log = [];

  const transport = {
    send(item) {
      return new Promise((resolve, reject) => {
        schedule(() => {
          if (!online) {
            const error = new Error('offline');
            error.offline = true;
            reject(error);
            return;
          }
          const receivedAt = now();
          if (!log.some((x) => x.id === item.id)) log.push({ ...item, receivedAt });
          resolve({ receivedAt });
        }, online ? latencyMs : 30);
      });
    },
  };

  return {
    transport,
    isOnline: () => online,
    setOnline(value) { online = Boolean(value); },
    log: () => log.slice(),
  };
}
