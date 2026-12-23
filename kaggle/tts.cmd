@echo off
rem English narration with a VibeVoice preset voice on Kaggle T4. Usage: kaggle\tts.cmd <script folder> [<script folder> ...] [--voice Frank]   (see kaggle\README.md)
"%~dp0..\tools\.venv\Scripts\python.exe" "%~dp0tts.py" %*
