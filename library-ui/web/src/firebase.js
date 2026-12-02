import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// You will need to replace these with your actual Firebase project credentials
// Go to Firebase Console -> Project Settings -> General -> Your apps -> Firebase SDK snippet
const firebaseConfig = {
  apiKey: "AIzaSyCl27HV-Gx03Lcb4KieHuULAMwFWkMvCAs",
  authDomain: "library-8752f.firebaseapp.com",
  projectId: "library-8752f",
  storageBucket: "library-8752f.firebasestorage.app",
  messagingSenderId: "393553945193",
  appId: "1:393553945193:web:89f043a18847c68b2ef8f8",
  measurementId: "G-8MRMTQDHYR"
};

let messaging = null;

try {
  const app = initializeApp(firebaseConfig);
  messaging = getMessaging(app);
} catch (error) {
  console.warn("Firebase is not configured correctly. Push notifications will be disabled.", error);
}

export const requestFirebaseNotificationPermission = async () => {
  if (!messaging) return null;
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      // Replace with your VAPID key from Firebase Console -> Cloud Messaging -> Web configuration
      const token = await getToken(messaging, {
        vapidKey: 'BOoi1qnylM_t1OarmTrOIQhmaW6_IsmEcaBhqjWQEJY2sBKXEBe_jySdhl8X443LE8-KoPuJqP6Q7sPbTrGmOz8'
      });
      console.log("FCM Token:", token);
      return token;
    } else {
      console.warn("Notification permission denied");
      return null;
    }
  } catch (error) {
    console.error("Failed to get FCM token", error);
    return null;
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (messaging) {
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    }
  });

export { messaging };
