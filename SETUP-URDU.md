# Aurum Desk — اردو میں سیٹ اپ

## اہم بات
یہ پروجیکٹ مفت ٹولز کے ساتھ چلانے کے لیے تیار کیا گیا ہے، لیکن Live Market Data، Economic Calendar اور Cloud Notifications کے لیے متعلقہ سروس کی API key / credentials درکار ہوسکتے ہیں۔ کوئی API key ZIP میں شامل نہیں ہے۔ API key کے بغیر Gold price simulated ہوگی اور واضح طور پر simulated لکھی آئے گی۔

## لوکل کمپیوٹر پر چلانا
1. Node.js LTS انسٹال کریں۔
2. اس فولڈر میں PowerShell کھولیں۔
3. `npm install` چلائیں۔
4. `.env.example` کی کاپی بنا کر اس کا نام `.env.local` رکھیں۔
5. مطلوبہ keys `.env.local` میں درج کریں۔
6. `npm run dev` چلائیں اور `http://localhost:3000` کھولیں۔

## اختیاری کنکشن
- `TWELVEDATA_API_KEY`: حقیقی market quotes کے لیے۔
- `FMP_API_KEY`: Economic Calendar کے لیے۔
- `TELEGRAM_BOT_TOKEN` اور `TELEGRAM_CHAT_ID`: Telegram alerts کے لیے۔
- `NTFY_TOPIC`: ntfy alerts کے لیے۔ Public ntfy topic خفیہ نہیں ہوتا؛ لمبا random نام رکھیں۔
- `CRON_SECRET`: alerts endpoint کی حفاظت کے لیے لازمی secret۔

## GitHub Actions Alerts
1. ویب ایپ کو Vercel یا کسی compatible host پر deploy کریں۔
2. Hosting environment میں `CRON_SECRET` سیٹ کریں۔
3. GitHub repository → Settings → Secrets and variables → Actions میں `AURUM_APP_URL` اور `CRON_SECRET` شامل کریں۔
4. Workflow ہر 15 منٹ بعد headlines چیک کرتا ہے۔ GitHub scheduled jobs میں تاخیر ہوسکتی ہے؛ یہ فوری یا یقینی pre-news alert کی ضمانت نہیں۔

## موجودہ حدود
- Headline impact اور Gold context keyword-based rules ہیں، حقیقی AI نہیں اور price prediction نہیں۔
- Economic Calendar تبھی بھرے گا جب FMP key اور متعلقہ plan endpoint کو access دے۔
- Browser Push اور database-backed saved/read state اس ورژن میں شامل نہیں۔
- Free APIs کی limits اور دستیابی provider بدل سکتا ہے۔
