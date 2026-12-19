package com.bilal.eventhub.eventhub.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bilal.eventhub.eventhub.Models.UserModel;

/**
 * UserRepository
 */
public interface UserRepository extends JpaRepository<UserModel, Long> {

    UserModel findByUserName(String username);

    boolean existsByUserNameIgnoreCase(String userName);

    boolean existsByUserEmailIgnoreCase(String userEmail);

    boolean existsByUserNameIgnoreCaseAndUserIdNot(String userName, Long userId);

    boolean existsByUserEmailIgnoreCaseAndUserIdNot(String userEmail, Long userId);
}
