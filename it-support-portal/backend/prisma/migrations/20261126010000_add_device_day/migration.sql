CREATE TABLE `DeviceDay` (`date` VARCHAR(191) NOT NULL, PRIMARY KEY (`date`)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT INTO `DeviceDay` (`date`) SELECT DISTINCT `date` FROM `DeviceRecord`;
