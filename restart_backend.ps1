$services = "eureka-server", "api-gateway", "user-service", "driver-service", "ride-service", "billing-service"

foreach ($service in $services) {
    Write-Host "Starting $service..."
    $jarPath = "d:\pp\$service\target\$service-1.0.0.jar"
    $logPath = "d:\pp\$service\$service.log"
    Start-Process cmd -ArgumentList "/c java -jar $jarPath > $logPath 2>&1" -WorkingDirectory "d:\pp\$service" -WindowStyle Minimized
    Start-Sleep -Seconds 5
}

Write-Host "All backend services started."
