package com.sewasathi.project.service;

import com.sewasathi.project.model.User;
import com.sewasathi.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        // Spring Security expects authorities prefixed with ROLE_
        String role = user.getRole().name();
        if (!role.startsWith("ROLE_")) role = "ROLE_" + role;

        // Only ACTIVE users can authenticate
        if (!"ACTIVE".equalsIgnoreCase(user.getStatus().name()))
            throw new UsernameNotFoundException("User account is not active: " + username);

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                List.of(new SimpleGrantedAuthority(role))
        );
    }
}