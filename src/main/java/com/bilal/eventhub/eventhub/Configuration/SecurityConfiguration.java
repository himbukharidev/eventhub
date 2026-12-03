package com.bilal.eventhub.eventhub.Configuration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cglib.proxy.NoOp;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configurers.userdetails.DaoAuthenticationConfigurer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.NoOpPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfiguration {
    @Autowired
    private UserDetailsService userDetailsService;

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(new BCryptPasswordEncoder(12));
        return provider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.csrf(customizer -> customizer.disable())
                .authorizeHttpRequests(request -> request.anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        return http.build();
    }

    // PropertyManager.java - tiny real-estate listing manager (Java 17+)
import java.util.*;
import java.util.stream.Collectors;

public class PropertyManager {
    record Property(int id, String city, String type, double price, int bedrooms) {}

    private final List<Property> listings = new ArrayList<>();

    void add(Property p) {
        listings.add(p);
    }

    List<Property> search(String city, double maxPrice) {
        return listings.stream()
                .filter(p -> p.city().equalsIgnoreCase(city) && p.price() <= maxPrice)
                .sorted(Comparator.comparingDouble(Property::price))
                .collect(Collectors.toList());
    }

    Map<String, Double> avgPriceByCity() {
        return listings.stream().collect(
                Collectors.groupingBy(Property::city, Collectors.averagingDouble(Property::price)));
    }

    public static void main(String[] args) {
        PropertyManager pm = new PropertyManager();
        pm.add(new Property(1, "Sahiwal", "House", 8_500_000, 3));
        pm.add(new Property(2, "Sahiwal", "Plot", 3_200_000, 0));
        pm.add(new Property(3, "Lahore", "Apartment", 12_000_000, 2));

        System.out.println("Sahiwal under 9M:");
        pm.search("Sahiwal", 9_000_000).forEach(System.out::println);

        System.out.println("\nAverage price by city:");
        pm.avgPriceByCity().forEach((c, avg) -> System.out.printf("%-10s %,.0f%n", c, avg));
    }
}
}
