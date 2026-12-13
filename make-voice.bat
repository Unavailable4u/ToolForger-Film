@echo off
setlocal
cd /d "%~dp0"
set "VOICE=%~1"
if "%VOICE%"=="" set "VOICE=jane"
set "VIDEO=%~2"
if "%VIDEO%"=="" set "VIDEO=out\toolforge-film.mp4"
where uv >nul 2>nul
if %errorlevel%==0 (
  uv run --python 3.12 --with pocket-tts --with imageio-ffmpeg python scripts\make-voice.py --voice "%VOICE%" --video "%VIDEO%"
  exit /b
)
if not exist .venv-voice\Scripts\python.exe (
  python -m venv .venv-voice || exit /b 1
  .venv-voice\Scripts\python -m pip install --upgrade pip pocket-tts imageio-ffmpeg || exit /b 1
)
.venv-voice\Scripts\python scripts\make-voice.py --voice "%VOICE%" --video "%VIDEO%"
