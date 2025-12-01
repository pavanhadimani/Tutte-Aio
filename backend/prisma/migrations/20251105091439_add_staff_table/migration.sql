/*
  Warnings:

  - You are about to drop the column `password` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `users` table. All the data in the column will be lost.
  - Made the column `usn` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `department` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `semester` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `noc_approvals` DROP FOREIGN KEY `noc_approvals_approverId_fkey`;

-- DropIndex
DROP INDEX `users_role_idx` ON `users`;

-- AlterTable
ALTER TABLE `audit_logs` ADD COLUMN `staffId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `users` DROP COLUMN `password`,
    DROP COLUMN `role`,
    MODIFY `usn` VARCHAR(191) NOT NULL,
    MODIFY `department` ENUM('CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA') NOT NULL,
    MODIFY `semester` ENUM('SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8') NOT NULL;

-- CreateTable
CREATE TABLE `staff` (
    `id` VARCHAR(191) NOT NULL,
    `staffId` VARCHAR(191) NOT NULL,
    `collegeEmail` VARCHAR(191) NOT NULL,
    `phoneNumber` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `role` ENUM('STUDENT', 'LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION', 'ADMIN', 'FACULTY', 'STAFF') NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `department` ENUM('CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA') NULL,
    `designation` VARCHAR(191) NULL,
    `isEmailVerified` BOOLEAN NOT NULL DEFAULT false,
    `isPhoneVerified` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `lastLoginAt` DATETIME(3) NULL,

    UNIQUE INDEX `staff_staffId_key`(`staffId`),
    UNIQUE INDEX `staff_collegeEmail_key`(`collegeEmail`),
    UNIQUE INDEX `staff_phoneNumber_key`(`phoneNumber`),
    INDEX `staff_collegeEmail_idx`(`collegeEmail`),
    INDEX `staff_staffId_idx`(`staffId`),
    INDEX `staff_role_idx`(`role`),
    INDEX `staff_department_idx`(`department`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `audit_logs_staffId_idx` ON `audit_logs`(`staffId`);

-- CreateIndex
CREATE INDEX `users_department_semester_idx` ON `users`(`department`, `semester`);

-- AddForeignKey
ALTER TABLE `noc_approvals` ADD CONSTRAINT `noc_approvals_approverId_fkey` FOREIGN KEY (`approverId`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_staffId_fkey` FOREIGN KEY (`staffId`) REFERENCES `staff`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
