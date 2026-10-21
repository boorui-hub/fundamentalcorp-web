import {test} from 'node:test'
import assert from 'node:assert/strict'
import {classifyAttribution,attributionSchema} from '../lib/attribution'
test('search, social, paid tags, click markers and unclassified campaigns are distinct',()=>{for(const [input,channel,source] of [
 [{referrer:'https://www.google.com/search?q=secret'},'organic_search','google'],
 [{referrer:'https://www.linkedin.com/feed/'},'organic_social','linkedin'],
 [{utmSource:'LinkedIn',utmMedium:'paid_social',utmCampaign:'ufs'},'paid_social','linkedin'],
 [{utmSource:'google',utmMedium:'cpc'},'paid_search','google'],
 [{clickType:'gclid'},'paid_search','google'],
 [{clickType:'msclkid'},'paid_search','bing'],
 [{utmSource:'linkedin'},'campaign','linkedin'],
 [{referrer:'https://google.com.evil.example/a'},'referral','google.com.evil.example'],
 [{referrer:'https://partners.example/a'},'referral','partners.example'],
 [{},'direct_unknown','direct'],
 [{referrer:'https://site.example/products'},'direct_unknown','direct']
 ] as const){const result=classifyAttribution(input,'https://site.example');assert.equal(result.channel,channel);assert.equal(result.source,source)}})
test('attribution strips sensitive query/credentials and does not treat social click markers as paid proof',()=>{const r=classifyAttribution({referrer:'https://user:pass@linkedin.com/feed?token=secret#x',landingPath:'/products?email=a#b'});assert.equal(r.referrer,'https://linkedin.com/feed');assert.equal(r.landingPath,'/products');assert.equal(attributionSchema.safeParse({clickType:'fbclid'}).success,false);assert.equal(classifyAttribution({utmMedium:'email',utmSource:'newsletter'}).channel,'email');assert.equal(classifyAttribution({referrer:'javascript:alert(1)'}).channel,'direct_unknown')})
