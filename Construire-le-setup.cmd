@echo off
rem Fabrique le setup Windows d Amplio : desktop\out\Amplio-Setup-<version>.exe (Node.js 20 ou plus requis).
cd /d "%~dp0"
node tools\desktop.cjs
pause
