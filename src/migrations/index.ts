import * as migration_20261129_000000_initial_schema from './20261129_000000_initial_schema';
import * as migration_20261129_000001_add_unique_appointment_slot from './20261129_000001_add_unique_appointment_slot';
import * as migration_20261205_060021_sync_business_info_seo_loyalty_privacy from './20261205_060021_sync_business_info_seo_loyalty_privacy';

export const migrations = [
  {
    up: migration_20261129_000000_initial_schema.up,
    down: migration_20261129_000000_initial_schema.down,
    name: '20261129_000000_initial_schema',
  },
  {
    up: migration_20261129_000001_add_unique_appointment_slot.up,
    down: migration_20261129_000001_add_unique_appointment_slot.down,
    name: '20261129_000001_add_unique_appointment_slot',
  },
  {
    up: migration_20261205_060021_sync_business_info_seo_loyalty_privacy.up,
    down: migration_20261205_060021_sync_business_info_seo_loyalty_privacy.down,
    name: '20261205_060021_sync_business_info_seo_loyalty_privacy'
  },
];
