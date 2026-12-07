$ErrorActionPreference = 'Stop'

Write-Host "================ AI RECOMMENDATIONS TEST ================"

$loginBody = '{"email":"ngo1@foodlink.org","password":"Password@123"}'
$ngo = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body $loginBody
$ngoH = @{ 'Authorization' = "Bearer $($ngo.token)" }
Write-Host "Logged in as NGO: $($ngo.fullName)"

# 1. Fetch saved requirement
$savedReq = Invoke-RestMethod -Uri 'http://localhost:8080/api/recommendations/requirement' -Headers $ngoH -Method Get
Write-Host "Active NGO Requirements Profile: Target Servings=$($savedReq.targetServings), Urgency=$($savedReq.urgencyLevel), Categories=$($savedReq.preferredCategories -join ', '), City=$($savedReq.servingCity)"

# 2. Fetch AI recommendations
$recs = Invoke-RestMethod -Uri 'http://localhost:8080/api/recommendations' -Headers $ngoH -Method Get
Write-Host "`nTotal AI Recommendations Computed: $($recs.Count)"

foreach ($r in $recs) {
    Write-Host "------------------------------------------------------------"
    Write-Host "FOOD: $($r.donation.foodName) (Category: $($r.donation.category))"
    Write-Host "MATCH: $($r.compatibilityScore)% [$($r.matchTier)]"
    Write-Host "AI REASON: $($r.recommendationReason)"
    Write-Host "SCORES: Category & Diet=$($r.scoreBreakdown.categoryMatch)%, Quantity=$($r.scoreBreakdown.quantityFit)%, Urgency & Expiry=$($r.scoreBreakdown.urgencyRisk)%, Location=$($r.scoreBreakdown.locationProximity)%"
    Write-Host "KEY STRENGTHS: $($r.keyStrengths -join '; ')"
    Write-Host "IMPACT: Feeds $($r.estimatedImpact.mealsProvided) people, Saves $($r.estimatedImpact.foodWastePreventedKg) kg surplus food (~$($r.estimatedImpact.co2eSavedKg) kg CO2e), Expiry in $($r.estimatedImpact.hoursToExpiry)h"
    Write-Host "SUGGESTED REQUEST QTY: $($r.recommendedQuantity) $($r.donation.quantityUnit)"
}

Write-Host "`n================ SUCCESS: AI RECOMMENDATIONS ENGINE TEST COMPLETE ================"
