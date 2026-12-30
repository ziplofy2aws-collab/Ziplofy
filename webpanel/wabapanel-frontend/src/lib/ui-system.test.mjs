import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import postcss from 'postcss';
import { avatarInitials, avatarPalette } from '../app/client/chat/inbox-avatar.ts';

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), 'utf8');
const css = read('../app/codiic-system.css');
const palette = postcss.parse(read('../app/client/dashboard-themes.css'));
const buttons = read('../app/client/dashboard-buttons.css');
const luminance = rgb => rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((sum,v,i) => sum + v * [.2126,.7152,.0722][i],0);

test('shared design-system CSS parses and is imported by root', () => {
  assert.ok(postcss.parse(css));
  assert.match(read('../app/layout.tsx'), /import ['"]\.\/codiic-system\.css['"]/);
  for (const selector of ['.codiic-field', '.codiic-dialog', '.codiic-table', '.codiic-tab', '.codiic-toast', '.codiic-skeleton', '.codiic-badge']) assert.ok(css.includes(selector), selector);
  assert.match(css, /prefers-reduced-motion/);
});

test('all shipped dashboard primary button palettes have at least 4.5:1 white text contrast', () => {
  const amount = Number(buttons.match(/--cb-fill:\s*color-mix\(in srgb, var\(--dt-accent\) (\d+)%, black\)/)?.[1]) / 100;
  assert.ok(amount > 0 && amount <= 1);
  let checked = 0;
  palette.walkRules(rule => {
    if (!/^body\[data-dashboard-theme(?:="[^"]+")?\]$/.test(rule.selector)) return;
    rule.walkDecls('--dt-accent', decl => {
      if (!/^#[a-f\d]{6}$/i.test(decl.value)) return;
      const rgb = [1,3,5].map(i=>parseInt(decl.value.slice(i,i+2),16)*amount);
      assert.ok(1.05 / (luminance(rgb) + .05) >= 4.5, rule.selector);
      checked++;
    });
  });
  assert.ok(checked >= 9);
});

test('avatar initials are safe for empty, multilingual and multi-word names', () => {
  assert.equal(avatarInitials('  '), '?');
  assert.equal(avatarInitials('Rehan Suman'), 'RS');
  assert.equal(avatarInitials('A'), 'A');
  assert.ok(avatarInitials('राहुल कुमार').length > 0);
  assert.deepEqual(avatarPalette('contact-7'), avatarPalette('contact-7'));
});