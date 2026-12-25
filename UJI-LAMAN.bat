@echo off
rem Klik dua kali fail ini untuk uji laman di komputer sendiri
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (py local\server.py) else (python local\server.py)
echo.
echo Server sudah berhenti. Jika ada mesej ralat di atas, ambil gambar dan hantar kepada Azmin.
pause
