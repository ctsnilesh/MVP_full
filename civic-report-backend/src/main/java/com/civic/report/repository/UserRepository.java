package com.civic.report.repository;

import com.civic.report.entity.User;
import com.civic.report.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(UserRole role);

    List<User> findByDepartmentId(Long departmentId);

    List<User> findByRoleAndDepartmentId(UserRole role, Long departmentId);
}
