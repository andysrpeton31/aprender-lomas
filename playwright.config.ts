import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/e2e',workers:2,timeout:45000,
 use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium',headless:true},
 webServer:{command:'npx vite preview --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:false},
});
