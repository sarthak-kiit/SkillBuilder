package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.MenteeProfileDTO;
import com.sarthak.skillbuilder.service.MenteeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/mentees")
@RequiredArgsConstructor
@Tag(name = "Mentees", description = "Mentee profile endpoints — US02")
public class MenteeController {

    private final MenteeService menteeService;

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get mentee profile by user ID")
    public ResponseEntity<MenteeProfileDTO> getMenteeProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(menteeService.getMenteeByUserId(userId));
    }

    @PutMapping("/profile/{userId}")
    @Operation(summary = "Create or update mentee profile — US02")
    public ResponseEntity<MenteeProfileDTO> createOrUpdateProfile(
            @PathVariable Long userId,
            @RequestBody MenteeProfileDTO dto) {
        return ResponseEntity.ok(menteeService.createOrUpdateProfile(userId, dto));
    }
}