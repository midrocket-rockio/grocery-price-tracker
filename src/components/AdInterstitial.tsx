import { Platform } from 'react-native';
import { InterstitialAd } from 'react-native-google-mobile-ads';

const INTERSTITIAL_AD_UNIT_ID =
  Platform.OS === 'android'
    ? 'ca-app-pub-3940256099942544/1033173712'
    : 'ca-app-pub-3940256099942544/4411468910';

let interstitial: any = null;

export function showInterstitial() {
  if (interstitial && interstitial.isReady) {
    interstitial.show();
    requestInterstitial();
  }
}

export function requestInterstitial() {
  interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID, {
    requestNonPersonalizedAdsOnly: true,
  });

  interstitial.setListener({
    onAdLoaded: () => console.log('[AdMob] Interstitial loaded'),
    onAdFailedToLoad: (error: any) => console.warn('[AdMob] Interstitial failed:', error.message),
    onAdOpened: () => console.log('[AdMob] Interstitial opened'),
    onAdClosed: () => console.log('[AdMob] Interstitial closed'),
  });

  interstitial.load();
}

export function destroyInterstitial() {
  if (interstitial) {
    interstitial.destroy();
    interstitial = null;
  }
}
