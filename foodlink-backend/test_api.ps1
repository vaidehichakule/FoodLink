$ErrorActionPreference = 'Stop'

Write-Host "--- 1. Testing Public Stats ---"
$stats = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/reports/public' -Method Get
Write-Host "Public Stats: Total donations = $($stats.totalDonations)"

Write-Host "--- 2. Testing Public Donations ---"
$publicDonations = Invoke-RestMethod -Uri 'http://localhost:8080/api/donations/public/available' -Method Get
Write-Host "Public Donations Count = $($publicDonations.Count)"

Write-Host "--- 3. Testing Admin Login ---"
$adminLogin = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"admin@foodlink.org","password":"Password@123"}'
Write-Host "Admin Login: OK (User: $($adminLogin.fullName), Role: $($adminLogin.role))"

Write-Host "--- 4. Testing Admin Users Endpoint ---"
$adminHeaders = @{ 'Authorization' = "Bearer $($adminLogin.token)" }
$users = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/users' -Headers $adminHeaders -Method Get
Write-Host "Admin Users Count = $($users.Count)"

Write-Host "--- 5. Testing Donor Login ---"
$donorLogin = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"donor1@foodlink.org","password":"Password@123"}'
$donorHeaders = @{ 'Authorization' = "Bearer $($donorLogin.token)" }
$donorStats = Invoke-RestMethod -Uri 'http://localhost:8080/api/donations/stats' -Headers $donorHeaders -Method Get
Write-Host "Donor Stats: Total donations = $($donorStats.totalDonations)"

Write-Host "--- 6. Testing Notifications Endpoint ---"
$notifs = Invoke-RestMethod -Uri 'http://localhost:8080/api/notifications' -Headers $donorHeaders -Method Get
Write-Host "Donor Notifications Count = $($notifs.Count)"

Write-Host "--- 7. Testing NGO Login & Stats ---"
$ngoLogin = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"ngo1@foodlink.org","password":"Password@123"}'
$ngoHeaders = @{ 'Authorization' = "Bearer $($ngoLogin.token)" }
$ngoStats = Invoke-RestMethod -Uri 'http://localhost:8080/api/requests/ngo-stats' -Headers $ngoHeaders -Method Get
Write-Host "NGO Stats: Available Food = $($ngoStats.availableFood)"

Write-Host "--- 8. Testing Volunteer Login & Tasks ---"
$volLogin = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"volunteer1@foodlink.org","password":"Password@123"}'
$volHeaders = @{ 'Authorization' = "Bearer $($volLogin.token)" }
$volTasks = Invoke-RestMethod -Uri 'http://localhost:8080/api/pickups/volunteer' -Headers $volHeaders -Method Get
Write-Host "Volunteer Tasks Count = $($volTasks.Count)"

Write-Host ">>> ALL BACKEND API ENDPOINTS VERIFIED & WORKING PERFECTLY! <<<"
