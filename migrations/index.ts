import * as chipAtlas from './20260928_133000_chip_atlas';
import * as siteBuilder from './20260927_120000_site_builder';
import * as contentCompletion from './20260927_063000_content_completion';
import * as business from './20260927_060000_business';
import * as attribution from './20260926_095000_attribution';
import * as heroMedia from './20260926_163000_hero_media';
import * as publishing from './20260925_211200_product_publishing';
import * as migration_20260916_124917_initial_schema from './20260916_124917_initial_schema';
import * as migration_20260921_055306_visitor_metadata from './20260921_055306_visitor_metadata';
import * as migration_20260921_062128_registration_approval from './20260921_062128_registration_approval';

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
    name: '20260921_062128_registration_approval'
  },
 {up:publishing.up,down:publishing.down,name:'20260925_211200_product_publishing'},
 {up:attribution.up,down:attribution.down,name:'20260926_095000_attribution'},
 {up:heroMedia.up,down:heroMedia.down,name:'20260926_163000_hero_media'},
 {up:business.up,down:business.down,name:'20260927_060000_business'},
 {up:contentCompletion.up,down:contentCompletion.down,name:'20260927_063000_content_completion'},
 {up:siteBuilder.up,down:siteBuilder.down,name:'20260927_120000_site_builder'},
 {up:chipAtlas.up,down:chipAtlas.down,name:'20260928_133000_chip_atlas'},
];



