@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
py -3 lancer.py
goto fin
:python
python lancer.py
:fin
if errorlevel 1 pause
