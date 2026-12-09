# ==============================================================================
# CINESCALE — 1-CLICK MYSQL DATABASE IMPORTER FOR WINDOWS
# ==============================================================================

param (
    [string]$MySqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
    [string]$SqlFile = "$PSScriptRoot\cinescale_mysql_full.sql",
    [string]$User = "root"
)

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🎬 CINESCALE LUXURY CINEMA — MYSQL DATABASE INITIALIZER" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Check if MySQL CLI exists
if (-not (Test-Path $MySqlPath)) {
    Write-Host "[!] MySQL executable not found at: $MySqlPath" -ForegroundColor Red
    Write-Host "    Vui long kiem tra lai duong dan cai dat MySQL cua ban." -ForegroundColor Yellow
    Exit 1
}

# 2. Check MySQL Service status
$service = Get-Service -Name MySQL80 -ErrorAction SilentlyContinue
if ($service) {
    if ($service.Status -ne "Running") {
        Write-Host "[*] Dich vu MySQL80 dang o trang thai: $($service.Status)" -ForegroundColor Yellow
        Write-Host "[*] Dang thu khoi dong MySQL80 service..." -ForegroundColor Cyan
        try {
            Start-Service MySQL80 -ErrorAction Stop
            Write-Host "[✓] Khoi dong MySQL80 thanh cong!" -ForegroundColor Green
        } catch {
            Write-Host "[!] Khong the khoi dong service tu dong (can quyen Administrator)." -ForegroundColor Yellow
            Write-Host "    Hay mo PowerShell voi quyen 'Run as Administrator' va chay: net start MySQL80" -ForegroundColor Yellow
        }
    } else {
        Write-Host "[✓] MySQL80 Service dang hoat dong binh thuong (Running)." -ForegroundColor Green
    }
}

# 3. Check SQL file exists
if (-not (Test-Path $SqlFile)) {
    Write-Host "[!] Khong tim thay tep SQL: $SqlFile" -ForegroundColor Red
    Exit 1
}

Write-Host "`n[*] Chuan bi import file SQL vao MySQL Server..." -ForegroundColor Cyan
Write-Host "    Tep nguon: $SqlFile" -ForegroundColor DarkGray
Write-Host "    Tai khoan: $User" -ForegroundColor DarkGray

# 4. Prompt for password and execute
Write-Host "`n[?] Vui long nhap mat khau root MySQL cua ban khi duoc hoi duoi day:" -ForegroundColor Yellow
Get-Content $SqlFile | & $MySqlPath -u $User -p

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n==========================================================" -ForegroundColor Green
    Write-Host "🎉 CHUC MUNG! DATABASE cinescale_db DA DUOC KHOI TAO THANH CONG!" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "Cac bang da duoc tao va nap du lieu:" -ForegroundColor Cyan
    Write-Host "  • movies (7 phim bom tan va thong tin chi tiet)" -ForegroundColor White
    Write-Host "  • cinema_halls (Grand Hall 01, Grand Hall 02)" -ForegroundColor White
    Write-Host "  • seats (112 ghe tu A01 toi H04 Daybed)" -ForegroundColor White
    Write-Host "  • showtimes (Cac suat chieu trong ngay)" -ForegroundColor White
    Write-Host "  • concessions (6 combo bap nuoc cao cap)" -ForegroundColor White
    Write-Host "  • bookings & booking_seats (Don hang mau CS-892401)" -ForegroundColor White
    Write-Host "  • Views & Stored Procedures chong trung ghe (Principle #2)" -ForegroundColor White
} else {
    Write-Host "`n[!] Import that bai hoac sai mat khau. Ma loi: $LASTEXITCODE" -ForegroundColor Red
    Write-Host "    Ban cung co the mo file cinescale_mysql_full.sql bang MySQL Workbench de chay." -ForegroundColor Yellow
}
