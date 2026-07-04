package com.sewasathi.project.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtUtil {

    @Value("${jwt.secret:WW91clN1cGVyU2VjcmV0S2V5Rm9ySndhVG9rZW5HZW5lcmF0aW9uV2hpY2hTaG91bGRCZUxvbmc=}")
    private String secret;

    private SecretKey key() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    public String generateToken(String username) {
        return generateTokenWithRole(username, null);
    }

    public String generateTokenWithRole(String username, String role) {
        Instant now = Instant.now();
        Map<String, Object> claims = new HashMap<>();
        if (role != null) claims.put("role", role);

        return Jwts.builder()
                .claims(claims)
                .subject(username)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(86400))) // 24 hours
                .signWith(key())
                .compact();
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public String extractRole(String token) {
        return extractClaim(token, c -> (String) c.get("role"));
    }

    public <T> T extractClaim(String token, Function<Claims, T> resolver) {
        return resolver.apply(Jwts.parser().verifyWith(key()).build()
                .parseSignedClaims(token).getPayload());
    }

    public boolean isTokenExpired(String token) {
        return extractClaim(token, Claims::getExpiration).before(new Date());
    }

    public boolean validateToken(String token, UserDetails ud) {
        try {
            return extractUsername(token).equals(ud.getUsername()) && !isTokenExpired(token);
        } catch (JwtException e) { return false; }
    }
}