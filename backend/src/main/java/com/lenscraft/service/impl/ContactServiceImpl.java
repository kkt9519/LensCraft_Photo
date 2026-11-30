package com.lenscraft.service.impl;

import com.lenscraft.dto.ContactMessageDto;
import com.lenscraft.dto.ContactRequest;
import com.lenscraft.dto.ContactStatusUpdateRequest;
import com.lenscraft.entity.ContactMessage;
import com.lenscraft.entity.MessageStatus;
import com.lenscraft.exception.ResourceNotFoundException;
import com.lenscraft.repository.ContactMessageRepository;
import com.lenscraft.service.ContactService;
import com.lenscraft.util.DtoMapper;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ContactServiceImpl implements ContactService {

    private final ContactMessageRepository messageRepository;

    public ContactServiceImpl(ContactMessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    @Override
    @Transactional
    public ContactMessageDto submitMessage(ContactRequest request) {
        ContactMessage msg = new ContactMessage();
        msg.setName(request.name().trim());
        msg.setEmail(request.email().trim().toLowerCase(Locale.ENGLISH));
        msg.setSubject(request.subject().trim());
        msg.setMessage(request.message().trim());
        msg.setStatus(MessageStatus.NEW);

        ContactMessage saved = messageRepository.save(msg);
        return DtoMapper.toContactMessageDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContactMessageDto> getAllMessages() {
        return messageRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
            .stream()
            .map(DtoMapper::toContactMessageDto)
            .toList();
    }

    @Override
    @Transactional
    public ContactMessageDto updateMessageStatus(Long id, ContactStatusUpdateRequest request) {
        ContactMessage msg = messageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Message not found."));
        msg.setStatus(request.status());
        return DtoMapper.toContactMessageDto(messageRepository.save(msg));
    }

    @Override
    @Transactional
    public void deleteMessage(Long id) {
        ContactMessage msg = messageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Message not found."));
        messageRepository.delete(msg);
    }
}
