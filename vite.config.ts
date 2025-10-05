// في ملف vite.config.js أو ts
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa' // استيراد الإضافة
// ...

export default defineConfig({
  plugins: [
    // ... الإضافات الأخرى
    VitePWA({
      registerType: 'autoUpdate', // تحديث تلقائي للمنظومة عند الاتصال بالإنترنت
      injectRegister: 'auto',
      workbox: {
        // تخزين كل ملفات مجلد assets (مثل index-Cu8217Wv.js و index-CWaCLY_T.css)
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'], 
      },
      // إعدادات البيان (Manifest)
      manifest: {
        name: 'اسم منظومتك الأوف لاين',
        short_name: 'اختصار الاسم',
        description: 'وصف قصير للمنظومة',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          // ... أيقونات أخرى (يجب عليك إنشاء هذه الملفات)
        ],
      },
    })
  ],
  // ...
})