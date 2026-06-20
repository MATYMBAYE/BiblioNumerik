console.log('Importing server...');
require('./server.js');

let count = 0;
const interval = setInterval(() => {
  count++;
  const handles = process._getActiveHandles().map(h => {
    return h.constructor ? h.constructor.name : 'Unknown';
  });
  console.log(`[${count * 100}ms] Active handles:`, handles);
  if (count >= 20 || handles.length === 0) {
    clearInterval(interval);
  }
}, 100);
