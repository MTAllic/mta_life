@echo off
cd /d C:\Users\AamirM\Desktop\glowboard
echo meemoispretty | C:\Users\AamirM\AppData\Roaming\npm\vercel.cmd env add APP_PASSPHRASE production --force
echo 7f3a9b2c1e8d4f6a0c5b7e2d9f1a3c8b4e6d0f2a5c7b9e1d3f5a7c9b2e4d6f8 | C:\Users\AamirM\AppData\Roaming\npm\vercel.cmd env add SESSION_SECRET production --force
echo Done! Now redeploying...
C:\Users\AamirM\AppData\Roaming\npm\vercel.cmd --prod --yes
echo Deployment done.
pause
