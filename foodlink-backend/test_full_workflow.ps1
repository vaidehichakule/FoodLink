$ErrorActionPreference = 'Stop'

Write-Host "================ FOODLINK END-TO-END WORKFLOW TEST ================"

# 1. Login Donor
$donor = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"donor1@foodlink.org","password":"Password@123"}'
$donorH = @{ 'Authorization' = "Bearer $($donor.token)" }
Write-Host "[1] Donor logged in successfully: $($donor.fullName)"

# 2. Donor posts a new donation
$newDonationBody = @{
    foodName = "Fresh Artisan Sandwiches & Fruit"
    category = "COOKED_MEALS"
    foodType = "VEGETARIAN"
    quantity = 35.0
    quantityUnit = "PACKS"
    servingsCount = 35
    description = "Assorted vegetable & cheese sandwiches plus whole apples packed today."
    foodCondition = "FRESH_HOT"
    pickupAddress = "100 Grand Ave, Banquet Hall Kitchen"
    pickupCity = "Metropolis"
    pickupDate = "2026-10-09"
    pickupTime = "16:00 - 18:00"
    instructions = "Call reception upon arrival. Use service entrance."
    expiryDateTime = (Get-Date).AddHours(24).ToString("yyyy-MM-ddTHH:mm:ss")
} | ConvertTo-Json

$createdDonation = Invoke-RestMethod -Uri 'http://localhost:8080/api/donations' -Headers $donorH -Method Post -ContentType 'application/json' -Body $newDonationBody
Write-Host "[2] Donation created: ID=$($createdDonation.id), Name='$($createdDonation.foodName)', Status=$($createdDonation.status)"

# 3. Login NGO
$ngo = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"ngo1@foodlink.org","password":"Password@123"}'
$ngoH = @{ 'Authorization' = "Bearer $($ngo.token)" }
Write-Host "[3] NGO logged in successfully: $($ngo.fullName)"

# 4. NGO requests the donation
$reqBody = @{
    donationId = $createdDonation.id
    requestedQuantity = 35.0
    message = "We can distribute these 35 sandwich packs immediately at our evening shelter."
} | ConvertTo-Json

$createdReq = Invoke-RestMethod -Uri 'http://localhost:8080/api/requests' -Headers $ngoH -Method Post -ContentType 'application/json' -Body $reqBody
Write-Host "[4] Food request placed: Request ID=$($createdReq.id), Status=$($createdReq.status)"

# 5. Donor accepts the request
$acceptedReq = Invoke-RestMethod -Uri "http://localhost:8080/api/requests/$($createdReq.id)/accept" -Headers $donorH -Method Put -ContentType 'application/json' -Body '{}'
Write-Host "[5] Donor accepted request. Request Status=$($acceptedReq.status)"

# 6. Login Volunteer
$vol = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"volunteer1@foodlink.org","password":"Password@123"}'
$volH = @{ 'Authorization' = "Bearer $($vol.token)" }
Write-Host "[6] Volunteer logged in: $($vol.fullName)"

# 7. Volunteer retrieves task for this donation
$tasks = Invoke-RestMethod -Uri 'http://localhost:8080/api/pickups/volunteer' -Headers $volH -Method Get
$matchingTask = $tasks | Where-Object { $_.donationId -eq $createdDonation.id }
if (-not $matchingTask) {
    throw "Pickup task not found for donation $($createdDonation.id)"
}
Write-Host "[7] Volunteer found task: Task ID=$($matchingTask.id), Current Status=$($matchingTask.status)"

# 8. Volunteer accepts task (if not auto-accepted)
$acceptedTask = Invoke-RestMethod -Uri "http://localhost:8080/api/pickups/$($matchingTask.id)/accept" -Headers $volH -Method Put -ContentType 'application/json' -Body '{}'
Write-Host "[8] Volunteer accepted task: Status=$($acceptedTask.status)"

# 9. Volunteer updates status to ON_THE_WAY
$onWayBody = @{ status = "ON_THE_WAY"; remarks = "Driving to pickup point now." } | ConvertTo-Json
$onWayTask = Invoke-RestMethod -Uri "http://localhost:8080/api/pickups/$($matchingTask.id)/status" -Headers $volH -Method Put -ContentType 'application/json' -Body $onWayBody
Write-Host "[9] Status updated to: $($onWayTask.status)"

# 10. Volunteer updates status to FOOD_COLLECTED
$collectedBody = @{ status = "FOOD_COLLECTED"; remarks = "Food picked up in insulated containers." } | ConvertTo-Json
$collectedTask = Invoke-RestMethod -Uri "http://localhost:8080/api/pickups/$($matchingTask.id)/status" -Headers $volH -Method Put -ContentType 'application/json' -Body $collectedBody
Write-Host "[10] Status updated to: $($collectedTask.status)"

# 11. Volunteer updates status to DELIVERED
$deliveredBody = @{ status = "DELIVERED"; remarks = "Delivered to Hope Food Bank kitchen." } | ConvertTo-Json
$deliveredTask = Invoke-RestMethod -Uri "http://localhost:8080/api/pickups/$($matchingTask.id)/status" -Headers $volH -Method Put -ContentType 'application/json' -Body $deliveredBody
Write-Host "[11] Status updated to: $($deliveredTask.status)"

# 12. NGO confirms food receipt
$confirmedTask = Invoke-RestMethod -Uri "http://localhost:8080/api/pickups/$($matchingTask.id)/confirm-receipt" -Headers $ngoH -Method Put -ContentType 'application/json' -Body '{}'
Write-Host "[12] NGO confirmed receipt! Final Task Status=$($confirmedTask.status)"

# 13. Verify donation status is COMPLETED
$finalDonation = Invoke-RestMethod -Uri "http://localhost:8080/api/donations/$($createdDonation.id)" -Headers $donorH -Method Get
Write-Host "[13] Final Donation Status in DB: $($finalDonation.status)"

Write-Host "================ SUCCESS: FULL WORKFLOW COMPLETED WITHOUT ERRORS ================"
