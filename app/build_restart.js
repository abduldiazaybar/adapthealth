const { execSync } = require('child_process');

try {
  console.log('Building...');
  execSync('npm run build', { stdio: 'inherit' });
  console.log('Build complete.');
} catch (e) {
  console.error('Build failed', e.message);
}
