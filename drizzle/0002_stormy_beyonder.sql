CREATE TABLE `settlement_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`from_family` text NOT NULL,
	`to_family` text NOT NULL,
	`amount` integer NOT NULL,
	`paid_at` integer NOT NULL
);
