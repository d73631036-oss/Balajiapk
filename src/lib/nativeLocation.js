// This module is only meaningfully active when the app is running inside
// the Capacitor-wrapped native Android/iOS app. In the regular web build
// (desktop browsers, the Vercel-hosted site) isNativeApp() returns false
// and the rest of the app falls back to the normal browser Geolocation API,
// which only works while the tab/app is in the foreground.
//
// Inside the native app, @capacitor-community/background-geolocation keeps
// reporting locations even when the screen is off or the app is in the
// background, by running an Android foreground service (with a persistent
// notification) / iOS background location mode under the hood.

import { Capacitor } from '@capacitor/core';

export function isNativeApp() {
  try {
    return !!(Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
}

let activeWatcherId = null;

/**
 * Starts continuous background location tracking on the native app.
 * onLocation(loc) is called for every update: { latitude, longitude, accuracy, time }
 * onError(message) is called on permission/other failures.
 */
export async function startNativeBackgroundTracking(onLocation, onError) {
  try {
    const { BackgroundGeolocation } = await import('@capacitor-community/background-geolocation');
    activeWatcherId = await BackgroundGeolocation.addWatcher(
      {
        backgroundTitle: 'Balaji HRMS — Route tracking active',
        backgroundMessage: 'Your location is being logged for today\'s field route.',
        requestPermissions: true,
        stale: false,
        distanceFilter: 30, // metres between updates — tune for battery vs. precision
      },
      (location, error) => {
        if (error) {
          if (error.code === 'NOT_AUTHORIZED') {
            onError && onError(
              'Background location permission was denied. Enable "Allow all the time" location permission for this app in your phone\'s Settings, then check in again.'
            );
          } else {
            onError && onError('Could not get a location update. Please check that GPS is turned on.');
          }
          return;
        }
        if (location) {
          onLocation && onLocation({
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            time: new Date().toISOString(),
          });
        }
      }
    );
  } catch (e) {
    onError && onError('Background tracking plugin is not available in this build.');
  }
}

export async function stopNativeBackgroundTracking() {
  if (activeWatcherId == null) return;
  try {
    const { BackgroundGeolocation } = await import('@capacitor-community/background-geolocation');
    await BackgroundGeolocation.removeWatcher({ id: activeWatcherId });
  } catch (e) {
    // best-effort
  }
  activeWatcherId = null;
}
