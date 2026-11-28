@echo off
REM Fait confiance a l'editeur "Loopayeh" sur CE PC uniquement (certificat auto-signe).
REM Lance en administrateur automatiquement.
net session >nul 2>&1 || (powershell -Command "Start-Process '%~f0' -Verb RunAs" & exit /b)
cd /d "%~dp0"
certutil -addstore -f Root Loopayeh.cer
certutil -addstore -f TrustedPublisher Loopayeh.cer
echo.
echo Termine. Vous pouvez lancer Veltrio.exe (a refaire si un nouveau build change le certificat).
pause
