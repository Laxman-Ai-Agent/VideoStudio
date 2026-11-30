@echo off
rem Seed-VC voice conversion on Kaggle T4. Usage: kaggle\seedvc.cmd SOURCE.wav TARGET.wav
"%~dp0..	ools\.venv\Scripts\python.exe" "%~dp0seedvc.py" %*
