// Quick Tailwind Reload Script
// Run this when Tailwind classes don't apply immediately

const { exec } = require('child_process');

console.log('🔄 Reloading Tailwind CSS...');

// Kill any existing expo processes
exec('taskkill /f /im node.exe', (error) => {
  if (error) {
    console.log('No existing processes to kill');
  }
  
  // Start expo with cache clear
  setTimeout(() => {
    console.log('🚀 Starting Expo with cleared cache...');
    exec('npx expo start --clear', (error, stdout, stderr) => {
      if (error) {
        console.error(`Error: ${error}`);
        return;
      }
      console.log(stdout);
    });
  }, 2000);
});
