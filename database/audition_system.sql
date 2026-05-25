-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 25, 2026 at 05:19 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `etheatro_audition`
--

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` int(11) NOT NULL,
  `message` text NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `announcements`
--

INSERT INTO `announcements` (`id`, `message`, `created_by`, `created_at`) VALUES
(4, 'Functional na atong website hehehehe', 4, '2026-05-25 02:35:14');

-- --------------------------------------------------------

--
-- Table structure for table `auditionees`
--

CREATE TABLE `auditionees` (
  `id` int(11) NOT NULL,
  `school_id` varchar(50) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `middle_initial` char(1) DEFAULT NULL,
  `last_name` varchar(100) NOT NULL,
  `year_level` varchar(20) NOT NULL,
  `department` varchar(50) NOT NULL,
  `talent` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('student','admin') NOT NULL DEFAULT 'student',
  `status` enum('Pending','Ready to Audition','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  `audition_date` datetime DEFAULT NULL,
  `feedback` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `auditionees`
--

INSERT INTO `auditionees` (`id`, `school_id`, `first_name`, `middle_initial`, `last_name`, `year_level`, `department`, `talent`, `email`, `password`, `role`, `status`, `audition_date`, `feedback`, `created_at`, `updated_at`) VALUES
(4, '2023301428', 'Danpaul', 'S', 'Bolando', '3rd Year', 'BSIT', 'Admin', 'bolando@gmail.com', '$2y$10$vTytx/L6vzUnJBO0aBRWZueJALd7Ez2lAB5y3XpK41jO61rgUV7YC', 'admin', 'Pending', NULL, NULL, '2026-05-25 02:27:33', '2026-05-25 02:32:33'),
(5, '2023300083', 'Errol', '', 'Dionson', '3rd Year', 'BSIT', 'Singing', 'dionsonerrol2@gmail.com', '$2y$10$YJ1cEQXXtq1bsanDT1IsGe8xebtMdjDPAaRxca1B9qMlFN6QjXwHa', 'student', 'Pending', NULL, NULL, '2026-05-25 02:31:03', '2026-05-25 02:31:03');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `auditionee_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `type` enum('status_update','announcement','schedule') NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `auditionee_id`, `message`, `type`, `is_read`, `created_at`) VALUES
(1, 5, 'Functional na atong website hehehehe', 'announcement', 1, '2026-05-25 02:35:14');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `auditionees`
--
ALTER TABLE `auditionees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `school_id` (`school_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `auditionee_id` (`auditionee_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `auditionees`
--
ALTER TABLE `auditionees`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `announcements`
--
ALTER TABLE `announcements`
  ADD CONSTRAINT `announcements_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `auditionees` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`auditionee_id`) REFERENCES `auditionees` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
