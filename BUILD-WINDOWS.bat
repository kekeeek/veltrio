@echo off
REM Double-clic sur Windows (Node.js 20+ requis pour COMPILER, pas pour lancer le .exe)
call npm install || goto :err
call npm run electron:build:win || goto :err
echo.
echo Termine : voir le dossier "release\" (Veltrio-1.0.0-portable-x64.exe)
pause & exit /b 0
:err
echo ECHEC de la compilation & pause & exit /b 1
