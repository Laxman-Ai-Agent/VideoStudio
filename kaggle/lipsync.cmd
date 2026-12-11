@echo off
rem Lip-sync a portrait to narration on Kaggle T4 (Sonic + GFPGAN). Usage: kaggle\lipsync.cmd <project folder> [fmt]   (see kaggle\README.md)
"%~dp0..\tools\.venv\Scripts\python.exe" "%~dp0lipsync.py" %*
