ALTER TABLE schedules ADD COLUMN long_squeeze_seconds INTEGER NOT NULL DEFAULT 10;
ALTER TABLE schedules ADD COLUMN long_relax_seconds INTEGER NOT NULL DEFAULT 4;
ALTER TABLE schedules ADD COLUMN long_reps INTEGER NOT NULL DEFAULT 10;
ALTER TABLE schedules ADD COLUMN long_sets INTEGER NOT NULL DEFAULT 3;
ALTER TABLE schedules ADD COLUMN long_rest_seconds INTEGER NOT NULL DEFAULT 30;
ALTER TABLE schedules ADD COLUMN short_reps INTEGER NOT NULL DEFAULT 10;

UPDATE schedules SET
  long_squeeze_seconds = squeeze_seconds,
  long_relax_seconds = relax_seconds,
  long_reps = reps,
  long_sets = sets,
  long_rest_seconds = rest_seconds,
  short_reps = reps;

ALTER TABLE schedules DROP COLUMN squeeze_seconds;
ALTER TABLE schedules DROP COLUMN relax_seconds;
ALTER TABLE schedules DROP COLUMN reps;
ALTER TABLE schedules DROP COLUMN sets;
ALTER TABLE schedules DROP COLUMN rest_seconds;
