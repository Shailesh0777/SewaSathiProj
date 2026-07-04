package com.sewasathi.project.config;

import com.sewasathi.project.service.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@RequiredArgsConstructor
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService customUserDetailsService;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", cfg);
        return src;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(c -> c.configurationSource(corsConfigurationSource()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth

                        // ── Fully public ──────────────────────────────────────────
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/users/register-technician").permitAll()
                        .requestMatchers("/api/users/verify").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/services/**").permitAll()
                        .requestMatchers("/api/rates/**").permitAll()

                        // ── Authenticated users (customers, providers, admins) ────
                        .requestMatchers(HttpMethod.PUT,  "/api/users/profile").authenticated()
                        .requestMatchers(HttpMethod.GET,  "/api/users/{id}").authenticated()
                        .requestMatchers("/api/applications/submit").authenticated()
                        .requestMatchers("/api/applications/user/**").authenticated()

                        // Bookings — all authenticated users
                        .requestMatchers("/api/bookings/**").authenticated()
                        // Provider APIs
                        .requestMatchers("/api/bookings/technician/me")
                        .hasRole("PROVIDER")

                        // Assignments — all authenticated users
                        .requestMatchers("/api/assignments/**").authenticated()

                        // Reviews — all authenticated users
                        .requestMatchers("/api/reviews/**").authenticated()

                        // Payments — all authenticated users
                        // POST /api/payments/create
                        // POST /api/payments/initiate
                        // GET  /api/payments/{id}
                        // GET  /api/payments
                        // POST /api/payments/{id}/refund
                        .requestMatchers("/api/payments/**").authenticated()

                        // eSewa verify — authenticated
                        .requestMatchers("/api/esewa/**").authenticated()

                        // Khalti verify — authenticated
                        .requestMatchers("/api/khalti/**").authenticated()

                        // Technicians — customers can READ, only admin can WRITE
                        .requestMatchers(HttpMethod.GET, "/api/technicians").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/technicians/**").authenticated()
                        .requestMatchers(HttpMethod.POST,   "/api/technicians/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/api/technicians/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/technicians/**").hasRole("ADMIN")

                        // ── Admin only ────────────────────────────────────────────
                        .requestMatchers(HttpMethod.POST,   "/api/services/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/api/services/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/services/**").hasRole("ADMIN")
                        .requestMatchers("/api/applications/all").hasRole("ADMIN")
                        .requestMatchers("/api/applications/status/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/api/applications/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/applications/**").hasRole("ADMIN")
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/users/approve-technician/**").hasRole("ADMIN")
                        .requestMatchers("/api/users/admin/all").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("ADMIN")

                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider p = new DaoAuthenticationProvider(customUserDetailsService);
        p.setPasswordEncoder(passwordEncoder());
        return p;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration cfg) throws Exception {
        return cfg.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}