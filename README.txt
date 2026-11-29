VERIFY GROUP website — multi-page version

Files:
- index.html — homepage
- services.html — services overview
- about.html — about the project
- methodology.html — methodology and process
- faq.html — frequently asked questions
- contact.html — contact details and preliminary enquiry form
- success.html — form confirmation page
- netlify/functions/telegram-notify.mjs — server-side Telegram notification function
- skn-verify-group.png / skn-mark.png — logo assets

Deployment:
This site is connected to GitHub and Netlify. Upload/commit updated files to the connected GitHub repository; Netlify will deploy automatically. Keep the Netlify functions directory set to netlify/functions and publish directory set to .

The form sends a POST request to /.netlify/functions/telegram-notify and expects the Netlify environment variables TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. Never put the bot token in frontend files or GitHub.
