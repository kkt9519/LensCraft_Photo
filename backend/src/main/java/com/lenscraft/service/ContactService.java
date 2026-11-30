package com.lenscraft.service;

import com.lenscraft.dto.ContactMessageDto;
import com.lenscraft.dto.ContactRequest;
import com.lenscraft.dto.ContactStatusUpdateRequest;

import java.util.List;

public interface ContactService {
    ContactMessageDto submitMessage(ContactRequest request);
    List<ContactMessageDto> getAllMessages();
    ContactMessageDto updateMessageStatus(Long id, ContactStatusUpdateRequest request);
    void deleteMessage(Long id);
}
