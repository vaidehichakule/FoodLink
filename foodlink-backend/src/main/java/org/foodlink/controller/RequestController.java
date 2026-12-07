package org.foodlink.controller;

import jakarta.validation.Valid;
import org.foodlink.dto.CreateRequestDto;
import org.foodlink.dto.RequestDto;
import org.foodlink.entity.RequestStatus;
import org.foodlink.entity.Role;
import org.foodlink.security.UserPrincipal;
import org.foodlink.service.RequestService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    public ResponseEntity<RequestDto> createRequest(@Valid @RequestBody CreateRequestDto req,
                                                    @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(requestService.createRequest(req, currentUser.getId()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<RequestDto>> getNgoRequests(
            @RequestParam(required = false) RequestStatus status,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(requestService.getNgoRequests(currentUser.getId(), status));
    }

    @GetMapping("/donor")
    public ResponseEntity<List<RequestDto>> getDonorRequests(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(requestService.getDonorRequests(currentUser.getId()));
    }

    @GetMapping("/ngo-stats")
    public ResponseEntity<Map<String, Object>> getNgoStats(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(requestService.getNgoDashboardStats(currentUser.getId()));
    }

    @GetMapping
    public ResponseEntity<List<RequestDto>> getAllRequests() {
        return ResponseEntity.ok(requestService.getAllRequests());
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<RequestDto> acceptRequest(@PathVariable Long id,
                                                    @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        return ResponseEntity.ok(requestService.acceptRequest(id, currentUser.getId(), isAdmin));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<RequestDto> rejectRequest(@PathVariable Long id,
                                                    @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        return ResponseEntity.ok(requestService.rejectRequest(id, currentUser.getId(), isAdmin));
    }
}
