import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alternates } from './alternates.ts';
import { localePath } from './config.ts';

test('alternates builds canonical, every locale and x-default for a path', () => {
  assert.deepEqual(alternates('es', '/projects'), {
    canonical: '/es/projects',
    languages: {
      en: '/projects',
      es: '/es/projects',
      'x-default': '/projects',
    },
  });
  assert.equal(alternates('en').canonical, '/');
  assert.equal(alternates('es').canonical, '/es');
});

test('localePath leaves English unprefixed and keeps hashes on the home page', () => {
  assert.equal(localePath('en', '#contact'), '/#contact');
  assert.equal(localePath('es', '#contact'), '/es#contact');
  assert.equal(localePath('en', '/writing/a'), '/writing/a');
  assert.equal(localePath('es', '/writing/a'), '/es/writing/a');
});
