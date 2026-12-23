import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getDatabase, ref, get, set, push, onValue } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

const config = window.SMART_ARMOUR_FIREBASE_CONFIG;
let database = null;

try {
  if (config?.projectId && config?.databaseURL) database = getDatabase(initializeApp(config));
} catch (error) {
  console.warn('Firebase demo mode:', error.message);
}

window.smartArmourFirebase = {
  connected: Boolean(database),
  async save(collection, data) {
    if (!database) return false;
    try {
      if (collection === 'sensors') await set(ref(database, 'sensors/current'), data);
      else await push(ref(database, collection), data);
      return true;
    } catch (error) {
      console.warn(`Firebase could not save ${collection}:`, error.message);
      return false;
    }
  },
  async loadSensors() {
    if (!database) return null;
    try {
      const snapshot = await get(ref(database, 'sensors/current'));
      return snapshot.exists() ? snapshot.val() : null;
    } catch (error) {
      console.warn('Firebase could not load sensors:', error.message);
      return null;
    }
  },
  subscribeSensors(callback) {
    if (!database) return () => {};
    return onValue(ref(database, 'sensors/current'), snapshot => {
      if (snapshot.exists()) callback(snapshot.val());
    }, error => console.warn('Firebase sensor listener stopped:', error.message));
  }
};
