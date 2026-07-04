package com.sewasathi.project.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import jakarta.servlet.http.HttpServletRequest;

@Controller
public class FrontendController {

    // Forward non-API, non-static routes to index.html for SPA routing
    @GetMapping({"/{path:[^\\.]*}", "/**/{path:[^\\.]*}"})
    public String redirect(HttpServletRequest request) {
        String uri = request.getRequestURI();
        
        // Don't forward API calls or static resources - let them be handled normally
        if (uri.startsWith("/api") || uri.startsWith("/static") || uri.startsWith("/assets")) {
            return null;
        }
        
        return "forward:/index.html";
    }
    
    // Explicitly exclude API routes - this is handled by API controllers
    // Routes like /api/*, /static/*, /assets/* are served normally
}