# BookNest Local Dev Launcher (Windows PowerShell)
# Starts all 3 domain microservices, API Gateway, and React Frontend
# Assumes PostgreSQL is running on localhost:5432 with book_catalog_db, book_orders_db, book_payments_db.

$ErrorActionPreference = "Stop"

Write-Host "Starting BookNest Microservices locally..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\services\catalog-service'; npm start" -WindowStyle Minimized
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\services\order-service'; npm start" -WindowStyle Minimized
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\services\payment-service'; npm start" -WindowStyle Minimized
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\gateway'; npm start" -WindowStyle Minimized
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\frontend'; npm run dev" -WindowStyle Minimized

Write-Host "All services launched:" -ForegroundColor Green
Write-Host "  - Frontend      : http://localhost:5173"
Write-Host "  - API Gateway   : http://localhost:3000 (Swagger: http://localhost:3000/docs)"
Write-Host "  - Catalog Svc   : http://localhost:3001"
Write-Host "  - Order Svc     : http://localhost:3002"
Write-Host "  - Payment Svc   : http://localhost:3003"
