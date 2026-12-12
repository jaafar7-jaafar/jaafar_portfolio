const { defineConfig } = require('@playwright/test');
const fs = require('fs');
const browsers = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: { baseURL: 'http://localhost:3000', launchOptions: { executablePath: browsers.find(path => fs.existsSync(path)) }, reducedMotion: 'reduce' },
  webServer: {command:'npm.cmd start',url:'http://localhost:3000',reuseExistingServer:true,timeout:120000,env:{BROWSER:'none'}},
});
