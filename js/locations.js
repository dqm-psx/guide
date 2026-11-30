/* Campaign location indexes. Gate names and floors come from the same PSX
   encounter records as the atlas. Map IDs select stops along the story route. */
(() => {
  'use strict';
  const sideGates = [
    ['bazaar',10,12,'quest-fire-at-the-bazaar','Give the cook a fire-making monster'],
    ['well',19,22,'quest-the-well-professor-s-experiment','Give the professor a monster with a lightning skill'],
    ['farm',31,34], ['arena-left',45,49],
    ['medal',60,64,'quest-medal-gate','Turn in 13 Tiny Medals'],
    ['library',75,79,'quest-open-the-library-s-inner-room','Register 100 species'],
    ['bazaar-edge',110,113,'quest-summon-entertainment-at-the-bazaar','After the tournament, bring a monster with Summon'],
    ['arena-right',114,117],
    ['stubborn-old-man',118,121,'quest-show-the-golden-slime','After the tournament, show a Golden Slime'],
    ['hidden',122,125]
  ];
  const worldStops = [
    ['greatlog','quest-save-greatlog-the-first-keys',['14-0','16-7','15-0','21-35']],
    ['desert-world','quest-save-greatlog-the-first-keys',['23-0','22-0','22-2','102-0','24-0']],
    ['water-world','quest-win-the-pirate-key',['25-0','27-0','25-2','29-1','30-0','28-0']],
    ['ice-world','quest-find-the-ice-key',['34-0','36-0','33-0','37-0','31-0','40-0','32-0']],
    ['sky-world','quest-sky-shield-and-flight',['44-0','46-0','49-0','50-0','45-0','42-0','43-0']],
    ['world-between-worlds','story-sky-demon-lord',['52-2']]
  ];
  const familyGates = ['extinction','manipulation','ambition','sleep','domination','destruction'];
  const sideId = slug => 'location-'+slug+'-gate';
  const unverifiedEntrances = new Set((globalThis.GATE_ENTRANCES?.unmapped || []).map(row=>row.location));
  // These leads repeat the dedicated arena, map or encounter sections.
  const redundantGateLeads = new Set(['townsperson-s','guardian','memory','peace','courage',
    'strength','joy','wisdom','happiness','judgment','mirror','farm','arena-left','arena-right'].map(sideId));
  function leadFor(row) {
    if (!isGate(row)) return row.summary || '';
    if (row.availability==='unused') return row.summary;
    if (redundantGateLeads.has(row.id)) return '';
    if (familyGates.some(slug=>sideId(slug)===row.id)) return 'Available after the Starry Night Tournament.';
    if (unverifiedEntrances.has(row.id)) return 'An entrance for this gate has not been verified.';
    if (['location-confusion-gate','location-temptation-gate'].includes(row.id)) return row.summary.split('. ').slice(1).join('. ');
    return row.summary || '';
  }

  // These ten gate encounter groups have no separate story chapter.
  // Give them the same searchable, shareable floor-by-floor articles as the
  // arena gates, reusing the unlock quest when its requirements are known.
  const encounters = new Map();
  for (const monster of GUIDE_REFERENCE.species) {
    for (const area of monster.locations || []) {
      if (area.game!=='terry' || area.kind!=='wild') continue;
      if (!encounters.has(area.context_id)) encounters.set(area.context_id,{name:area.name,aliases:area.aliases || [],levels:[]});
      encounters.get(area.context_id).levels.push(...area.levels);
    }
  }
  for (const [slug,start,end,questId] of sideGates) {
    const {name,aliases}=encounters.get(start);
    const contexts=Array.from({length:end-start+1},(_,i)=>start+i);
    const levels=contexts.flatMap(id=>encounters.get(id).levels);
    const levelRange='Lv. '+Math.min(...levels)+'–'+Math.max(...levels);
    const quest=WORLD_GUIDE.entries.find(row=>row.id===questId);
    const id=sideId(slug);
    const unused=globalThis.GATE_GENERATION?.entries[id]?.availability==='unused';
    const restored=id==='location-hidden-gate';
    WORLD_GUIDE.entries.push({id,kind:'location',game:'dqm1',campaigns:['terry'],title:name,aliases,region:'GreatTree',
      ...(unused ? {availability:'unused'} : {}),
      ...(restored ? {restoredIn:'Enhanced v1.0.75',sections:[
        {id:'hidden-gate-background',title:'The mystery of the unused Game Boy gate',paragraphs:[
          'The mystery goes back to the original Game Boy adventure. Its cartridge contains an unused 99-floor gate, inaccessible through ordinary play. Players using cheat codes could explore it all the way down, only to find an empty boss chamber. AJackson’s strategy guide noted that the room resembled the place where Darkdrium was fought in Dragon Quest VI, and listed him as its possible intended boss. That connection remains an inference; the original developers’ complete plan is unknown.',
          'Darkdrium was obtainable in the Game Boy game through breeding DeathMore’s final form with Watabou. The unused gate hinted at another possibility: meeting him at the end of a dungeon of his own.'
        ],sources:[
          {label:'AJackson’s Game Boy strategy guide',url:'https://gamefaqs.gamespot.com/gbc/197155-dragon-warrior-monsters/faqs/6849'},
          {label:'Game Boy Darkdrium breeding',url:'https://dqm.mtwildwood.net/dwm/monsters/darkdrium/'}
        ]},
        {id:'hidden-gate-playstation',title:'What survives on PlayStation',paragraphs:[
          'Hidden Gate is a 50-floor dungeon left unfinished in the Japanese PlayStation game, with its own terrain, monsters and a final chamber called Nameless Place. Alongside the unfinished dungeon are the final room, character sprites and dialogue written specifically for Darkdrium’s encounter. His introduction and challenge were already on the Japanese disc, in a part of Terry’s adventure that ordinary play could not reach.'
        ],sources:[
          {label:'Hidden Gate FAQ',url:'https://dqm-psx.github.io/#hidden-gate'}
        ]},
        {id:'hidden-gate-restoration',title:'What Enhanced restores',paragraphs:[
          'Available since v1.0.75, Enhanced makes that journey playable and puts Darkdrium at its end. The restoration preserves the surviving maps and dialogue while supplying the missing entrance, event connections and a new boss encounter. Those finishing touches are the patch’s own work, rather than a claim to reproduce the original developers’ unknown plan.',
          'We’ve actually hidden it. Good luck finding it!'
        ],sources:[
          {label:'Hidden Gate FAQ',url:'https://dqm-psx.github.io/#hidden-gate'},
          {label:'v1.0.75 release notes',url:'https://github.com/dqm-psx/patch/releases/tag/v1.0.75'}
        ]}
      ]} : {}),
      summary:restored ? 'The Hidden Gate is restored in Enhanced v1.0.75. Its entrance is left for you to discover.' : unused ? 'Unused content retained in the original Japanese game and the English patch. There is no normal entrance or working boss event; this is not a gate you can unlock.' :
        unverifiedEntrances.has(id) ? 'An entrance for this gate has not been verified. Its recorded wild monsters are '+levelRange+'.' :
        quest?.summary || 'Wild monsters in this gate are '+levelRange+'.',levelRange,
      related:unused ? ['boss-darkdrium'] : quest ? [quest.id] : [],
      details:restored ? ['The original Japanese game and Translation only retain the unused version. The tables and map describe the original unused data, not a walkthrough for the restored dungeon.'] : unused ? ['Nameless Place retains Darkdrium’s dialogue, but its event script is empty.'] : [], spoiler:unused ? 'ending' : quest?.spoiler || 'story',
      source_ids:quest?.source_ids || []});
    FIELD_ROUTES.routes[id]={encounters:{terry:contexts}};
  }

  // Boss articles use stable gate/species identities. This also preserves the
  // separate choices and return visits in gates with more than one boss.
  for (const boss of WORLD_GUIDE.entries.filter(row=>row.kind==='boss' && row.gate_id)) {
    FIELD_ROUTES.routes[boss.id]={gate:boss.gate_id,maps:boss.map_ids || []};
    const generation=globalThis.GATE_GENERATION?.entries[boss.gate_id];
    for (const record of generation?.bosses || (generation?.boss ? [generation.boss] : [])) {
      if (boss.species_ids.includes(record.species)) record.entry=boss.id;
    }
  }

  function render(game,{byId,routes,escape,entryLink,mapLink,hidden,adventures}) {
    const compact = items => '<ul class="place-links">'+items.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
    const heading = label => game ? '<h3>'+label+'</h3>' : '<h4>'+label+'</h4>';
    function terry() {
      const rankRow=(label,ids)=>'<div><dt>'+label+'</dt><dd>'+compact(ids.map(id=>entryLink(id)))+'</dd></div>';
      const stages = ['story-terry-early-arena','story-terry-anger','story-terry-upper-arena'].flatMap(id=>routes[id].stages);
      const ranks=stages.map(stage=>{
        const rank=stage.arena.split('-').at(-1).toUpperCase();
        return rankRow(entryLink(stage.arena,'Win Class '+rank),stage.gates);
      });
      const families=familyGates.map(slug=>{
        const row=byId.get(sideId(slug));
        const note=row.summary.replace(/^Third basement floor, /i,'').replace(';',' ·').replace(/ monsters\.$/, '');
        return '<li>'+entryLink(row.id)+(hidden(row) ? '' : '<small>'+escape(note)+'</small>')+'</li>';
      });
      const aroundTown=sideGates.filter(([slug])=>!unverifiedEntrances.has(sideId(slug))).map(([slug,,,questId,condition])=>{
        const row=byId.get(sideId(slug));
        const entrance=globalThis.GATE_ENTRANCES?.entries[row.id]?.[0];
        const info=questId ? entryLink(questId,condition) : entrance ? 'Entrance: '+mapLink(entrance.map) : '';
        return '<li>'+entryLink(row.id)+(hidden(row) ? '' : '<small>'+info+'</small>')+'</li>';
      });
      const extraGates=[...unverifiedEntrances].filter(id=>byId.has(id));
      const extraSections=[['Restored in Enhanced',row=>row.restoredIn],
        ['Unused content',row=>!row.restoredIn && row.availability==='unused'],
        ['Unverified entrance',row=>!row.restoredIn && row.availability!=='unused']].map(([label,include])=>{
        const ids=extraGates.filter(id=>include(byId.get(id)));
        return ids.length ? heading(label)+compact(ids.map(id=>entryLink(id))) : '';
      }).join('');
      return heading('Home and GreatTree')+compact([entryLink('location-terry-home'),mapLink('map-6-0')+' · Town map and rooms'])+
        heading('Travelers’ Gate Chamber')+'<dl class="gate-ranks">'+rankRow('First assignment',['location-departure-gate'])+ranks.join('')+'</dl>'+
        heading('Gates around GreatTree')+'<ul class="town-gates">'+aroundTown.join('')+'</ul>'+
        heading('Postgame · Gate Chamber B3')+'<ul class="family-gates">'+families.join('')+'</ul>'+
        extraSections;
    }
    function siblings() {
      return worldStops.map(([slug,keyQuest,stops])=>{
        const row=byId.get('location-'+slug);
        const firstChapter=row.related.find(id=>id.startsWith('story-'));
        const name=heading(entryLink(row.id));
        if (hidden(row)) return '<section class="world-stop">'+name+'</section>';
        const keySource=byId.get(keyQuest);
        const key=hidden(keySource) ? escape(row.key) : entryLink(keyQuest,row.key);
        return '<section class="world-stop">'+name+'<p>'+key+' · '+entryLink(firstChapter,'Walkthrough')+'</p>'+
          compact(stops.map(id=>mapLink('map-'+id)))+'</section>';
      }).join('')+heading('Other magic keys')+compact(['field-generated-keys','quest-talking-pot-key','story-greatlog-postgame'].map(id=>entryLink(id)));
    }
    const sections=[];
    for (const [campaign,body,noun] of [['dqm1',terry,'gates'],['dqm2',siblings,'worlds']]) {
      if (game && game!==campaign) continue;
      const title=game ? '' : '<h3>'+escape(adventures[campaign])+'’s '+noun+'</h3>';
      sections.push('<section class="campaign-places">'+title+body()+'</section>');
    }
    return sections.join('');
  }
  function isGate(row) {
    return row?.kind === 'location' && row.game === 'dqm1' &&
      Boolean(globalThis.GATE_GENERATION?.entries?.[row.id]);
  }
  function navigation(active,escape,backLink='') {
    const links=[['all','#field-guide?kind=location','Overview'],
      ['dqm1','#field-guide?kind=location&game=dqm1','Terry’s gates'],
      ['dqm2','#field-guide?kind=location&game=dqm2','Cobi & Tara’s worlds'],
      ['maps','#atlas','All maps'],['encounters','#atlas?tab=encounters','Wild encounters']];
    return '<nav class="places-nav" aria-label="Locations and maps">'+backLink+links.map(([key,href,label])=>
      '<a href="'+escape(href)+'"'+(['maps','encounters'].includes(key)?' data-atlas-tab="'+key+'"':'')+
      (active===key?' aria-current="page"':'')+'>'+escape(label)+'</a>').join('')+'</nav>';
  }
  globalThis.DQMLocations={render,navigation,leadFor,isGate};
})();
