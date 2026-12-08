package com.kemai.parent.dto;

public record ChangePasswordRequest(String currentPassword, String newPassword) {
}