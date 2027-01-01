import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 for (const width of [320,390,768,900,1440]){
  const page=await browser.newPage({viewport:{width,height:850}});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8080/');
  await page.getByText('Explore now').click();
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' overflow '+page.url());
  await fit();
  await page.locator('.filters [data-id="Tribe"]').click();
  await page.getByText('14 of 99 catalog entries').waitFor();
  await page.locator('.people-row[data-id="judahites"]').click();
  await page.getByText('Families in Numbers 26').waitFor();
  await fit();
  await page.locator('nav a[href="#lineage"]').click();
  for(const id of ['jacob','joktan','manasseh-hepherites']){
    await page.selectOption('#lineage-select',id);
    await fit();
    assert.ok(await page.locator('.family-tree').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await page.locator('nav a[href="#atlas"]').click();
  await page.locator('#map-select').selectOption('judahites');
  await page.getByLabel('Zoom in').click();
  const controls=await page.locator('.map-bar select,.map-bar button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().bottom));
  assert.ok(Math.max(...controls)-Math.min(...controls)<2);
  await fit();
  await page.locator('nav a[href="#scripture"]').click();
  await page.locator('#book').selectOption({label:'Numbers'});
  assert.equal(await page.locator('.verse').count(),6);
  await page.getByText('Next ›').click();
  await fit();
  await page.locator('nav a[href="#compare"]').click();
  await page.getByRole('heading',{name:'Isaac',exact:true}).waitFor();
  await fit();
  await page.locator('#settings').click();
  await page.selectOption('#theme-select','dark');
  await page.getByText('Terms of Service').click();
  await page.getByText('Back to More').click();
  await page.getByText('About Ethnos Atlas').click();
  await fit();
  assert.deepEqual(errors,[]);
  console.log('Passed at',width);
  await page.close();
 }
} finally {await browser.close();}
