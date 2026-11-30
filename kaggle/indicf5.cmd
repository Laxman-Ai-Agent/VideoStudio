@echo off
rem IndicF5 Telugu voice-clone test on Kaggle T4. Usage: kaggle\indicf5.cmd REF.wav "exact ref transcript" [--script FILE]
"%~dp0..	ools\.venv\Scripts\python.exe" "%~dp0indicf5.py" %*
