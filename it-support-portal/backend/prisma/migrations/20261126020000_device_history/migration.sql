CREATE TABLE `DeviceHistory` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `recordId` INTEGER NOT NULL,
  `date` VARCHAR(191) NOT NULL,
  `action` VARCHAR(191) NOT NULL,
  `before` TEXT NULL,
  `after` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `DeviceHistory_date_id_idx`(`date`, `id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
