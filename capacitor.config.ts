import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chversedrops.fsw',
  appName: 'CHVerse Drops',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
