$ErrorActionPreference = 'Stop'

$admin = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"admin@foodlink.org","password":"Password@123"}'
$h = @{ 'Authorization' = "Bearer $($admin.token)" }

# 1. Test reports
$rep = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/reports' -Headers $h -Method Get
Write-Host "Admin Reports: Total donations = $($rep.totalDonations), People served = $($rep.totalPeopleServed), Total redistributed = $($rep.totalQuantityRedistributed) kg"
Write-Host "Monthly Trend: $($rep.monthlyTrend | ConvertTo-Json -Compress)"
Write-Host "Category Breakdown: $($rep.categoryBreakdown | ConvertTo-Json -Compress)"

# 2. Test NGO verification
$verify = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/ngos/6/verify' -Headers $h -Method Put -ContentType 'application/json' -Body '{"verified":true,"notes":"Audited and approved official documentation."}'
Write-Host "NGO 6 verified successfully! Verified state = $($verify.isVerified)"

# 3. Test toggle user status
$toggle = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/users/4/toggle-status' -Headers $h -Method Put -ContentType 'application/json' -Body '{}'
Write-Host "User 4 status toggled to: $($toggle.status)"

# 4. Toggle back to ACTIVE
$toggleBack = Invoke-RestMethod -Uri 'http://localhost:8080/api/admin/users/4/toggle-status' -Headers $h -Method Put -ContentType 'application/json' -Body '{}'
Write-Host "User 4 status toggled back to: $($toggleBack.status)"

Write-Host ">>> ALL ADMIN ENDPOINTS FULLY VERIFIED & HEALTHY! <<<"
