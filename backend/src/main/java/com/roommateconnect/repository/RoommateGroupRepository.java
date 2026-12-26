package com.roommateconnect.repository;

import com.roommateconnect.entity.RoommateGroup;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Optional;

public interface RoommateGroupRepository extends JpaRepository<RoommateGroup, Long> {

    // Plain "for update" works on both MySQL and TiDB.
    @Query(value = "select * from roommate_groups where id = :id for update", nativeQuery = true)
    Optional<RoommateGroup> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            select g from RoommateGroup g
            where g.groupStatus = com.roommateconnect.entity.GroupStatus.OPEN
              and g.creator.accountStatus = com.roommateconnect.entity.AccountStatus.ACTIVE
              and (:city is null or g.city = :city)
              and (:locality is null or g.locality = :locality)
              and (:minBudget is null or g.budgetMax is null or g.budgetMax >= :minBudget)
              and (:maxBudget is null or g.budgetMin is null or g.budgetMin <= :maxBudget)
              and (select count(m) from GroupMember m
                   where m.group = g
                     and m.membershipStatus = com.roommateconnect.entity.MembershipStatus.ACTIVE)
                  < g.requiredMembers
            """)
    Page<RoommateGroup> search(@Param("city") String city,
                               @Param("locality") String locality,
                               @Param("minBudget") BigDecimal minBudget,
                               @Param("maxBudget") BigDecimal maxBudget,
                               Pageable pageable);
}