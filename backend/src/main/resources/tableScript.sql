-- ============================================================
--  Sarthak SkillBuilder — Complete Database Script
--  No JWT — Spring Security session based auth
--  SRS-compliant: Only fields mentioned in user stories
-- ============================================================

CREATE DATABASE IF NOT EXISTS skillbuilder_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE skillbuilder_db;

-- ============================================================
--  DROP ALL TABLES (clean slate)
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS session_notes;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS mentee_career_goals;
DROP TABLE IF EXISTS mentee_desired_skills;
DROP TABLE IF EXISTS mentee_interests;
DROP TABLE IF EXISTS mentee_profiles;
DROP TABLE IF EXISTS favorite_mentors;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS availabilities;
DROP TABLE IF EXISTS mentor_skills;
DROP TABLE IF EXISTS work_experiences;
DROP TABLE IF EXISTS mentor_industries;
DROP TABLE IF EXISTS mentor_profiles;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
--  users
-- ============================================================
CREATE TABLE users (
    id                BIGINT          NOT NULL AUTO_INCREMENT,
    full_name         VARCHAR(100)    NOT NULL,
    email             VARCHAR(150)    NOT NULL UNIQUE,
    password          VARCHAR(255)    NOT NULL,
    role              ENUM('MENTOR','MENTEE','ADMIN') NOT NULL,
    profile_image_url VARCHAR(500)    NULL,
    active            TINYINT(1)      NOT NULL DEFAULT 1,
    email_verified    TINYINT(1)      NOT NULL DEFAULT 0,
    created_at        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_users_email (email),
    INDEX idx_users_role  (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentor_profiles — US01
-- ============================================================
CREATE TABLE mentor_profiles (
    id                   BIGINT       NOT NULL AUTO_INCREMENT,
    user_id              BIGINT       NOT NULL UNIQUE,
    headline             VARCHAR(200) NULL,
    company              VARCHAR(150) NULL,
    designation          VARCHAR(150) NULL,
    years_of_experience  INT          NULL,
    education            VARCHAR(300) NULL,
    professional_summary TEXT         NULL,
    average_rating       DOUBLE       NOT NULL DEFAULT 0.0,
    total_sessions       INT          NOT NULL DEFAULT 0,
    total_reviews        INT          NOT NULL DEFAULT 0,
    created_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_mentor_profiles_user   (user_id),
    INDEX idx_mentor_profiles_rating (average_rating),
    CONSTRAINT fk_mentor_profiles_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentor_industries — US01
-- ============================================================
CREATE TABLE mentor_industries (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentor_profile_id  BIGINT       NOT NULL,
    industry           VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_mentor_industries (mentor_profile_id),
    CONSTRAINT fk_mentor_industries
        FOREIGN KEY (mentor_profile_id)
        REFERENCES mentor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  work_experiences — US01
-- ============================================================
CREATE TABLE work_experiences (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentor_profile_id  BIGINT       NOT NULL,
    company_name       VARCHAR(150) NOT NULL,
    job_title          VARCHAR(150) NOT NULL,
    start_date         DATE         NULL,
    end_date           DATE         NULL,
    current_job        TINYINT(1)   NOT NULL DEFAULT 0,
    description        TEXT         NULL,
    PRIMARY KEY (id),
    INDEX idx_work_exp_mentor (mentor_profile_id),
    CONSTRAINT fk_work_exp_mentor
        FOREIGN KEY (mentor_profile_id)
        REFERENCES mentor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentor_skills — US01, US04
-- ============================================================
CREATE TABLE mentor_skills (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentor_profile_id  BIGINT       NOT NULL,
    skill_name         VARCHAR(100) NOT NULL,
    category           VARCHAR(100) NULL,
    expertise_level    ENUM('BEGINNER','INTERMEDIATE','EXPERT') NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_mentor_skills_mentor (mentor_profile_id),
    INDEX idx_mentor_skills_skill  (skill_name),
    CONSTRAINT fk_mentor_skills_mentor
        FOREIGN KEY (mentor_profile_id)
        REFERENCES mentor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  availabilities — US03
-- ============================================================
CREATE TABLE availabilities (
    id                 BIGINT      NOT NULL AUTO_INCREMENT,
    mentor_profile_id  BIGINT      NOT NULL,
    day_of_week        ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY',
                            'FRIDAY','SATURDAY','SUNDAY') NOT NULL,
    start_time         TIME        NOT NULL,
    end_time           TIME        NOT NULL,
    recurring          TINYINT(1)  NOT NULL DEFAULT 1,
    timezone           VARCHAR(50) NOT NULL DEFAULT 'IST',
    PRIMARY KEY (id),
    INDEX idx_availability_mentor (mentor_profile_id),
    CONSTRAINT fk_availability_mentor
        FOREIGN KEY (mentor_profile_id)
        REFERENCES mentor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentee_profiles — US02
-- ============================================================
CREATE TABLE mentee_profiles (
    id                BIGINT   NOT NULL AUTO_INCREMENT,
    user_id           BIGINT   NOT NULL UNIQUE,
    career_objectives TEXT     NULL,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_mentee_profiles_user (user_id),
    CONSTRAINT fk_mentee_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentee_interests — US02
-- ============================================================
CREATE TABLE mentee_interests (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentee_profile_id  BIGINT       NOT NULL,
    industry_interest  VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_mentee_interests (mentee_profile_id),
    CONSTRAINT fk_mentee_interests
        FOREIGN KEY (mentee_profile_id)
        REFERENCES mentee_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentee_desired_skills — US02
-- ============================================================
CREATE TABLE mentee_desired_skills (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentee_profile_id  BIGINT       NOT NULL,
    skill_name         VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_mentee_desired_skills (mentee_profile_id),
    CONSTRAINT fk_mentee_desired_skills
        FOREIGN KEY (mentee_profile_id)
        REFERENCES mentee_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  mentee_career_goals — US02
-- ============================================================
CREATE TABLE mentee_career_goals (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    mentee_profile_id  BIGINT       NOT NULL,
    goal               VARCHAR(200) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_mentee_career_goals (mentee_profile_id),
    CONSTRAINT fk_mentee_career_goals
        FOREIGN KEY (mentee_profile_id)
        REFERENCES mentee_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  sessions — US10, US11, US12, US13
-- ============================================================
CREATE TABLE sessions (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    mentor_id         BIGINT       NOT NULL,
    mentee_id         BIGINT       NOT NULL,
    scheduled_at      DATETIME     NOT NULL,
    duration_minutes  INT          NOT NULL DEFAULT 60,
    agenda            TEXT         NULL,
    status            ENUM('PENDING','CONFIRMED','REJECTED',
                          'COMPLETED','CANCELLED','RESCHEDULED')
                                   NOT NULL DEFAULT 'PENDING',
    rejection_reason  VARCHAR(500) NULL,
    meeting_link      VARCHAR(500) NULL,
    created_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME     NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_sessions_mentor    (mentor_id),
    INDEX idx_sessions_mentee    (mentee_id),
    INDEX idx_sessions_status    (status),
    INDEX idx_sessions_scheduled (scheduled_at),
    CONSTRAINT fk_sessions_mentor
        FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_sessions_mentee
        FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  reviews — US15, US16, US17, US19
-- ============================================================
CREATE TABLE reviews (
    id              BIGINT     NOT NULL AUTO_INCREMENT,
    session_id      BIGINT     NOT NULL UNIQUE,
    mentee_id       BIGINT     NOT NULL,
    mentor_id       BIGINT     NOT NULL,
    rating          INT        NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT       NULL,
    mentor_response TEXT       NULL,
    anonymous       TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME   NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_reviews_mentor  (mentor_id),
    INDEX idx_reviews_mentee  (mentee_id),
    CONSTRAINT fk_reviews_session
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_mentee
        FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_mentor
        FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  favorite_mentors — US08
-- ============================================================
CREATE TABLE favorite_mentors (
    id         BIGINT   NOT NULL AUTO_INCREMENT,
    mentee_id  BIGINT   NOT NULL,
    mentor_id  BIGINT   NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_favorite (mentee_id, mentor_id),
    INDEX idx_fav_mentee (mentee_id),
    INDEX idx_fav_mentor (mentor_id),
    CONSTRAINT fk_fav_mentee
        FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_fav_mentor
        FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  reports — US18
-- ============================================================
CREATE TABLE reports (
    id                BIGINT    NOT NULL AUTO_INCREMENT,
    reporter_id       BIGINT    NOT NULL,
    reported_user_id  BIGINT    NOT NULL,
    category          ENUM(
                          'HARASSMENT',
                          'INAPPROPRIATE_CONTENT',
                          'SPAM',
                          'FAKE_PROFILE',
                          'UNPROFESSIONAL_BEHAVIOUR',
                          'DISCRIMINATION',
                          'OTHER'
                      )         NOT NULL,
    description       TEXT      NOT NULL,
    status            ENUM('PENDING','UNDER_REVIEW','RESOLVED','DISMISSED')
                                NOT NULL DEFAULT 'PENDING',
    admin_note        TEXT      NULL,
    created_at        DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME  NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_reporter_reported (reporter_id, reported_user_id),
    INDEX idx_reports_reporter     (reporter_id),
    INDEX idx_reports_reported     (reported_user_id),
    INDEX idx_reports_status       (status),
    CONSTRAINT fk_reports_reporter
        FOREIGN KEY (reporter_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_reported
        FOREIGN KEY (reported_user_id)
        REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  session_notes — US23 (NEW)
--  Mentee progress tracking: personal notes + skill tags per session
-- ============================================================
CREATE TABLE session_notes (
    id          BIGINT   NOT NULL AUTO_INCREMENT,
    session_id  BIGINT   NOT NULL,
    mentee_id   BIGINT   NOT NULL,
    notes       TEXT     NULL,
    skills_tags TEXT     NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_session_mentee (session_id, mentee_id),
    INDEX idx_session_notes_mentee (mentee_id),
    CONSTRAINT fk_session_notes_session
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    CONSTRAINT fk_session_notes_mentee
        FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  SAMPLE DATA
--  Passwords (BCrypt):
--  Admin@123  → $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
--  Mentor@123 → $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
--  Mentee@123 → $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
-- ============================================================

-- ── Users ─────────────────────────────────────────────────────────
INSERT INTO users (id, full_name, email, password, role, active, email_verified) VALUES
(1,  'Sarthak Admin', 'admin@skillbuilder.com',
     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN',  1, 1),
(2,  'Priya Sharma',  'priya.sharma@mentor.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTOR', 1, 1),
(3,  'Rahul Mehta',   'rahul.mehta@mentor.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTOR', 1, 1),
(4,  'Anjali Singh',  'anjali.singh@mentor.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTOR', 1, 1),
(5,  'Vikram Nair',   'vikram.nair@mentor.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTOR', 1, 1),
(6,  'Arjun Patel',   'arjun.patel@mentee.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTEE', 1, 1),
(7,  'Sneha Reddy',   'sneha.reddy@mentee.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTEE', 1, 1),
(8,  'Karan Shah',    'karan.shah@mentee.com',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'MENTEE', 1, 1);

-- ── Mentor Profiles ───────────────────────────────────────────────
INSERT INTO mentor_profiles
    (id, user_id, headline, company, designation,
     years_of_experience, education, professional_summary,
     average_rating, total_sessions, total_reviews)
VALUES
(1, 2, 'Senior Java Architect @ Infosys', 'Infosys', 'Senior Architect', 11,
 'B.Tech Computer Science, IIT Delhi',
 'Led teams building high-throughput banking platforms using Spring Boot microservices.',
 5.0, 47, 2),
(2, 3, 'Cloud Architect @ TCS', 'TCS', 'Cloud Architect', 8,
 'B.E. Information Technology, BITS Pilani',
 'AWS Certified Solutions Architect with focus on distributed systems and DevOps automation.',
 5.0, 31, 1),
(3, 4, 'Frontend Lead @ Accenture', 'Accenture', 'Frontend Lead', 6,
 'B.Tech Computer Science, NIT Trichy',
 'Specialist in React and Angular with a love for UI/UX excellence.',
 4.8, 27, 2),
(4, 5, 'Data Engineer @ Google', 'Google', 'Senior Data Engineer', 9,
 'M.Tech Data Science, IISc Bangalore',
 'Building petabyte-scale data pipelines using Dataflow and BigQuery.',
 4.7, 20, 0);

-- ── Mentor Industries ─────────────────────────────────────────────
INSERT INTO mentor_industries (mentor_profile_id, industry) VALUES
(1, 'Technology'), (1, 'FinTech'),
(2, 'Technology'), (2, 'Cloud Computing'),
(3, 'Technology'), (3, 'E-Commerce'),
(4, 'Technology'), (4, 'Data Science');

-- ── Work Experiences ──────────────────────────────────────────────
INSERT INTO work_experiences
    (mentor_profile_id, company_name, job_title, start_date, end_date, current_job, description)
VALUES
(1, 'Infosys',    'Senior Architect', '2018-01-01', NULL,         1, 'Leading microservices modernization for banking clients.'),
(1, 'Wipro',      'Tech Lead',        '2013-06-01', '2017-12-31', 0, 'Built REST APIs for e-commerce platform serving 5M users.'),
(2, 'TCS',        'Cloud Architect',  '2019-03-01', NULL,         1, 'Architecting multi-cloud solutions on AWS and Azure.'),
(2, 'HCL',        'DevOps Engineer',  '2015-08-01', '2019-02-28', 0, 'CI/CD pipeline setup using Jenkins, Docker, Kubernetes.'),
(3, 'Accenture',  'Frontend Lead',    '2020-02-01', NULL,         1, 'Leading a team of 8 frontend engineers on React projects.'),
(3, 'Mphasis',    'UI Developer',     '2017-04-01', '2020-01-31', 0, 'Built Angular-based enterprise dashboards.'),
(4, 'Google',     'Sr. Data Engineer','2020-06-01', NULL,         1, 'Building petabyte-scale pipelines using Dataflow and BigQuery.'),
(4, 'Amazon',     'Data Engineer',    '2016-09-01', '2020-05-31', 0, 'ETL pipelines on AWS Glue and Redshift.');

-- ── Mentor Skills ─────────────────────────────────────────────────
INSERT INTO mentor_skills (mentor_profile_id, skill_name, category, expertise_level) VALUES
(1, 'Java',          'Backend',      'EXPERT'),
(1, 'Spring Boot',   'Backend',      'EXPERT'),
(1, 'Microservices', 'Architecture', 'EXPERT'),
(1, 'Hibernate',     'Backend',      'EXPERT'),
(1, 'REST APIs',     'Backend',      'EXPERT'),
(2, 'AWS',           'Cloud',        'EXPERT'),
(2, 'Docker',        'DevOps',       'EXPERT'),
(2, 'Kubernetes',    'DevOps',       'INTERMEDIATE'),
(2, 'Terraform',     'DevOps',       'INTERMEDIATE'),
(3, 'React',         'Frontend',     'EXPERT'),
(3, 'TypeScript',    'Frontend',     'EXPERT'),
(3, 'Angular',       'Frontend',     'EXPERT'),
(3, 'CSS3',          'Frontend',     'EXPERT'),
(4, 'Apache Spark',  'Data',         'EXPERT'),
(4, 'Kafka',         'Data',         'EXPERT'),
(4, 'Python',        'Backend',      'EXPERT'),
(4, 'Machine Learning','Data',       'INTERMEDIATE');

-- ── Availabilities ────────────────────────────────────────────────
INSERT INTO availabilities (mentor_profile_id, day_of_week, start_time, end_time, recurring, timezone) VALUES
(1, 'MONDAY',    '18:00:00', '20:00:00', 1, 'IST'),
(1, 'WEDNESDAY', '18:00:00', '20:00:00', 1, 'IST'),
(1, 'SATURDAY',  '10:00:00', '12:00:00', 1, 'IST'),
(2, 'TUESDAY',   '19:00:00', '21:00:00', 1, 'IST'),
(2, 'SATURDAY',  '10:00:00', '13:00:00', 1, 'IST'),
(3, 'THURSDAY',  '18:30:00', '20:30:00', 1, 'IST'),
(3, 'SUNDAY',    '11:00:00', '13:00:00', 1, 'IST'),
(4, 'MONDAY',    '20:00:00', '22:00:00', 1, 'IST'),
(4, 'FRIDAY',    '19:00:00', '21:00:00', 1, 'IST');

-- ── Mentee Profiles ───────────────────────────────────────────────
INSERT INTO mentee_profiles (id, user_id, career_objectives) VALUES
(1, 6, 'Master Spring Boot and microservices to land a backend developer role within 6 months.'),
(2, 7, 'Transition from QA to full stack development with React and Spring Boot.'),
(3, 8, 'Become a certified cloud engineer specialising in AWS and Kubernetes.');

-- ── Mentee Interests ─────────────────────────────────────────────
INSERT INTO mentee_interests (mentee_profile_id, industry_interest) VALUES
(1, 'Technology'), (1, 'FinTech'),
(2, 'Technology'), (2, 'E-Commerce'),
(3, 'Technology'), (3, 'Cloud Computing');

-- ── Mentee Desired Skills ─────────────────────────────────────────
INSERT INTO mentee_desired_skills (mentee_profile_id, skill_name) VALUES
(1, 'Java'), (1, 'Spring Boot'), (1, 'Microservices'), (1, 'Hibernate'), (1, 'REST APIs'),
(2, 'React'), (2, 'TypeScript'), (2, 'Spring Boot'),
(3, 'AWS'), (3, 'Docker'), (3, 'Kubernetes'), (3, 'Terraform');

-- ── Mentee Career Goals ───────────────────────────────────────────
INSERT INTO mentee_career_goals (mentee_profile_id, goal) VALUES
(1, 'Get job ready'), (1, 'Crack technical interviews'), (1, 'Build real-world projects'),
(2, 'Switch career'), (2, 'Learn new technology'),
(3, 'Get certified'), (3, 'Improve coding skills');

-- ── Sessions ──────────────────────────────────────────────────────
-- Covers: COMPLETED x5, CONFIRMED x3, PENDING x2, CANCELLED x1, REJECTED x1
INSERT INTO sessions (id, mentor_id, mentee_id, scheduled_at, duration_minutes, agenda, status, rejection_reason, created_at) VALUES
-- Arjun + Priya: 2 COMPLETED (enables reviews + progress notes)
(1,  2, 6, DATE_ADD(NOW(), INTERVAL -14 DAY), 60, 'Spring Boot fundamentals and project structure',    'COMPLETED', NULL, DATE_ADD(NOW(), INTERVAL -15 DAY)),
(2,  2, 6, DATE_ADD(NOW(), INTERVAL -7  DAY), 60, 'REST API design and Hibernate ORM',                 'COMPLETED', NULL, DATE_ADD(NOW(), INTERVAL -8  DAY)),
-- Arjun + Priya: CONFIRMED upcoming (US12 reschedule, US13 cancel)
(3,  2, 6, DATE_ADD(NOW(), INTERVAL  3  DAY), 60, 'Microservices and service discovery',               'CONFIRMED', NULL, NOW()),
-- Arjun + Priya: PENDING (US11 accept/reject)
(4,  2, 6, DATE_ADD(NOW(), INTERVAL  10 DAY), 45, 'Spring Security and JWT',                           'PENDING',   NULL, NOW()),
-- Sneha + Anjali: 2 COMPLETED
(5,  4, 7, DATE_ADD(NOW(), INTERVAL -10 DAY), 60, 'React hooks and component lifecycle',               'COMPLETED', NULL, DATE_ADD(NOW(), INTERVAL -11 DAY)),
(6,  4, 7, DATE_ADD(NOW(), INTERVAL -3  DAY), 45, 'TypeScript advanced patterns',                      'COMPLETED', NULL, DATE_ADD(NOW(), INTERVAL -4  DAY)),
-- Sneha + Anjali: CONFIRMED upcoming
(7,  4, 7, DATE_ADD(NOW(), INTERVAL  5  DAY), 60, 'Angular vs React comparison',                       'CONFIRMED', NULL, NOW()),
-- Karan + Rahul: COMPLETED
(8,  3, 8, DATE_ADD(NOW(), INTERVAL -5  DAY), 60, 'AWS core services overview',                        'COMPLETED', NULL, DATE_ADD(NOW(), INTERVAL -6  DAY)),
-- Karan + Rahul: PENDING
(9,  3, 8, DATE_ADD(NOW(), INTERVAL  7  DAY), 60, 'Docker containerisation basics',                    'PENDING',   NULL, NOW()),
-- Arjun + Vikram: CANCELLED (US13 demo)
(10, 5, 6, DATE_ADD(NOW(), INTERVAL -2  DAY), 60, 'Machine Learning intro',                            'CANCELLED', NULL, DATE_ADD(NOW(), INTERVAL -3  DAY)),
-- Sneha + Priya: REJECTED (US11 rejection reason demo)
(11, 2, 7, DATE_ADD(NOW(), INTERVAL  1  DAY), 30, 'Backend basics',                                    'REJECTED',  'Outside my expertise area', NOW());

-- ── Reviews ───────────────────────────────────────────────────────
-- US15 (submit), US16 (mentor feedback dashboard), US17 (public ratings), US19 (mentor response)
INSERT INTO reviews (session_id, mentee_id, mentor_id, rating, comment, mentor_response, anonymous, created_at) VALUES
-- Arjun reviews Priya — session 1 (with mentor response)
(1, 6, 2, 5,
 'Priya explained Spring Boot with incredible clarity. Dependency injection finally clicked!',
 'Thank you Arjun! Build a small project to solidify what we covered.',
 0, DATE_ADD(NOW(), INTERVAL -13 DAY)),
-- Arjun reviews Priya — session 2 (with mentor response)
(2, 6, 2, 5,
 'Hibernate ORM session was excellent. Lazy vs eager loading is now crystal clear.',
 'Great progress! Come prepared with questions on Microservices next session.',
 0, DATE_ADD(NOW(), INTERVAL -6  DAY)),
-- Sneha reviews Anjali — session 5 (with mentor response)
(5, 7, 4, 5,
 'Anjali broke down React hooks beautifully. useState, useEffect, useCallback all clear!',
 'So glad it clicked! TypeScript next will make your React code even cleaner.',
 0, DATE_ADD(NOW(), INTERVAL -9  DAY)),
-- Sneha reviews Anjali — session 6 (anonymous, no mentor response yet)
(6, 7, 4, 4,
 'Good session on TypeScript. Could have covered generics in more depth.',
 NULL,
 1, DATE_ADD(NOW(), INTERVAL -2  DAY)),
-- Karan reviews Rahul — session 8 (with mentor response)
(8, 8, 3, 5,
 'Rahul has deep AWS knowledge. Covered EC2, S3, IAM in one session very efficiently!',
 'Glad you found it useful Karan! Next we tackle Docker — come with Docker Desktop installed.',
 0, DATE_ADD(NOW(), INTERVAL -4  DAY));

-- ── Favourite Mentors — US08 ──────────────────────────────────────
INSERT INTO favorite_mentors (mentee_id, mentor_id) VALUES
(6, 2), (6, 5),
(7, 4), (7, 2),
(8, 3);

-- ── Reports — US18 ────────────────────────────────────────────────
INSERT INTO reports (reporter_id, reported_user_id, category, description, status, admin_note) VALUES
(7, 2,
 'UNPROFESSIONAL_BEHAVIOUR',
 'Mentor was consistently late to sessions and did not follow up on promised materials.',
 'PENDING', NULL),
(8, 4,
 'SPAM',
 'Mentor sent repeated unsolicited messages asking for direct payment outside the platform.',
 'UNDER_REVIEW', 'Admin investigating — contacted both parties.');

-- ── Session Notes — US23 ──────────────────────────────────────────
INSERT INTO session_notes (session_id, mentee_id, notes, skills_tags) VALUES
-- Arjun notes on session 1 (Spring Boot)
(1, 6,
 'Covered Spring Boot project setup, auto-configuration, and dependency injection. Need to practice creating custom beans and understanding the application context lifecycle.',
 'Spring Boot,Java,REST APIs'),
-- Arjun notes on session 2 (Hibernate)
(2, 6,
 'Hibernate ORM mapping, lazy vs eager loading, and JPA repositories. Key takeaway: always use FetchType.LAZY to avoid N+1 problem.',
 'Hibernate,Java,Spring Boot'),
-- Sneha notes on session 5 (React hooks)
(5, 7,
 'React hooks: useState for state, useEffect for side effects, useCallback for memoisation. Need to build a small project using all three together.',
 'React,TypeScript'),
-- Karan notes on session 8 (AWS)
(8, 8,
 'AWS fundamentals: EC2 instances, S3 buckets, IAM roles and policies. Rahul suggested getting AWS Cloud Practitioner certification before Solutions Architect.',
 'AWS,Docker');

-- ============================================================
--  VERIFY
-- ============================================================
SELECT 'users'               AS tbl, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'mentor_profiles',  COUNT(*) FROM mentor_profiles
UNION ALL SELECT 'mentor_skills',    COUNT(*) FROM mentor_skills
UNION ALL SELECT 'availabilities',   COUNT(*) FROM availabilities
UNION ALL SELECT 'mentee_profiles',  COUNT(*) FROM mentee_profiles
UNION ALL SELECT 'sessions',         COUNT(*) FROM sessions
UNION ALL SELECT 'reviews',          COUNT(*) FROM reviews
UNION ALL SELECT 'favorite_mentors', COUNT(*) FROM favorite_mentors
UNION ALL SELECT 'reports',          COUNT(*) FROM reports
UNION ALL SELECT 'session_notes',    COUNT(*) FROM session_notes;