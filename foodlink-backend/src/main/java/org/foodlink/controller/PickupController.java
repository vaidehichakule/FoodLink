package org.foodlink.controller;

import jakarta.validation.Valid;
import org.foodlink.dto.PickupTaskDto;
import org.foodlink.dto.UpdatePickupStatusDto;
import org.foodlink.entity.Role;
import org.foodlink.security.UserPrincipal;
import org.foodlink.service.PickupService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pickups")
public class PickupController {

    private final PickupService pickupService;

    public PickupController(PickupService pickupService) {
        this.pickupService = pickupService;
    }

    @GetMapping
    public ResponseEntity<List<PickupTaskDto>> getAllPickups() {
        return ResponseEntity.ok(pickupService.getAllTasks());
    }

    @GetMapping("/volunteer")
    public ResponseEntity<List<PickupTaskDto>> getVolunteerTasks(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(pickupService.getTasksForVolunteer(currentUser.getId()));
    }

    @GetMapping("/ngo")
    public ResponseEntity<List<PickupTaskDto>> getNgoTasks(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(pickupService.getTasksForNgo(currentUser.getId()));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getVolunteerStats(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(pickupService.getVolunteerDashboardStats(currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PickupTaskDto> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(pickupService.getTaskById(id));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<PickupTaskDto> acceptTask(@PathVariable Long id,
                                                    @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(pickupService.acceptTask(id, currentUser.getId()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<PickupTaskDto> updateStatus(@PathVariable Long id,
                                                      @Valid @RequestBody UpdatePickupStatusDto req,
                                                      @AuthenticationPrincipal UserPrincipal currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ROLE_ADMIN;
        return ResponseEntity.ok(pickupService.updateTaskStatus(id, req, currentUser.getId(), isAdmin));
    }

    @PutMapping("/{id}/confirm-receipt")
    public ResponseEntity<PickupTaskDto> confirmReceipt(@PathVariable Long id,
                                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(pickupService.confirmReceiptByNgo(id, currentUser.getId()));
    }
}
