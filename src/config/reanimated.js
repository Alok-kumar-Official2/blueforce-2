// Reanimated configuration to suppress warnings
import { LogBox } from 'react-native';

// Configure Reanimated logger to suppress strict mode warnings
if (__DEV__) {
  // Suppress Reanimated warnings about reading shared values during render
  LogBox.ignoreLogs([
    '[Reanimated] Reading from `value` during component render',
    '[Reanimated] Reading from shared value during component render',
  ]);
}

// Optional: Configure Reanimated logger directly if available
try {
  const { configureReanimatedLogger, ReanimatedLogLevel } = require('react-native-reanimated');
  
  if (configureReanimatedLogger) {
    configureReanimatedLogger({
      level: ReanimatedLogLevel.warn,
      strict: false, // Disable strict mode warnings
    });
  }
} catch (error) {
  // Reanimated logger configuration not available, ignore
  console.log('Reanimated logger configuration not available');
}
