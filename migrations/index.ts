import * as migration_20260916_124917_initial_schema from './20260916_124917_initial_schema';
import * as migration_20260921_055306_visitor_metadata from './20260921_055306_visitor_metadata';
import * as migration_20260921_062128_registration_approval from './20260921_062128_registration_approval';
import * as migration_20260925_211200_product_publishing from './20260925_211200_product_publishing';
import * as migration_20260926_095000_attribution from './20260926_095000_attribution';
import * as migration_20260926_163000_hero_media from './20260926_163000_hero_media';
import * as migration_20260927_060000_business from './20260927_060000_business';
import * as migration_20260927_063000_content_completion from './20260927_063000_content_completion';
import * as migration_20260927_120000_site_builder from './20260927_120000_site_builder';
import * as migration_20260928_133000_chip_atlas from './20260928_133000_chip_atlas';
import * as migration_20261129_161516 from './20261129_161516';

export const migrations = [
  {
    up: migration_20260916_124917_initial_schema.up,
    down: migration_20260916_124917_initial_schema.down,
    name: '20260916_124917_initial_schema',
  },
  {
    up: migration_20260921_055306_visitor_metadata.up,
    down: migration_20260921_055306_visitor_metadata.down,
    name: '20260921_055306_visitor_metadata',
  },
  {
    up: migration_20260921_062128_registration_approval.up,
    down: migration_20260921_062128_registration_approval.down,
    name: '20260921_062128_registration_approval',
  },
  {
    up: migration_20260925_211200_product_publishing.up,
    down: migration_20260925_211200_product_publishing.down,
    name: '20260925_211200_product_publishing',
  },
  {
    up: migration_20260926_095000_attribution.up,
    down: migration_20260926_095000_attribution.down,
    name: '20260926_095000_attribution',
  },
  {
    up: migration_20260926_163000_hero_media.up,
    down: migration_20260926_163000_hero_media.down,
    name: '20260926_163000_hero_media',
  },
  {
    up: migration_20260927_060000_business.up,
    down: migration_20260927_060000_business.down,
    name: '20260927_060000_business',
  },
  {
    up: migration_20260927_063000_content_completion.up,
    down: migration_20260927_063000_content_completion.down,
    name: '20260927_063000_content_completion',
  },
  {
    up: migration_20260927_120000_site_builder.up,
    down: migration_20260927_120000_site_builder.down,
    name: '20260927_120000_site_builder',
  },
  {
    up: migration_20260928_133000_chip_atlas.up,
    down: migration_20260928_133000_chip_atlas.down,
    name: '20260928_133000_chip_atlas',
  },
  {
    up: migration_20261129_161516.up,
    down: migration_20261129_161516.down,
    name: '20261129_161516'
  },
];
