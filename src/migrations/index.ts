import * as migration_20261204_080250_initial from './20261204_080250_initial';
import * as migration_20261204_082628_blob_storage_fields from './20261204_082628_blob_storage_fields';
import * as migration_20261204_091824_enfold_design from './20261204_091824_enfold_design';
import * as migration_20261204_143350_hero_text from './20261204_143350_hero_text';
import * as migration_20261204_172703_about_blocks from './20261204_172703_about_blocks';
import * as migration_20261205_004406_council_profiles from './20261205_004406_council_profiles';
import * as migration_20261205_055226_activities from './20261205_055226_activities';
import * as migration_20261205_151015_contact_block from './20261205_151015_contact_block';
import * as migration_20261205_153733_publications from './20261205_153733_publications';
import * as migration_20261205_154625_issue_cover from './20261205_154625_issue_cover';
import * as migration_20261205_172835_photo_albums from './20261205_172835_photo_albums';
import * as migration_20261206_035819_membership_block from './20261206_035819_membership_block';
import * as migration_20261210_045512_activities_collection from './20261210_045512_activities_collection';
import * as migration_20261210_045736_activities_contact_email from './20261210_045736_activities_contact_email';
import * as migration_20261210_050059_remove_post_activity_fields from './20261210_050059_remove_post_activity_fields';
import * as migration_20261215_091725_add_mcp_plugin from './20261215_091725_add_mcp_plugin';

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
    name: '20261204_091824_enfold_design',
  },
  {
    up: migration_20261204_143350_hero_text.up,
    down: migration_20261204_143350_hero_text.down,
    name: '20261204_143350_hero_text',
  },
  {
    up: migration_20261204_172703_about_blocks.up,
    down: migration_20261204_172703_about_blocks.down,
    name: '20261204_172703_about_blocks',
  },
  {
    up: migration_20261205_004406_council_profiles.up,
    down: migration_20261205_004406_council_profiles.down,
    name: '20261205_004406_council_profiles',
  },
  {
    up: migration_20261205_055226_activities.up,
    down: migration_20261205_055226_activities.down,
    name: '20261205_055226_activities',
  },
  {
    up: migration_20261205_151015_contact_block.up,
    down: migration_20261205_151015_contact_block.down,
    name: '20261205_151015_contact_block',
  },
  {
    up: migration_20261205_153733_publications.up,
    down: migration_20261205_153733_publications.down,
    name: '20261205_153733_publications',
  },
  {
    up: migration_20261205_154625_issue_cover.up,
    down: migration_20261205_154625_issue_cover.down,
    name: '20261205_154625_issue_cover',
  },
  {
    up: migration_20261205_172835_photo_albums.up,
    down: migration_20261205_172835_photo_albums.down,
    name: '20261205_172835_photo_albums',
  },
  {
    up: migration_20261206_035819_membership_block.up,
    down: migration_20261206_035819_membership_block.down,
    name: '20261206_035819_membership_block',
  },
  {
    up: migration_20261210_045512_activities_collection.up,
    down: migration_20261210_045512_activities_collection.down,
    name: '20261210_045512_activities_collection',
  },
  {
    up: migration_20261210_045736_activities_contact_email.up,
    down: migration_20261210_045736_activities_contact_email.down,
    name: '20261210_045736_activities_contact_email',
  },
  {
    up: migration_20261210_050059_remove_post_activity_fields.up,
    down: migration_20261210_050059_remove_post_activity_fields.down,
    name: '20261210_050059_remove_post_activity_fields',
  },
  {
    up: migration_20261215_091725_add_mcp_plugin.up,
    down: migration_20261215_091725_add_mcp_plugin.down,
    name: '20261215_091725_add_mcp_plugin'
  },
];
