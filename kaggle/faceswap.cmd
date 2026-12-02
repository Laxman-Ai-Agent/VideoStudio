@echo off
rem Face-swap a project's AI stills onto its master portraits on Kaggle CPU. Usage: kaggle\faceswap.cmd <project folder>   (see kaggle\README.md)
"%~dp0..\tools\.venv\Scripts\python.exe" "%~dp0faceswap.py" %*
