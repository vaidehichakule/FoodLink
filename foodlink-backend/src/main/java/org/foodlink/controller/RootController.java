package org.foodlink.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.net.URI;

@Controller
public class RootController {

    @GetMapping("/")
    public ResponseEntity<?> root() {
        // Automatically redirect browser visits on port 8080 to the Angular UI on port 4200
        return ResponseEntity.status(302)
                .location(URI.create("http://localhost:4200"))
                .build();
    }

    @GetMapping("/api/health")
    @ResponseBody
    public String health() {
        return "{\"status\":\"UP\",\"message\":\"FoodLink Backend Server is fully operational!\"}";
    }
}
