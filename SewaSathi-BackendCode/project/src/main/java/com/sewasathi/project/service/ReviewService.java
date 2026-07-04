package com.sewasathi.project.service;

import com.sewasathi.project.dto.ReviewRequest;
import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.*;
import com.sewasathi.project.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    // Add Review
    public ApiResponse addReview(ReviewRequest request, String username) {

        // 1. Fetch user by username
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found. Make sure the JWT username exists in DB."));

        // 2. Fetch booking
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // 3. Check if the booking belongs to this user
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Booking does not belong to the logged-in user");
        }

        // 4. Create review
        Review review = Review.builder()
                .rating(request.getRating())
                .comment(request.getComment())
                .user(user)
                .service(booking.getService())
                .booking(booking)
                .build();

        Review savedReview = reviewRepository.save(review);

        return new ApiResponse(true, "Review added successfully", savedReview);
    }

    // Get reviews by service
    public List<Review> getReviewsByService(Long serviceId) {
        return reviewRepository.findByServiceId(serviceId);
    }

    // Get reviews by user
    public List<Review> getReviewsByUser(Long userId) {
        return reviewRepository.findByUserId(userId);
    }
}