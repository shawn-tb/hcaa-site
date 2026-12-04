import * as migration_20261204_080250_initial from './20261204_080250_initial';
import * as migration_20261204_082628_blob_storage_fields from './20261204_082628_blob_storage_fields';
import * as migration_20261204_091824_enfold_design from './20261204_091824_enfold_design';

export const migrations = [
  {
    up: migration_20261204_080250_initial.up,
    down: migration_20261204_080250_initial.down,
    name: '20261204_080250_initial',
  },
  {
    up: migration_20261204_082628_blob_storage_fields.up,
    down: migration_20261204_082628_blob_storage_fields.down,
    name: '20261204_082628_blob_storage_fields',
  },
  {
    up: migration_20261204_091824_enfold_design.up,
    down: migration_20261204_091824_enfold_design.down,
    name: '20261204_091824_enfold_design'
  },
];
