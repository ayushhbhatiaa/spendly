import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.spenndly.app',
  appName: 'Spenndly',
  webDir: 'dist/spenndly/browser',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3200,
      backgroundColor: '#1B4332',
      showSpinner: false
    }
  }
};

export default config;
