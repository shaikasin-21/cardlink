package com.cardlink;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Long> {
    Optional<Card> findByShortId(String shortId);
    Optional<Card> findByManageToken(String manageToken);
    boolean existsByShortId(String shortId);
}
