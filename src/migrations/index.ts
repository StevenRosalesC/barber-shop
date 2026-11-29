import * as migration_20261129_000000_initial_schema from './20261129_000000_initial_schema';
import * as migration_20261129_000001_add_unique_appointment_slot from './20261129_000001_add_unique_appointment_slot';

export const migrations = [
  {
    up: migration_20261129_000000_initial_schema.up,
    down: migration_20261129_000000_initial_schema.down,
    name: '20261129_000000_initial_schema'
  },
  {
    up: migration_20261129_000001_add_unique_appointment_slot.up,
    down: migration_20261129_000001_add_unique_appointment_slot.down,
    name: '20261129_000001_add_unique_appointment_slot'
  },
];
