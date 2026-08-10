package com.ex.mschat.dto;

import com.ex.mschat.entity.FriendShipStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class FriendSystemDto {
    private String id;
    private String followerId;
    private String followerType;
    private String followedId;
    private String followedType;
    private FriendShipStatus status;
    private Instant createdAt;
}