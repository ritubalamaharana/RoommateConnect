package com.roommateconnect.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "message_extras")
@Getter
@Setter
@NoArgsConstructor
public class MessageExtra {

    @Id
    @Column(name = "message_id")
    private Long messageId;

    @Column(name = "reply_to_id")
    private Long replyToId;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "image_public_id", length = 200)
    private String imagePublicId;

    @Column(nullable = false)
    private boolean deleted;
}
