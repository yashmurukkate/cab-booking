Write-Host "Starting Eureka Server..."
Start-Process java -ArgumentList "-jar", "d:\pp\eureka-server\target\eureka-server-1.0.0.jar" -WorkingDirectory "d:\pp\eureka-server" -WindowStyle Minimized
Start-Sleep -Seconds 5

Write-Host "Starting API Gateway..."
Start-Process java -ArgumentList "-jar", "d:\pp\api-gateway\target\api-gateway-1.0.0.jar" -WorkingDirectory "d:\pp\api-gateway" -WindowStyle Minimized

Write-Host "Starting User Service..."
Start-Process java -ArgumentList "-jar", "d:\pp\user-service\target\user-service-1.0.0.jar" -WorkingDirectory "d:\pp\user-service" -WindowStyle Minimized

Write-Host "Starting Driver Service..."
Start-Process java -ArgumentList "-jar", "d:\pp\driver-service\target\driver-service-1.0.0.jar" -WorkingDirectory "d:\pp\driver-service" -WindowStyle Minimized

Write-Host "Starting Ride Service..."
Start-Process java -ArgumentList "-jar", "d:\pp\ride-service\target\ride-service-1.0.0.jar" -WorkingDirectory "d:\pp\ride-service" -WindowStyle Minimized

Write-Host "Starting Billing Service..."
Start-Process java -ArgumentList "-jar", "d:\pp\billing-service\target\billing-service-1.0.0.jar" -WorkingDirectory "d:\pp\billing-service" -WindowStyle Minimized

Write-Host "Starting Notification Service..."
Start-Process java -ArgumentList "-jar", "d:\pp\notification-service\target\notification-service-1.0.0.jar" -WorkingDirectory "d:\pp\notification-service" -WindowStyle Minimized

Write-Host "Starting Frontend..."
Start-Process cmd -ArgumentList "/c npm run dev" -WorkingDirectory "d:\pp\frontend" -WindowStyle Minimized

Write-Host "All services started. Please wait ~60 seconds for initialization."
