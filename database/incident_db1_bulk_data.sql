-- Bulk seed data for incident_db1
-- Assumes schema + categories already exist (CategoryID 1..6)

USE incident_db1;

-- ============================================
-- 1) INSERT 50 RESPONDERS
-- ============================================
DELIMITER //
CREATE PROCEDURE seed_responders()
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= 50 DO
        INSERT INTO responders (Name, Role, ContactInfo, Department, IsAvailable)
        VALUES (
            CONCAT('Responder', i),
            ELT(1 + (i % 6), 'Security Officer','Counselor','Academic Advisor','Facilities Head','Safety Coordinator','IT Support Lead'),
            CONCAT('responder', i, '@bmsit.edu'),
            ELT(1 + (i % 6), 'Security','Student Welfare','Academics','Maintenance','Safety','IT Department'),
            TRUE
        );
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

CALL seed_responders();
DROP PROCEDURE seed_responders;

-- ============================================
-- 2) INSERT 5,000 USERS
-- ============================================
DELIMITER //
CREATE PROCEDURE seed_users()
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= 5000 DO
        INSERT INTO users (Pseudonym, CampusDept, OptionalContact)
        VALUES (
            CONCAT('User', i),
            ELT(1 + (i % 6), 'Computer Science','Electronics','Mechanical','Civil Engineering','Information Science','MBA'),
            CONCAT('user', i, '@student.bmsit.edu')
        );
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

CALL seed_users();
DROP PROCEDURE seed_users;

-- ============================================
-- 3) INSERT 10,000 REPORTS
-- ============================================
DELIMITER //
CREATE PROCEDURE seed_reports()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE v_user INT;
    DECLARE v_responder INT;
    DECLARE v_cat INT;
    DECLARE v_priority VARCHAR(20);
    DECLARE v_status VARCHAR(20);

    WHILE i <= 10000 DO
        SET v_user = 1 + (i % 5000);
        SET v_responder = 1 + (i % 50);
        SET v_cat = 1 + (i % 6);

        SET v_priority = ELT(1 + (i % 4), 'Low','Medium','High','Critical');
        SET v_status = ELT(1 + (i % 5), 'Pending','In Progress','Under Review','Resolved','Closed');

        INSERT INTO reports (CategoryID, UserID, Description, Location, Priority, Status, Timestamp, ResponderID, ResolvedAt)
        VALUES (
            v_cat,
            v_user,
            CONCAT('Auto-generated report #', i, ' for category ', v_cat),
            CONCAT('Building ', ELT(1 + (i % 5), 'A','B','C','D','E'), ' - Room ', 100 + (i % 300)),
            v_priority,
            v_status,
            DATE_SUB(NOW(), INTERVAL (i % 365) DAY),
            v_responder,
            IF(v_status IN ('Resolved','Closed'), DATE_SUB(NOW(), INTERVAL (i % 300) DAY), NULL)
        );

        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

CALL seed_reports();
DROP PROCEDURE seed_reports;

-- ============================================
-- 4) INSERT ACTIONS (1–3 per report)
-- ============================================
DELIMITER //
CREATE PROCEDURE seed_actions()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE a INT;
    DECLARE v_actions INT;
    DECLARE v_responder INT;

    WHILE i <= 10000 DO
        SET v_actions = 1 + (i % 3); -- 1..3 actions
        SET a = 1;

        WHILE a <= v_actions DO
            SET v_responder = 1 + ((i + a) % 50);
            INSERT INTO actionstaken (ReportID, ResponderID, ActionDescription, Timestamp)
            VALUES (
                i,
                v_responder,
                CONCAT('Auto-action ', a, ' for report #', i),
                DATE_SUB(NOW(), INTERVAL ((i + a) % 200) DAY)
            );
            SET a = a + 1;
        END WHILE;

        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

CALL seed_actions();
DROP PROCEDURE seed_actions;