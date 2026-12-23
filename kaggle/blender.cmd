@echo off
rem 3D hero shots with Blender on Kaggle. Usage: kaggle\blender.cmd ^<project folder^> B01 [B02] [--final] [--fmt 9:16]   (see kaggle\README.md)
"%~dp0..\tools\.venv\Scripts\python.exe" "%~dp0blender.py" %*
