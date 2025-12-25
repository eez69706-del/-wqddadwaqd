-- ===== إنشاء قاعدة بيانات نظام الحضور =====
CREATE DATABASE IF NOT EXISTS attendance_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE attendance_system;

-- ===== جدول المستخدمين =====
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(10) UNIQUE NOT NULL,
    department VARCHAR(255) DEFAULT 'غير محدد',
    password VARCHAR(255) NOT NULL,
    role ENUM('employee', 'supervisor', 'manager', 'admin') DEFAULT 'employee',
    rank VARCHAR(100) DEFAULT 'موظف عادي',
    iban VARCHAR(24),
    national_id VARCHAR(10),
    bank_name VARCHAR(100),
    permissions JSON,
    rank_history JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول جلسات الحضور =====
CREATE TABLE sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    login_time DATETIME NOT NULL,
    logout_time DATETIME,
    total_minutes INT DEFAULT 0,
    report TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_login_time (login_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول الطلبات (إجازات - استقالات) =====
CREATE TABLE requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    username VARCHAR(255) NOT NULL,
    department VARCHAR(255),
    type ENUM('إجازة', 'استقالة') NOT NULL,
    reason TEXT NOT NULL,
    duration VARCHAR(100),
    start_date DATE,
    end_date DATE,
    status ENUM('معلق', 'مقبول', 'مرفوض') DEFAULT 'معلق',
    reject_reason TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول السجلات (Logs) =====
CREATE TABLE logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    username VARCHAR(255) NOT NULL,
    action ENUM('login', 'logout', 'other') NOT NULL,
    report TEXT,
    duration INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول الإشعارات =====
CREATE TABLE notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE,
    is_broadcast BOOLEAN DEFAULT FALSE,
    INDEX idx_timestamp (timestamp),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول الاجتماعات =====
CREATE TABLE meetings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    url TEXT NOT NULL,
    date DATETIME NOT NULL,
    note TEXT,
    status ENUM('قادم', 'منتهي', 'ملغي') DEFAULT 'قادم',
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by VARCHAR(255),
    participants JSON,
    INDEX idx_date (date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول رسائل الشات =====
CREATE TABLE chat_messages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    user_rank VARCHAR(100),
    user_department VARCHAR(255),
    text TEXT,
    image LONGTEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_edited BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_by INT,
    deleted_at DATETIME,
    edit_history JSON,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول الرتب المخصصة =====
CREATE TABLE custom_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_key VARCHAR(50) UNIQUE NOT NULL,
    role_name VARCHAR(100) NOT NULL,
    badge_class VARCHAR(100) DEFAULT 'role-badge-custom',
    permissions JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_role_key (role_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== جدول المستخدمين المتصلين (Online) =====
CREATE TABLE online_users (
    user_id INT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    department VARCHAR(255),
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== إنشاء مستخدم المدير الافتراضي =====
INSERT INTO users (name, phone, department, password, role, rank, permissions, rank_history) 
VALUES (
    'المدير العام',
    '0500000000',
    'الإدارة',
    'admin123',
    'admin',
    'مدير نظام',
    JSON_OBJECT(
        'attendance', true,
        'leave', true,
        'resign', true,
        'viewHistory', true,
        'viewStats', true,
        'viewTeamAttendance', true,
        'viewTeamRequests', true,
        'addUsers', true,
        'editPermissions', true,
        'viewAllAttendance', true,
        'processRequests', true,
        'viewReports', true,
        'deleteUsers', true,
        'requestPromotion', false
    ),
    JSON_ARRAY(
        JSON_OBJECT(
            'rank', 'مدير نظام',
            'date', NOW(),
            'reason', 'تعيين أولي'
        )
    )
);

-- ===== Views مفيدة =====
-- عرض ملخص الحضور لكل موظف
CREATE VIEW user_attendance_summary AS
SELECT 
    u.id,
    u.name,
    u.rank,
    COUNT(DISTINCT DATE(s.login_time)) as days_present,
    SUM(s.total_minutes) as total_minutes,
    ROUND(AVG(s.total_minutes), 2) as avg_minutes_per_day
FROM users u
LEFT JOIN sessions s ON u.id = s.user_id AND s.logout_time IS NOT NULL
GROUP BY u.id, u.name, u.rank;

-- عرض الطلبات المعلقة
CREATE VIEW pending_requests AS
SELECT 
    r.*,
    u.name as user_name,
    u.rank as user_rank
FROM requests r
JOIN users u ON r.user_id = u.id
WHERE r.status = 'معلق'
ORDER BY r.timestamp DESC;

-- عرض المستخدمين النشطين حالياً
CREATE VIEW active_sessions AS
SELECT 
    s.id as session_id,
    u.id as user_id,
    u.name,
    u.rank,
    s.login_time,
    TIMESTAMPDIFF(MINUTE, s.login_time, NOW()) as minutes_online
FROM sessions s
JOIN users u ON s.user_id = u.id
WHERE s.logout_time IS NULL;

-- ===== Stored Procedures =====
-- إجراء لتسجيل دخول جديد
DELIMITER //
CREATE PROCEDURE sp_create_session(
    IN p_user_id INT,
    OUT p_session_id INT
)
BEGIN
    INSERT INTO sessions (user_id, login_time)
    VALUES (p_user_id, NOW());
    
    SET p_session_id = LAST_INSERT_ID();
    
    -- تسجيل في السجلات
    INSERT INTO logs (user_id, username, action)
    SELECT id, name, 'login' FROM users WHERE id = p_user_id;
END //

-- إجراء لتسجيل خروج
CREATE PROCEDURE sp_close_session(
    IN p_session_id INT,
    IN p_report TEXT
)
BEGIN
    DECLARE v_user_id INT;
    DECLARE v_username VARCHAR(255);
    DECLARE v_duration INT;
    
    -- حساب المدة وتحديث الجلسة
    UPDATE sessions 
    SET 
        logout_time = NOW(),
        total_minutes = TIMESTAMPDIFF(MINUTE, login_time, NOW()),
        report = p_report
    WHERE id = p_session_id;
    
    -- الحصول على معلومات المستخدم
    SELECT s.user_id, u.name, s.total_minutes
    INTO v_user_id, v_username, v_duration
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.id = p_session_id;
    
    -- تسجيل في السجلات
    INSERT INTO logs (user_id, username, action, report, duration)
    VALUES (v_user_id, v_username, 'logout', p_report, v_duration);
END //

DELIMITER ;

-- ===== إنشاء فهارس إضافية للأداء =====
CREATE INDEX idx_sessions_user_date ON sessions(user_id, DATE(login_time));
CREATE INDEX idx_requests_user_status ON requests(user_id, status);
CREATE INDEX idx_notifications_broadcast ON notifications(is_broadcast, timestamp);

-- ===== تعليقات مهمة =====
/*
📌 ملاحظات مهمة:
1. تأكد من تشغيل هذا الملف في phpMyAdmin أو MySQL Workbench
2. سيتم إنشاء قاعدة بيانات اسمها attendance_system
3. المستخدم الافتراضي:
   - رقم الجوال: 0500000000
   - كلمة المرور: admin123
4. جميع الجداول تدعم UTF-8 العربية
5. تم إنشاء Views لتسهيل الاستعلامات الشائعة
6. تم إنشاء Stored Procedures للعمليات المهمة
*/