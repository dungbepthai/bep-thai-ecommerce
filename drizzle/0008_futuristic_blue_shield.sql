CREATE TABLE `crm_interactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`staffId` int NOT NULL,
	`type` enum('nhan_tin','goi_dien','gap_truc_tiep') NOT NULL DEFAULT 'nhan_tin',
	`content` text,
	`statusBefore` varchar(30),
	`statusAfter` varchar(30),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crm_interactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crm_leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`source` enum('ads','personal_channel','returning_customer') NOT NULL,
	`assignedStaffId` int NOT NULL,
	`status` enum('moi','dang_cham','da_bao_gia','chot','khong_chot','dai_han') NOT NULL DEFAULT 'moi',
	`orderValue` decimal(15,0),
	`nextFollowUpAt` timestamp,
	`lastInteractionAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crm_leads_id` PRIMARY KEY(`id`),
	CONSTRAINT `crm_leads_phone_unique` UNIQUE(`phone`)
);
--> statement-breakpoint
CREATE TABLE `crm_quick_replies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`content` varchar(255) NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crm_quick_replies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `staff` ADD `crmRole` enum('sale','quan_ly','ceo') DEFAULT 'sale' NOT NULL;--> statement-breakpoint
ALTER TABLE `staff` ADD `crmMinThreshold` decimal(15,0);--> statement-breakpoint
ALTER TABLE `staff` ADD `crmTargetThreshold` decimal(15,0);
