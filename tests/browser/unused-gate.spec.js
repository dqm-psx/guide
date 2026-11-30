const {test,expect} = require('@playwright/test');
let url;
test.beforeAll(async () => {url=await (await import('../helpers/modes')).startGuideServer();});
test.afterAll(async () => {await (await import('../helpers/modes')).stopGuideServer();});

test('restored gate notice preserves the entrance hunt and labels original records',async ({page})=>{
  await page.goto(url+'#field-guide?kind=location&game=dqm1');
  const directory=page.locator('#guide-directory');
  await expect(directory.getByRole('heading',{name:'Restored in Enhanced',exact:true})).toBeVisible();
  await expect(directory.locator('.town-gates a[href*="location-hidden-gate"]')).toHaveCount(0);
  await directory.locator('a[href*="entry=location-hidden-gate"]').click();
  await expect(page.locator('.article-lead')).toContainText('restored in Enhanced v1.0.75');
  await expect(page.locator('.article-lead')).toContainText('entrance is left for you to discover');
  await expect(page.locator('#location-encounters h3')).toHaveText('Original encounter records');
  await expect(page.locator('#location-encounters tbody tr')).toHaveCount(4);
  await expect(page.locator('.gate-generation')).toContainText('49F');
  await expect(page.locator('.gate-generation')).toContainText('50F');
  await expect(page.locator('.gate-generation')).toContainText('39F');
  await expect(page.locator('.location-map-section[data-map-role="final"]')).toHaveAccessibleName(/^Original final area/);
  await expect(page.locator('.location-map-section[data-map-role="entrance"]')).toHaveCount(0);
  await page.locator('#guide-article a[href*="entry=boss-darkdrium"]').first().click();
  await expect(page.locator('.article-lead')).toContainText('Enhanced v1.0.75');
  await expect(page.locator('.character-dialogue')).toBeVisible();
});

test('atlas labels original records separately from the Enhanced restoration',async ({page})=>{
  await page.goto(url+'#atlas?tab=encounters&area=terry-122&q=Hidden');
  await expect(page.locator('#atlas-detail')).toContainText('Original encounter records');
  await expect(page.locator('#atlas-index a[aria-current="true"]')).toContainText('restored in Enhanced');
  await page.locator('#atlas-pool').selectOption('terry-125');
  await expect(page.locator('#atlas-detail')).toContainText('entrance is left for you to discover');
  await page.goto(url+'#atlas?map=map-101-0&q=Nameless');
  await expect(page.locator('#atlas-detail .atlas-caption')).toContainText('restored in Enhanced');
  await expect(page.locator('#atlas-index a[aria-current="true"]')).toContainText('restored in Enhanced');
});

test('Terry’s postgame chapter mentions restoration without entrance directions',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('dqm-guide-story-spoilers','show'));
  await page.goto(url+'#field-guide?kind=story&game=dqm1&entry=story-terry-postgame');
  const chapter=page.locator('.walk-part').filter({has:page.locator('#story-terry-postgame')});
  await expect(chapter).toContainText('Watabou');
  await expect(chapter).toContainText('Enhanced v1.0.75');
  await expect(chapter).toContainText('entrance is left for you to discover');
  await expect(chapter.locator('a[href*="map-101-0"]').first()).toBeVisible();
  await expect(chapter.locator('a[href*="entry=boss-darkdrium"]').first()).toBeVisible();
  await expect(chapter.locator('a[href*="entry=location-hidden-gate"]').first()).toBeVisible();
  await expect(chapter.locator('a[href*="location-sleep-gate"]').first()).toBeVisible();
});

test('monster profiles and hunting results never recommend the unused gate',async ({page})=>{
  await page.goto(url+'#monster?id=21');
  await expect(page.locator('#monster-locations')).toBeVisible();
  await expect(page.locator('#monster-locations')).not.toContainText('Hidden Gate');
  await page.goto(url+'#field-guide?q=monster');
  await expect(page.locator('#guide-directory')).toBeVisible();
  const expected=await page.evaluate(()=>{
    const monster=GUIDE_REFERENCE.species[21];
    const playable=monster.locations.find(row=>row.game==='terry' && row.availability!=='unused');
    // Encounter source order must not promote retained data into a route.
    monster.locations.sort((a,b)=>Number(b.availability==='unused')-Number(a.availability==='unused'));
    return {name:monster.display_name,context:playable.context_id};
  });
  await page.getByLabel('Search the guide').fill('find '+expected.name+' as terry');
  const result=page.locator('.guide-row').filter({hasText:expected.name}).first();
  await expect(result).toHaveAttribute('href',new RegExp('area=terry-'+expected.context+'(?:&|$)'));
  await expect(result).not.toContainText('Hidden Gate');
});
