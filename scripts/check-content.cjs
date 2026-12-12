const fs = require('fs');
const assert = require('node:assert/strict');
const data = JSON.parse(fs.readFileSync('public/data/portfolio.json', 'utf8'));
assert(data.profile.name && data.contact.email, 'Profile and email are required');
assert.equal(new Set(data.projects.map(p => p.id)).size, data.projects.length, 'Project ids must be unique');
for (const project of data.projects) {
  for (const field of ['id','title','category','summary','description']) assert.equal(typeof project[field], 'string', `${project.id}: missing ${field}`);
  assert(project.tags.length > 0, `${project.id}: tags are required`);
  for (const field of ['url','github']) if (project[field]) assert.equal(new URL(project[field]).protocol, 'https:');
}
assert(fs.existsSync(`public${data.profile.photo}`), 'Missing portrait');
assert(data.profile.professionalSummary && data.profile.achievements.length, 'Digital CV content is required');
console.log(`Content valid: ${data.projects.length} projects; portrait and digital CV available.`);
