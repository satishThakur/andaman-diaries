CREATE TABLE `expense_audit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`expense_id` text NOT NULL,
	`action` text NOT NULL,
	`changed_at` integer NOT NULL,
	`before_json` text,
	`after_json` text
);
--> statement-breakpoint
CREATE TRIGGER expense_audit_after_insert AFTER INSERT ON expenses
BEGIN
  INSERT INTO expense_audit (expense_id, action, changed_at, before_json, after_json)
  VALUES (NEW.id, 'add', CAST(strftime('%s','now') AS INTEGER)*1000 + CAST(substr(strftime('%f','now'),4,3) AS INTEGER),
    NULL, json_object('id',NEW.id,'name',NEW.name,'amount',NEW.amount,'description',NEW.description,'createdAt',NEW.created_at));
END;
--> statement-breakpoint
CREATE TRIGGER expense_audit_after_update AFTER UPDATE ON expenses
WHEN OLD.name IS NOT NEW.name OR OLD.amount IS NOT NEW.amount OR OLD.description IS NOT NEW.description OR OLD.created_at IS NOT NEW.created_at
BEGIN
  INSERT INTO expense_audit (expense_id, action, changed_at, before_json, after_json)
  VALUES (NEW.id, 'edit', CAST(strftime('%s','now') AS INTEGER)*1000 + CAST(substr(strftime('%f','now'),4,3) AS INTEGER),
    json_object('id',OLD.id,'name',OLD.name,'amount',OLD.amount,'description',OLD.description,'createdAt',OLD.created_at),
    json_object('id',NEW.id,'name',NEW.name,'amount',NEW.amount,'description',NEW.description,'createdAt',NEW.created_at));
END;
--> statement-breakpoint
CREATE TRIGGER expense_audit_after_delete AFTER DELETE ON expenses
BEGIN
  INSERT INTO expense_audit (expense_id, action, changed_at, before_json, after_json)
  VALUES (OLD.id, 'delete', CAST(strftime('%s','now') AS INTEGER)*1000 + CAST(substr(strftime('%f','now'),4,3) AS INTEGER),
    json_object('id',OLD.id,'name',OLD.name,'amount',OLD.amount,'description',OLD.description,'createdAt',OLD.created_at), NULL);
END;
