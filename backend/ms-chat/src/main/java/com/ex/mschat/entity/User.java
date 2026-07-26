package com.ex.mschat.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "app_user")
public class User {
    @Id
    @Column(name = "nickName")
    private String nickName;
    @Column(name = "fullName")
    private String fullName;
    @Column(name = "status")
    private Status status;
}
