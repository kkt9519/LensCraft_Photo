$ErrorActionPreference = "Stop"

Write-Host "=== LensCraft Spring Boot Backend Launcher ===" -ForegroundColor Cyan

# Ensure JAVA_HOME points to a valid JDK installation
$validJava = $false
if ($env:JAVA_HOME) {
    try {
        $cleanJava = $env:JAVA_HOME.Trim().Trim('"').TrimEnd('\')
        if (Test-Path (Join-Path $cleanJava "bin\java.exe")) {
            $env:JAVA_HOME = $cleanJava
            $validJava = $true
        }
    } catch {
        $validJava = $false
    }
}

if (-not $validJava) {
    $candidates = @()
    if (Test-Path "C:\Program Files\Java") {
        $candidates += Get-ChildItem "C:\Program Files\Java" -Directory |
            Sort-Object Name -Descending |
            Select-Object -ExpandProperty FullName
    }
    $found = $candidates | Where-Object { Test-Path (Join-Path $_ "bin\java.exe") } | Select-Object -First 1
    if ($found) {
        $env:JAVA_HOME = $found
    } else {
        throw "No valid JDK found under 'C:\Program Files\Java'. Please set JAVA_HOME to your JDK directory."
    }
}
$env:PATH = (Join-Path $env:JAVA_HOME "bin") + ";" + $env:PATH
Write-Host "Using JAVA_HOME: $env:JAVA_HOME" -ForegroundColor DarkGray

if (-not $env:DB_USERNAME) {
    $env:DB_USERNAME = "root"
}

if (-not $env:DB_PASSWORD) {
    Write-Host "Enter MySQL password for '$($env:DB_USERNAME)' (characters are hidden while typing, then press Enter):" -ForegroundColor Yellow
    $secPass = Read-Host -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
    $env:DB_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if (-not $env:JWT_SECRET) {
    $bytes = New-Object byte[] 48
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
}

if (-not $env:SPRING_PROFILES_ACTIVE) {
    $env:SPRING_PROFILES_ACTIVE = "local"
}
if (-not $env:SEED_ADMIN_PASSWORD) { $env:SEED_ADMIN_PASSWORD = "AdminPassword123!" }
if (-not $env:SEED_USER_PASSWORD)  { $env:SEED_USER_PASSWORD  = "UserPassword123!" }

$mvnPath = "C:\Users\Admin\.m2\wrapper\dists\apache-maven-3.9.6\0f95e7798d182e3371f3fee6d8202d3a56e6d71dfd3a2402139882ef2fbe7476\bin\mvn.cmd"
if (-not (Test-Path $mvnPath)) {
    $mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue
    if ($mvnCmd) {
        $mvnPath = $mvnCmd.Source
    } else {
        throw "Maven executable not found. Please install Maven or ensure mvn is on PATH."
    }
}

Write-Host "Starting LensCraft Backend on http://localhost:8080 (this may take 15-25s)..." -ForegroundColor Green
Set-Location (Join-Path $PSScriptRoot "backend")
& $mvnPath spring-boot:run
if ($LASTEXITCODE -ne 0) {
    Write-Host "Backend exited with code $LASTEXITCODE." -ForegroundColor Red
    exit $LASTEXITCODE
}
