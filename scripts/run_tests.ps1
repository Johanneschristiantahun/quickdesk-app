# run_tests.ps1 - QuickDesk Automated Integration Test Suite
# Menguji seluruh endpoint API pada backend Express + SQLite.

$rootDir = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $rootDir "backend"
$serverScript = Join-Path $backendDir "server.js"

Write-Host "QuickDesk API Automated Test Suite (Kelompok 12)" -ForegroundColor Cyan

# Menyalakan server backend di background
Write-Host "[1/3] Menjalankan server backend QuickDesk..." -ForegroundColor Yellow
$proc = Start-Process node -ArgumentList "`"$serverScript`"" -WorkingDirectory $backendDir -PassThru
Start-Sleep -Seconds 2

$passed = 0
$total = 9

try {
    # Test 1: Health Check
    Write-Host "Test 1: GET /api/health" -NoNewline
    $health = Invoke-RestMethod -Uri "http://localhost:3000/api/health" -Method Get
    if ($health.status -eq "online") {
        Write-Host " -> PASSED (Server Online)" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 2: Register User Baru
    Write-Host "Test 2: POST /api/auth/register" -NoNewline
    $randNum = Get-Random -Minimum 1000 -Maximum 9999
    $testUser = "testuser_$randNum"
    $regBody = @{
        username = $testUser
        password = "password123"
        full_name = "Mahasiswa Uji"
        role = "employee"
    } | ConvertTo-Json

    $reg = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -ContentType "application/json" -Body $regBody
    if ($reg.user.username -eq $testUser) {
        Write-Host " -> PASSED (User ID: $($reg.user.id))" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 3: Login User
    Write-Host "Test 3: POST /api/auth/login" -NoNewline
    $loginBody = @{
        username = $testUser
        password = "password123"
    } | ConvertTo-Json

    $login = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
    $userToken = $login.token
    if ($userToken) {
        Write-Host " -> PASSED (JWT Received)" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 4: Tolak Akses Tanpa Token
    Write-Host "Test 4: POST /api/tickets tanpa Token (401)" -NoNewline
    $ticketBody = @{
        title = "Uji Coba Tanpa Login"
        category = "Hardware"
        priority = "High"
        description = "Mencoba membuat tiket tanpa login"
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:3000/api/tickets" -Method Post -ContentType "application/json" -Body $ticketBody
        Write-Host " -> FAILED" -ForegroundColor Red
    } catch {
        Write-Host " -> PASSED (Expected 401)" -ForegroundColor Green
        $passed++
    }

    # Test 5: Buat Tiket IT dengan Token
    Write-Host "Test 5: POST /api/tickets dengan Token" -NoNewline
    $validTicketBody = @{
        title = "Mouse Laboratorium Komputer Rusak"
        category = "Hardware"
        priority = "Medium"
        description = "Klik kiri mouse tidak merespons di PC nomor 14."
    } | ConvertTo-Json

    $headers = @{ Authorization = "Bearer $userToken" }
    $created = Invoke-RestMethod -Uri "http://localhost:3000/api/tickets" -Method Post -ContentType "application/json" -Headers $headers -Body $validTicketBody
    $ticketId = $created.ticket.id
    if ($ticketId) {
        Write-Host " -> PASSED (Ticket #$ticketId)" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 6: Ambil Daftar Tiket
    Write-Host "Test 6: GET /api/tickets" -NoNewline
    $ticketsList = Invoke-RestMethod -Uri "http://localhost:3000/api/tickets" -Method Get -Headers $headers
    if ($ticketsList.Count -ge 1) {
        Write-Host " -> PASSED (Total: $($ticketsList.Count))" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 7: Admin Login & Update Status
    Write-Host "Test 7: PATCH /api/tickets/$ticketId (Admin)" -NoNewline
    $adminLoginBody = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
    $adminLogin = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -ContentType "application/json" -Body $adminLoginBody
    $adminToken = $adminLogin.token

    $adminHeaders = @{ Authorization = "Bearer $adminToken" }
    $patchBody = @{ status = "In Progress" } | ConvertTo-Json
    $updated = Invoke-RestMethod -Uri "http://localhost:3000/api/tickets/$ticketId" -Method Patch -ContentType "application/json" -Headers $adminHeaders -Body $patchBody
    if ($updated.ticket.status -eq "In Progress") {
        Write-Host " -> PASSED (In Progress)" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 8: AI Ticket Triage
    Write-Host "Test 8: POST /api/ai/triage" -NoNewline
    $aiBody = @{
        title = "Wi-Fi Ruang Kuliah RTO dan Lambat"
        description = "Koneksi access point sering putus dan DHCP lease penuh."
    } | ConvertTo-Json
    $aiRes = Invoke-RestMethod -Uri "http://localhost:3000/api/ai/triage" -Method Post -ContentType "application/json" -Body $aiBody
    if ($aiRes.category -eq "Network" -and $aiRes.badge -eq "AI-suggested") {
        Write-Host " -> PASSED (Network / $($aiRes.priority))" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

    # Test 9: Admin Hapus Tiket
    Write-Host "Test 9: DELETE /api/tickets/$ticketId" -NoNewline
    $del = Invoke-RestMethod -Uri "http://localhost:3000/api/tickets/$ticketId" -Method Delete -Headers $adminHeaders
    if ($del.message -match "berhasil") {
        Write-Host " -> PASSED" -ForegroundColor Green
        $passed++
    } else {
        Write-Host " -> FAILED" -ForegroundColor Red
    }

} finally {
    Write-Host "[3/3] Menghentikan proses server..." -ForegroundColor Yellow
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}

Write-Host "Hasil Pengujian: $passed / $total Lolos" -ForegroundColor Green
