package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.MentorProfileDTO;
import com.sarthak.skillbuilder.service.FavoriteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/favorites")
@RequiredArgsConstructor
@Tag(name = "Favorites", description = "Save and manage favourite mentors")
public class FavoriteController {

    private final FavoriteService favoriteService;

    @PostMapping
    @Operation(summary = "Add mentor to favourites")
    public ResponseEntity<Map<String, String>> addFavorite(
            @RequestParam Long menteeId,
            @RequestParam Long mentorId) {
        favoriteService.addFavorite(menteeId, mentorId);
        return ResponseEntity.ok(Map.of("message", "Mentor added to favourites"));
    }

    @DeleteMapping
    @Operation(summary = "Remove mentor from favourites")
    public ResponseEntity<Map<String, String>> removeFavorite(
            @RequestParam Long menteeId,
            @RequestParam Long mentorId) {
        favoriteService.removeFavorite(menteeId, mentorId);
        return ResponseEntity.ok(Map.of("message", "Mentor removed from favourites"));
    }

    @GetMapping("/mentee/{menteeId}")
    @Operation(summary = "Get all favourite mentors of a mentee")
    public ResponseEntity<List<MentorProfileDTO>> getFavorites(@PathVariable Long menteeId) {
        return ResponseEntity.ok(favoriteService.getFavoritesForMentee(menteeId));
    }
}
