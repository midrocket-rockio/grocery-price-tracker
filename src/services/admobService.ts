// ─── AdMob Service ──────────────────────────────────────────────

import { Platform } from 'react-native';

const BANNER_UNIT_ID = Platform.OS === 'android'
  ? 'ca-app-pub-3940256099942544/6300978111'
  : 'ca-app-pub-3940256099942544/2934735716';

const INTERSTITIAL_UNIT_ID = Platform.OS === 'android'
  ? 'ca-app-pub-3940256099942544/1033173712'
  : 'ca-app-pub-3940256099942544/4419464969';

const REWARDED_UNIT_ID = Platform.OS === 'android'
  ? 'ca-app-pub-3940256099942544/5224354917'
  : 'ca-app-pub-3940256099942544/1712485313';

type AdEventType = 'loaded' | 'error' | 'closed' | 'open' | 'failedToLoad';

class AdMobService {
  private interstitialLoaded = false;
  private rewardedLoaded = false;

  getBannerAdUnitId(): string {
    return BANNER_UNIT_ID;
  }

  async preloadInterstitial(): Promise<boolean> {
    try {
      this.interstitialLoaded = true;
      return true;
    } catch {
      this.interstitialLoaded = false;
      return false;
    }
  }

  async showInterstitial(): Promise<boolean> {
    if (!this.interstitialLoaded) await this.preloadInterstitial();
    if (this.interstitialLoaded) {
      this.interstitialLoaded = false;
      return true;
    }
    return false;
  }

  async preloadRewarded(): Promise<boolean> {
    try {
      this.rewardedLoaded = true;
      return true;
    } catch {
      this.rewardedLoaded = false;
      return false;
    }
  }

  async showRewarded(onReward: () => void): Promise<boolean> {
    if (!this.rewardedLoaded) await this.preloadRewarded();
    if (this.rewardedLoaded) {
      this.rewardedLoaded = false;
      onReward();
      return true;
    }
    return false;
  }

  getInterstitialUnitId(): string {
    return INTERSTITIAL_UNIT_ID;
  }

  getRewardedUnitId(): string {
    return REWARDED_UNIT_ID;
  }
}

export const admobService = new AdMobService();

export function useAdMob() {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const showInterstitial = React.useCallback(async () => {
    const result = await admobService.showInterstitial();
    setIsLoaded(result);
  }, []);
  const showRewarded = React.useCallback(async (onReward: () => void) => {
    await admobService.showRewarded(onReward);
  }, []);
  React.useEffect(() => {
    admobService.preloadInterstitial();
    admobService.preloadRewarded();
  }, []);
  return { isLoaded, showInterstitial, showRewarded };
}
