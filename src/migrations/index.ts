import * as migration_20261204_080250_initial from './20261204_080250_initial';

export const migrations = [
  {
    up: migration_20261204_080250_initial.up,
    down: migration_20261204_080250_initial.down,
    name: '20261204_080250_initial'
  },
];
