package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.*;
import com.sarthak.skillbuilder.service.SessionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/sessions")
@RequiredArgsConstructor
@Tag(name = "Sessions", description = "Session booking and management")
public class SessionController {

    private final SessionService sessionService;

    // US10 — frontend calls POST /sessions/book/{menteeId}
    @PostMapping("/book/{menteeId}")
    @Operation(summary = "Book a mentoring session — US10")
    public ResponseEntity<SessionDTO> bookSession(
            @PathVariable Long menteeId,
            @RequestBody SessionRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(sessionService.bookSession(menteeId, request));
    }

    // US11 — frontend calls PUT /sessions/{sessionId}/confirm
    @PutMapping("/{sessionId}/confirm")
    @Operation(summary = "Confirm a session — US11")
    public ResponseEntity<SessionDTO> confirmSession(
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionService.confirmSession(sessionId));
    }

    // US11 — frontend calls PUT /sessions/{sessionId}/reject
    @PutMapping("/{sessionId}/reject")
    @Operation(summary = "Reject a session — US11")
    public ResponseEntity<SessionDTO> rejectSession(
            @PathVariable Long sessionId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "") : "";
        return ResponseEntity.ok(sessionService.rejectSession(sessionId, reason));
    }

    // US12 — frontend calls PUT /sessions/{sessionId}/reschedule
    @PutMapping("/{sessionId}/reschedule")
    @Operation(summary = "Reschedule a session — US12")
    public ResponseEntity<SessionDTO> rescheduleSession(
            @PathVariable Long sessionId,
            @RequestBody SessionRequestDTO request) {
        return ResponseEntity.ok(sessionService.rescheduleSession(sessionId, request));
    }

    // US13 — frontend calls PUT /sessions/{sessionId}/cancel
    @PutMapping("/{sessionId}/cancel")
    @Operation(summary = "Cancel a session — US13")
    public ResponseEntity<SessionDTO> cancelSession(
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionService.cancelSession(sessionId));
    }

    // US15 — Mark session as completed (MENTOR only, after session ends)
    // Triggers review prompt on mentee side
    @PutMapping("/{sessionId}/complete")
    @Operation(summary = "Mark session as completed — US15")
    public ResponseEntity<SessionDTO> completeSession(
            @PathVariable Long sessionId,
            @RequestParam Long mentorId) {
        return ResponseEntity.ok(sessionService.completeSession(sessionId, mentorId));
    }

    // Get all sessions for a user
    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all sessions for a user")
    public ResponseEntity<List<SessionDTO>> getSessionsForUser(
            @PathVariable Long userId) {
        return ResponseEntity.ok(sessionService.getSessionsForUser(userId));
    }

    // Get session by ID
    @GetMapping("/{sessionId}")
    @Operation(summary = "Get session by ID")
    public ResponseEntity<SessionDTO> getSession(
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionService.getSessionById(sessionId));
    }
}