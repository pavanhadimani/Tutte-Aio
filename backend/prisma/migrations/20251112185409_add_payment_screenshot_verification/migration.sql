-- AlterTable
ALTER TABLE `fee_transactions` ADD COLUMN `paymentScreenshot` VARCHAR(191) NULL,
    ADD COLUMN `upiTransactionId` VARCHAR(191) NULL,
    ADD COLUMN `verificationRemarks` TEXT NULL,
    ADD COLUMN `verificationStatus` ENUM('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    ADD COLUMN `verifiedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `fee_transactions_verificationStatus_idx` ON `fee_transactions`(`verificationStatus`);
