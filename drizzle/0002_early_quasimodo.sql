ALTER TABLE `products` ADD `video_urls` json DEFAULT ('[]');--> statement-breakpoint
ALTER TABLE `staff` ADD `username` varchar(100);--> statement-breakpoint
ALTER TABLE `staff` ADD `passwordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `staff` ADD CONSTRAINT `staff_username_unique` UNIQUE(`username`);