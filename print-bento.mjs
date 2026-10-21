const res = await fetch('https://www.thundersoft.com/');
const text = await res.text();
const start = text.indexOf('AquaClaw 超级融合 AI 智能体');
// Look for card titles around this area
const sub = text.slice(start - 800, start + 7000);
// Find all titles with h3
const h3s = [...sub.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map(m => m[1]);
console.log('Cards found in Bento Grid:');
console.log(h3s);

// Print the markup of the 8 cards
const cards = sub.split(/<(?:button|div)[^>]*bento-border-glow/);
console.log('\nCards count:', cards.length);
cards.slice(0, 8).forEach((c, i) => {
  console.log(`\n=== Card ${i} ===`);
  console.log(c.slice(0, 400));
});
