-- CreateTable
CREATE TABLE `academic_events` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `eventType` ENUM('INTERNAL_TEST', 'PRACTICAL', 'SEMESTER_EXAM', 'ASSIGNMENT', 'PROJECT_SUBMISSION', 'VIVA', 'WORKSHOP', 'OTHER') NOT NULL,
    `department` ENUM('CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA') NOT NULL,
    `semester` ENUM('SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8') NOT NULL,
    `subject` VARCHAR(191) NULL,
    `section` VARCHAR(191) NULL,
    `scheduledAt` DATETIME(3) NOT NULL,
    `endTime` DATETIME(3) NULL,
    `venue` VARCHAR(191) NULL,
    `duration` INTEGER NULL,
    `instructions` TEXT NULL,
    `syllabus` TEXT NULL,
    `maxMarks` INTEGER NULL,
    `createdById` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `academic_events_department_semester_idx`(`department`, `semester`),
    INDEX `academic_events_scheduledAt_idx`(`scheduledAt`),
    INDEX `academic_events_eventType_idx`(`eventType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `study_materials` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `filePath` VARCHAR(191) NOT NULL,
    `fileType` VARCHAR(191) NOT NULL,
    `fileSize` INTEGER NOT NULL,
    `department` ENUM('CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA') NOT NULL,
    `semester` ENUM('SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8') NOT NULL,
    `subject` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NULL,
    `uploadedById` VARCHAR(191) NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `downloads` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `study_materials_department_semester_idx`(`department`, `semester`),
    INDEX `study_materials_subject_idx`(`subject`),
    INDEX `study_materials_uploadedById_idx`(`uploadedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `documents` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `category` ENUM('ID_PROOF', 'CERTIFICATE', 'MARKSHEET', 'PHOTO', 'SCHOLARSHIP_DOC', 'INTERNSHIP_DOC', 'OTHER') NOT NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `filePath` VARCHAR(191) NOT NULL,
    `fileType` VARCHAR(191) NOT NULL,
    `fileSize` INTEGER NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `documents_userId_idx`(`userId`),
    INDEX `documents_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fee_transactions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `feeStructureId` VARCHAR(191) NULL,
    `transactionId` VARCHAR(191) NULL,
    `receiptNumber` VARCHAR(191) NULL,
    `amountPaid` DECIMAL(10, 2) NOT NULL,
    `paymentMode` ENUM('CASH', 'ONLINE', 'CHEQUE', 'DD', 'UPI') NOT NULL,
    `status` ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `feeCategory` VARCHAR(191) NOT NULL,
    `academicYear` VARCHAR(191) NOT NULL,
    `semester` ENUM('SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8') NOT NULL,
    `remarks` TEXT NULL,
    `paidAt` DATETIME(3) NULL,
    `verifiedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `fee_transactions_transactionId_key`(`transactionId`),
    UNIQUE INDEX `fee_transactions_receiptNumber_key`(`receiptNumber`),
    INDEX `fee_transactions_userId_idx`(`userId`),
    INDEX `fee_transactions_status_idx`(`status`),
    INDEX `fee_transactions_academicYear_idx`(`academicYear`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `faq_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `question` TEXT NOT NULL,
    `answer` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `keywords` TEXT NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `faq_entries_category_idx`(`category`),
    INDEX `faq_entries_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `academic_events` ADD CONSTRAINT `academic_events_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `study_materials` ADD CONSTRAINT `study_materials_uploadedById_fkey` FOREIGN KEY (`uploadedById`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `documents` ADD CONSTRAINT `documents_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_transactions` ADD CONSTRAINT `fee_transactions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_transactions` ADD CONSTRAINT `fee_transactions_feeStructureId_fkey` FOREIGN KEY (`feeStructureId`) REFERENCES `fee_structures`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_transactions` ADD CONSTRAINT `fee_transactions_verifiedById_fkey` FOREIGN KEY (`verifiedById`) REFERENCES `staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
