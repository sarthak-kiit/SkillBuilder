package com.sarthak.skillbuilder.config;

import com.sarthak.skillbuilder.entity.*;
import com.sarthak.skillbuilder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.scheduling.annotation.EnableAsync;

@Configuration
@EnableAsync                // US14 — enables @Async on EmailService methods
@RequiredArgsConstructor
@Slf4j
public class AppConfig {

    private final UserRepository userRepository;
    private final MentorProfileRepository mentorProfileRepository;
    private final MenteeProfileRepository menteeProfileRepository;
    private final SessionRepository sessionRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper mapper = new ModelMapper();
        mapper.getConfiguration().setSkipNullEnabled(true);
        return mapper;
    }

    @Bean
    public CommandLineRunner dataInitializer() {
        return args -> {
            if (userRepository.count() > 0) {
                log.info("Data already initialized, skipping.");
                return;
            }
            log.info("Initializing sample data...");

            // ── Admin ──────────────────────────────────────────────
            userRepository.save(User.builder()
                    .fullName("Sarthak Admin")
                    .email("admin@skillbuilder.com")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(User.Role.ADMIN)
                    .emailVerified(true)
                    .build());

            // ── Mentors ────────────────────────────────────────────
            User m1 = userRepository.save(User.builder()
                    .fullName("Priya Sharma")
                    .email("priya.sharma@mentor.com")
                    .password(passwordEncoder.encode("Mentor@123"))
                    .role(User.Role.MENTOR)
                    .emailVerified(true).build());

            User m2 = userRepository.save(User.builder()
                    .fullName("Rahul Mehta")
                    .email("rahul.mehta@mentor.com")
                    .password(passwordEncoder.encode("Mentor@123"))
                    .role(User.Role.MENTOR)
                    .emailVerified(true).build());

            User m3 = userRepository.save(User.builder()
                    .fullName("Anjali Singh")
                    .email("anjali.singh@mentor.com")
                    .password(passwordEncoder.encode("Mentor@123"))
                    .role(User.Role.MENTOR)
                    .emailVerified(true).build());

            // ── Mentees ────────────────────────────────────────────
            User mentee1 = userRepository.save(User.builder()
                    .fullName("Arjun Patel")
                    .email("arjun.patel@mentee.com")
                    .password(passwordEncoder.encode("Mentee@123"))
                    .role(User.Role.MENTEE)
                    .emailVerified(true).build());

            User mentee2 = userRepository.save(User.builder()
                    .fullName("Sneha Reddy")
                    .email("sneha.reddy@mentee.com")
                    .password(passwordEncoder.encode("Mentee@123"))
                    .role(User.Role.MENTEE)
                    .emailVerified(true).build());

            // ── Mentor Profile 1 ───────────────────────────────────
            MentorProfile mp1 = MentorProfile.builder()
                    .user(m1)
                    .headline("Senior Java Architect @ Infosys")
                    .company("Infosys")
                    .designation("Senior Architect")
                    .yearsOfExperience(11)
                    .professionalSummary("Led teams building high-throughput banking platforms using Spring Boot microservices.")
                    .averageRating(4.8)
                    .totalSessions(45)
                    .totalReviews(30)
                    .build();

            mp1.getIndustries().addAll(List.of(
                MentorIndustry.builder().mentorProfile(mp1).industry("Technology").build(),
                MentorIndustry.builder().mentorProfile(mp1).industry("FinTech").build()
            ));
            mp1.getSkills().addAll(List.of(
                MentorSkill.builder().mentorProfile(mp1).skillName("Java").category("Backend").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build(),
                MentorSkill.builder().mentorProfile(mp1).skillName("Spring Boot").category("Backend").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build(),
                MentorSkill.builder().mentorProfile(mp1).skillName("Microservices").category("Architecture").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build()
            ));
            mp1.getWorkExperiences().addAll(List.of(
                WorkExperience.builder().mentorProfile(mp1).companyName("Infosys").jobTitle("Senior Architect").startDate(LocalDate.of(2018,1,1)).currentJob(true).description("Leading microservices modernization.").build(),
                WorkExperience.builder().mentorProfile(mp1).companyName("Wipro").jobTitle("Tech Lead").startDate(LocalDate.of(2013,6,1)).endDate(LocalDate.of(2017,12,31)).currentJob(false).description("Built REST APIs for e-commerce.").build()
            ));
            mp1.getAvailabilities().addAll(List.of(
                Availability.builder().mentorProfile(mp1).dayOfWeek(DayOfWeek.MONDAY).startTime(LocalTime.of(18,0)).endTime(LocalTime.of(20,0)).recurring(true).timezone("IST").build(),
                Availability.builder().mentorProfile(mp1).dayOfWeek(DayOfWeek.WEDNESDAY).startTime(LocalTime.of(18,0)).endTime(LocalTime.of(20,0)).recurring(true).timezone("IST").build()
            ));
            mentorProfileRepository.save(mp1);

            // ── Mentor Profile 2 ───────────────────────────────────
            MentorProfile mp2 = MentorProfile.builder()
                    .user(m2)
                    .headline("Cloud Architect @ TCS")
                    .company("TCS")
                    .designation("Cloud Architect")
                    .yearsOfExperience(8)
                    .professionalSummary("AWS Certified Solutions Architect with focus on distributed systems.")
                    .averageRating(4.6)
                    .totalSessions(30)
                    .totalReviews(20)
                    .build();

            mp2.getIndustries().addAll(List.of(
                MentorIndustry.builder().mentorProfile(mp2).industry("Technology").build(),
                MentorIndustry.builder().mentorProfile(mp2).industry("Cloud Computing").build()
            ));
            mp2.getSkills().addAll(List.of(
                MentorSkill.builder().mentorProfile(mp2).skillName("AWS").category("Cloud").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build(),
                MentorSkill.builder().mentorProfile(mp2).skillName("Docker").category("DevOps").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build(),
                MentorSkill.builder().mentorProfile(mp2).skillName("Kubernetes").category("DevOps").expertiseLevel(MentorSkill.ExpertiseLevel.INTERMEDIATE).build()
            ));
            mp2.getAvailabilities().add(
                Availability.builder().mentorProfile(mp2).dayOfWeek(DayOfWeek.SATURDAY).startTime(LocalTime.of(10,0)).endTime(LocalTime.of(13,0)).recurring(true).timezone("IST").build()
            );
            mentorProfileRepository.save(mp2);

            // ── Mentor Profile 3 ───────────────────────────────────
            MentorProfile mp3 = MentorProfile.builder()
                    .user(m3)
                    .headline("Frontend Lead @ Accenture")
                    .company("Accenture")
                    .designation("Frontend Lead")
                    .yearsOfExperience(6)
                    .professionalSummary("Specialist in React and Angular with a love for UI/UX excellence.")
                    .averageRating(4.9)
                    .totalSessions(25)
                    .totalReviews(18)
                    .build();

            mp3.getIndustries().addAll(List.of(
                MentorIndustry.builder().mentorProfile(mp3).industry("Technology").build(),
                MentorIndustry.builder().mentorProfile(mp3).industry("E-Commerce").build()
            ));
            mp3.getSkills().addAll(List.of(
                MentorSkill.builder().mentorProfile(mp3).skillName("React").category("Frontend").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build(),
                MentorSkill.builder().mentorProfile(mp3).skillName("TypeScript").category("Frontend").expertiseLevel(MentorSkill.ExpertiseLevel.EXPERT).build()
            ));
            mentorProfileRepository.save(mp3);

            // ── Mentee Profile 1 ───────────────────────────────────
            MenteeProfile mep1 = MenteeProfile.builder()
                    .user(mentee1)
                    .careerObjectives("I want to master Spring Boot and microservices to land a backend developer role within 6 months.")
                    .build();

            mep1.getInterests().addAll(List.of(
                MenteeInterest.builder().menteeProfile(mep1).industryInterest("Technology").build(),
                MenteeInterest.builder().menteeProfile(mep1).industryInterest("FinTech").build()
            ));
            mep1.getDesiredSkills().addAll(List.of(
                MenteeDesiredSkill.builder().menteeProfile(mep1).skillName("Java").build(),
                MenteeDesiredSkill.builder().menteeProfile(mep1).skillName("Spring Boot").build(),
                MenteeDesiredSkill.builder().menteeProfile(mep1).skillName("Microservices").build()
            ));
            mep1.getCareerGoals().addAll(List.of(
                MenteeCareerGoal.builder().menteeProfile(mep1).goal("Get job ready").build(),
                MenteeCareerGoal.builder().menteeProfile(mep1).goal("Crack technical interviews").build()
            ));
            menteeProfileRepository.save(mep1);

            // ── Mentee Profile 2 ───────────────────────────────────
            MenteeProfile mep2 = MenteeProfile.builder()
                    .user(mentee2)
                    .careerObjectives("Currently in QA, want to transition to full stack development with React and Spring Boot.")
                    .build();

            mep2.getInterests().addAll(List.of(
                MenteeInterest.builder().menteeProfile(mep2).industryInterest("Technology").build(),
                MenteeInterest.builder().menteeProfile(mep2).industryInterest("E-Commerce").build()
            ));
            mep2.getDesiredSkills().addAll(List.of(
                MenteeDesiredSkill.builder().menteeProfile(mep2).skillName("React").build(),
                MenteeDesiredSkill.builder().menteeProfile(mep2).skillName("Spring Boot").build()
            ));
            mep2.getCareerGoals().add(
                MenteeCareerGoal.builder().menteeProfile(mep2).goal("Switch career").build()
            );
            menteeProfileRepository.save(mep2);

            // ── Sessions ───────────────────────────────────────────
            Session s1 = sessionRepository.save(Session.builder()
                    .mentor(m1).mentee(mentee1)
                    .scheduledAt(LocalDateTime.now().plusDays(3))
                    .durationMinutes(60)
                    .agenda("Spring Boot best practices")
                    .status(Session.SessionStatus.CONFIRMED).build());

            Session s2 = sessionRepository.save(Session.builder()
                    .mentor(m1).mentee(mentee2)
                    .scheduledAt(LocalDateTime.now().minusDays(7))
                    .durationMinutes(45)
                    .agenda("Microservices design patterns")
                    .status(Session.SessionStatus.COMPLETED).build());

            // ── Reviews ────────────────────────────────────────────
            reviewRepository.save(Review.builder()
                    .session(s2).mentee(mentee2).mentor(m1)
                    .rating(5)
                    .comment("Priya explained microservices with amazing clarity!")
                    .anonymous(false).build());

            log.info("Sample data initialized successfully!");
        };
    }
}