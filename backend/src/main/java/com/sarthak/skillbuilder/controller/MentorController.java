package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.MentorProfileDTO;
import com.sarthak.skillbuilder.service.MentorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mentors")
@RequiredArgsConstructor
@Tag(name = "Mentors", description = "Mentor profile and search endpoints")
public class MentorController {

    private final MentorService mentorService;

    @GetMapping
    @Operation(summary = "Get all mentor profiles")
    public ResponseEntity<List<MentorProfileDTO>> getAllMentors() {
        return ResponseEntity.ok(mentorService.getAllMentors());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get mentor profile by profile ID")
    public ResponseEntity<MentorProfileDTO> getMentorById(@PathVariable Long id) {
        return ResponseEntity.ok(mentorService.getMentorById(id));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get mentor profile by user ID")
    public ResponseEntity<MentorProfileDTO> getMentorByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(mentorService.getMentorByUserId(userId));
    }

    @GetMapping("/search/skill")
    @Operation(summary = "Search mentors by skill")
    public ResponseEntity<List<MentorProfileDTO>> searchBySkill(@RequestParam String skill) {
        return ResponseEntity.ok(mentorService.searchBySkill(skill));
    }

    @GetMapping("/search/industry")
    @Operation(summary = "Search mentors by industry")
    public ResponseEntity<List<MentorProfileDTO>> searchByIndustry(@RequestParam String industry) {
        return ResponseEntity.ok(mentorService.searchByIndustry(industry));
    }

    @GetMapping("/top-rated")
    @Operation(summary = "Get top-rated mentors")
    public ResponseEntity<List<MentorProfileDTO>> getTopRated() {
        return ResponseEntity.ok(mentorService.getTopRated());
    }

    // US09 SRS: "at least 5 recommendations based on industry and skill matches"
    @GetMapping("/recommended/{menteeUserId}")
    @Operation(summary = "Get recommended mentors for a mentee — US09")
    public ResponseEntity<List<MentorProfileDTO>> getRecommended(
            @PathVariable Long menteeUserId) {
        return ResponseEntity.ok(mentorService.getRecommendedForMentee(menteeUserId));
    }

    @PutMapping("/profile/{userId}")
    @PreAuthorize("hasRole('MENTOR')")
    @Operation(summary = "Create or update mentor profile")
    public ResponseEntity<MentorProfileDTO> updateProfile(
            @PathVariable Long userId,
            @RequestBody MentorProfileDTO dto) {
        return ResponseEntity.ok(mentorService.createOrUpdateProfile(userId, dto));
    }
}