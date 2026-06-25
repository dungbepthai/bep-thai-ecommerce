ALTER TABLE `customers` ADD `password_hash` varchar(255);--> statement-breakpoint
ALTER TABLE `vouchers` ADD `productIds` json DEFAULT ('[]');