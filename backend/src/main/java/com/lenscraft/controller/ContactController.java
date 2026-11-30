package com.lenscraft.controller;

import com.lenscraft.dto.ApiResponse;
import com.lenscraft.dto.ContactMessageDto;
import com.lenscraft.dto.ContactRequest;
import com.lenscraft.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactMessageDto>> submitContact(@Valid @RequestBody ContactRequest request) {
        ContactMessageDto saved = contactService.submitMessage(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Thank you for reaching out. Your message has been received.", saved));
    }
}
