@echo off
chcp 65001 >nul 2>&1
title OPİFEX ANALYTICS
start "" /B node "%~dp0server.js"
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:4850/"
