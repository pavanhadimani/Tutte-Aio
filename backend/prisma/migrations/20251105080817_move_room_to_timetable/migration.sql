/*
  Warnings:

  - You are about to drop the column `room` on the `subjects` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `subjects` DROP COLUMN `room`;

-- AlterTable
ALTER TABLE `timetable` ADD COLUMN `room` VARCHAR(191) NULL;
