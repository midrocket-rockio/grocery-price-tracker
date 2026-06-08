import React, { useEffect, useState } from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import {
  MobileAdMobBanner,
  TestBannerFormats,
} from 'react-native-google-mobile-ads';

const BANNER_AD_UNIT_ID =
  Platform.OS === 'android'
    ? 'ca-app-pub-3940256099942544/6300978111'
    : 'ca-app-pub-3940256099942544/2934735716';

export default function AdBanner() {
  const [adError, setAdError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = MobileAdMobBanner.subscribeToBannerEvents((eventName) => {
      if (eventName === 'failedToReceiveAd') {
        setAdError('Failed to load ad');
      }
    });
    return unsubscribe;
  }, []);

  if (adError) return null;

  return (
    <View style={styles.container}>
      <MobileAdMobBanner
        adUnitID={BANNER_AD_UNIT_ID}
        bannerSize="standard"
        testDevices={[TestBannerFormats.SIMULATOR_ID]}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        onFailedToReceive={(error) => {
          console.warn('[AdMob] Banner failed:', error.message);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
});
