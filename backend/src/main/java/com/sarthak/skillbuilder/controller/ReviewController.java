package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.*;
import com.sarthak.skillbuilder.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Session reviews and ratings")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @Operation(summary = "Submit a review for a completed session")
    public ResponseEntity<ReviewDTO> submitReview(
            @RequestParam Long menteeId,
            @Valid @RequestBody ReviewRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.submitReview(menteeId, request));
    }

    @PutMapping("/{reviewId}/respond")
    @Operation(summary = "Mentor responds to a review")
    public ResponseEntity<ReviewDTO> respondToReview(
            @PathVariable Long reviewId,
            @RequestParam Long mentorId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(reviewService.addMentorResponse(mentorId, reviewId, body.get("response")));
    }

    @GetMapping("/mentor/{mentorId}")
    @Operation(summary = "Get all reviews for a mentor")
    public ResponseEntity<List<ReviewDTO>> getReviewsForMentor(@PathVariable Long mentorId) {
        return ResponseEntity.ok(reviewService.getReviewsForMentor(mentorId));
    }
}
