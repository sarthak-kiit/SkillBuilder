package com.sarthak.skillbuilder.controller;

import com.sarthak.skillbuilder.dto.ReportDTO;
import com.sarthak.skillbuilder.dto.ReportRequestDTO;
import com.sarthak.skillbuilder.service.ReportService;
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
@RequestMapping("/reports")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "Report inappropriate behaviour — US18")
public class ReportController {

    private final ReportService reportService;

    // US18 — Any logged-in user submits a report
    @PostMapping("/submit/{reporterId}")
    @Operation(summary = "Submit a report against a user — US18")
    public ResponseEntity<ReportDTO> submitReport(
            @PathVariable Long reporterId,
            @Valid @RequestBody ReportRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.submitReport(reporterId, request));
    }

    // US18 — User tracks their own submitted reports
    @GetMapping("/my/{reporterId}")
    @Operation(summary = "Get all reports submitted by a user — US18")
    public ResponseEntity<List<ReportDTO>> getMyReports(@PathVariable Long reporterId) {
        return ResponseEntity.ok(reportService.getMyReports(reporterId));
    }

    // Admin — View all reports
    @GetMapping("/admin/all")
    @Operation(summary = "Admin: get all reports")
    public ResponseEntity<List<ReportDTO>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    // Admin — View reports by status
    @GetMapping("/admin/status/{status}")
    @Operation(summary = "Admin: get reports by status (PENDING/UNDER_REVIEW/RESOLVED/DISMISSED)")
    public ResponseEntity<List<ReportDTO>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(reportService.getReportsByStatus(status));
    }

    // Admin — Resolve or dismiss a report
    @PutMapping("/admin/{reportId}/resolve")
    @Operation(summary = "Admin: resolve or dismiss a report — US18")
    public ResponseEntity<ReportDTO> resolveReport(
            @PathVariable Long reportId,
            @RequestParam Long adminId,
            @RequestBody Map<String, String> body) {
        String newStatus = body.getOrDefault("status", "RESOLVED");
        String adminNote = body.getOrDefault("adminNote", "");
        return ResponseEntity.ok(reportService.resolveReport(reportId, adminId, newStatus, adminNote));
    }
}