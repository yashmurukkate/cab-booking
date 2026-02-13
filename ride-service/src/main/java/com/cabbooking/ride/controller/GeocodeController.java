package com.cabbooking.ride.controller;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rides/geocode")
@RequiredArgsConstructor
public class GeocodeController {

    private static final Logger log = LoggerFactory.getLogger(GeocodeController.class);
    private final RestTemplate restTemplate = createRestTemplate();

    private RestTemplate createRestTemplate() {
        try {
            javax.net.ssl.TrustManager[] trustAllCerts = new javax.net.ssl.TrustManager[]{
                new javax.net.ssl.X509TrustManager() {
                    public java.security.cert.X509Certificate[] getAcceptedIssuers() { return null; }
                    public void checkClientTrusted(java.security.cert.X509Certificate[] certs, String authType) {}
                    public void checkServerTrusted(java.security.cert.X509Certificate[] certs, String authType) {}
                }
            };
            javax.net.ssl.SSLContext sc = javax.net.ssl.SSLContext.getInstance("SSL");
            sc.init(null, trustAllCerts, new java.security.SecureRandom());
            javax.net.ssl.HttpsURLConnection.setDefaultSSLSocketFactory(sc.getSocketFactory());
            return new RestTemplate();
        } catch (Exception e) {
            return new RestTemplate();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> search(@RequestParam String query) {
        log.info("Geocoding search for: {}", query);
        try {
            String url = "https://nominatim.openstreetmap.org/search?format=json&q=" + query + "&limit=5&addressdetails=1";
            // Set User-Agent as required by Nominatim usage policy
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("User-Agent", "CabBookingApp/1.0");
            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(headers);

            ResponseEntity<List> response = restTemplate.exchange(url, org.springframework.http.HttpMethod.GET, entity, List.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            log.error("Geocoding failed", e);
            return ResponseEntity.status(500).body(java.util.Collections.singletonList(java.util.Collections.singletonMap("error", e.getMessage())));
        }
    }

    @GetMapping("/reverse")
    public ResponseEntity<Map<String, Object>> reverse(@RequestParam Double lat, @RequestParam Double lon) {
        log.info("Reverse geocoding for: {}, {}", lat, lon);
        try {
            String url = "https://nominatim.openstreetmap.org/reverse?format=json&lat=" + lat + "&lon=" + lon;
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("User-Agent", "CabBookingApp/1.0");
            org.springframework.http.HttpEntity<String> entity = new org.springframework.http.HttpEntity<>(headers);

            ResponseEntity<Map> response = restTemplate.exchange(url, org.springframework.http.HttpMethod.GET, entity, Map.class);
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            log.error("Reverse geocoding failed", e);
            return ResponseEntity.status(500).build();
        }
    }
}
