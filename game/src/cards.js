// ASHDECK card pool: 48 cards in three archetypes (ash-burn, block-thorns, thin combo).
// kind: atk | blk | skill | power. Numbers are real: dmg, block, draw, energy, ash scale.
export const CARDS = [
 // --- ash-burn archetype: damage grows as your deck burns ---
 {id:'char-cut',   name:'Char Cut',    cost:1, kind:'atk',   rarity:'common',   dmg:5,  ashDmg:4, icon:'⚔', text:'Deal 5. +1 per 4 ash.'},
 {id:'pyre-blade', name:'Pyre Blade',  cost:2, kind:'atk',   rarity:'uncommon', dmg:9,  ashDmg:2, icon:'🗡', text:'Deal 9. +1 per 2 ash.'},
 {id:'inferno',    name:'Inferno',     cost:3, kind:'atk',   rarity:'rare',     dmg:14, ashDmg:1, icon:'🔥', text:'Deal 14. +1 per ash.'},
 {id:'ember-jab',  name:'Ember Jab',   cost:0, kind:'atk',   rarity:'common',   dmg:3,  icon:'✦', text:'Deal 3.'},
 {id:'cinder-fan', name:'Cinder Fan',  cost:1, kind:'atk',   rarity:'common',   dmg:4,  hits:2, icon:'≋', text:'Deal 4 twice.'},
 {id:'ash-storm',  name:'Ash Storm',   cost:2, kind:'atk',   rarity:'uncommon', dmg:7,  draw:1, icon:'🌀', text:'Deal 7. Draw 1.'},
 {id:'funeral',    name:'Funeral Pyre',cost:2, kind:'power', rarity:'rare',     power:'pyre', icon:'♨', text:'Power: +1 dmg per 6 ash, all attacks.'},
 {id:'kindling',   name:'Kindling',    cost:1, kind:'skill', rarity:'common',   energy:2, icon:'🪵', text:'Gain 2 energy.'},
 {id:'smoke-step', name:'Smoke Step',  cost:1, kind:'skill', rarity:'common',   block:4, draw:1, icon:'💨', text:'Block 4. Draw 1.'},
 {id:'soot-veil',  name:'Soot Veil',   cost:1, kind:'blk',   rarity:'common',   block:6, icon:'🌫', text:'Block 6.'},
 {id:'burn-offer', name:'Burn Offering',cost:1,kind:'skill', rarity:'uncommon', burnSelf:2, energy:2, draw:2, icon:'🕯', text:'Burn 2 of your cards. +2 energy, draw 2.'},
 {id:'phoenix',    name:'Phoenix Ash', cost:3, kind:'skill', rarity:'rare',     restore:6, icon:'🦅', text:'Restore 6 burned cards.'},
 {id:'wildfire',   name:'Wildfire',    cost:2, kind:'atk',   rarity:'uncommon', dmg:6,  vuln:2, icon:'☄', text:'Deal 6. Vulnerable 2.'},
 {id:'coal-heart', name:'Coal Heart',  cost:1, kind:'power', rarity:'uncommon', power:'coal', icon:'♥', text:'Power: +2 block every turn.'},
 {id:'scorch',     name:'Scorch Mark', cost:1, kind:'skill', rarity:'common',   vuln:2, icon:'◎', text:'Vulnerable 2: +50% damage taken.'},
 {id:'last-ember', name:'Last Ember',  cost:1, kind:'atk',   rarity:'rare',     dmg:4,  thin:1, icon:'✺', text:'Deal 4, +1 per card under 20 deck.'},
 // --- block-thorns archetype ---
 {id:'ash-guard',  name:'Ash Guard',   cost:1, kind:'blk',   rarity:'common',   block:7,  icon:'🛡', text:'Block 7.'},
 {id:'soot-shield',name:'Soot Shield', cost:1, kind:'blk',   rarity:'common',   block:5,  thorns:2, icon:'⬟', text:'Block 5. Thorns 2.'},
 {id:'iron-bark',  name:'Iron Bark',   cost:2, kind:'blk',   rarity:'uncommon', block:13, icon:'🌲', text:'Block 13.'},
 {id:'thorn-wall', name:'Thorn Wall',  cost:2, kind:'power', rarity:'uncommon', power:'thorns', icon:'🌵', text:'Power: Thorns +3.'},
 {id:'bulwark',    name:'Bulwark',     cost:3, kind:'blk',   rarity:'rare',     block:20, draw:1, icon:'🏰', text:'Block 20. Draw 1.'},
 {id:'riposte',    name:'Riposte',     cost:1, kind:'atk',   rarity:'common',   dmg:4,  block:4, icon:'↩', text:'Deal 4. Block 4.'},
 {id:'mirror-ash', name:'Mirror Ash',  cost:2, kind:'skill', rarity:'rare',     mirror:1, icon:'🪞', text:'Deal damage equal to your block.'},
 {id:'stone-skin', name:'Stone Skin',  cost:1, kind:'power', rarity:'uncommon', power:'skin', icon:'🪨', text:'Power: block carries over, half kept.'},
 {id:'guard-stance',name:'Guard Stance',cost:0,kind:'blk',   rarity:'common',   block:3,  icon:'✋', text:'Block 3.'},
 {id:'thorn-lash', name:'Thorn Lash',  cost:1, kind:'atk',   rarity:'common',   dmg:5,  thorns:1, icon:'🌿', text:'Deal 5. Thorns +1.'},
 {id:'aegis',      name:'Aegis of Ash',cost:2, kind:'blk',   rarity:'rare',     block:10, restore:2, icon:'⚜', text:'Block 10. Restore 2 burned.'},
 {id:'counter',    name:'Counterfire', cost:1, kind:'skill', rarity:'uncommon', counter:1, icon:'⇄', text:'Next intent is halved, reflected.'},
 {id:'rooted',     name:'Rooted',      cost:1, kind:'blk',   rarity:'uncommon', block:8,  energy:1, icon:'⚓', text:'Block 8. +1 energy next turn.'},
 {id:'briar-crown',name:'Briar Crown', cost:2, kind:'power', rarity:'rare',     power:'crown', icon:'♛', text:'Power: Thorns +2, block +3/turn.'},
 {id:'sunder',     name:'Sunder',      cost:2, kind:'atk',   rarity:'uncommon', dmg:11, icon:'⚒', text:'Deal 11.'},
 {id:'ward',       name:'Ember Ward',  cost:1, kind:'blk',   rarity:'common',   block:6,  draw:1, icon:'🔆', text:'Block 6. Draw 1.'},
 // --- thin-deck combo archetype ---
 {id:'quick-cut',  name:'Quick Cut',   cost:0, kind:'atk',   rarity:'common',   dmg:4,  icon:'➤', text:'Deal 4.'},
 {id:'flurry',     name:'Flurry',      cost:1, kind:'atk',   rarity:'common',   dmg:3,  hits:3, icon:'≫', text:'Deal 3 three times.'},
 {id:'second-wind',name:'Second Wind', cost:1, kind:'skill', rarity:'common',   draw:3, icon:'🍃', text:'Draw 3.'},
 {id:'focus',      name:'Focus',       cost:1, kind:'power', rarity:'uncommon', power:'str', icon:'◆', text:'Power: Strength +2.'},
 {id:'adrenal',    name:'Adrenaline',  cost:0, kind:'skill', rarity:'uncommon', energy:1, draw:1, icon:'⚡', text:'+1 energy. Draw 1.'},
 {id:'razor-thin', name:'Razor Thin',  cost:2, kind:'atk',   rarity:'rare',     dmg:8,  thin:2, icon:'✂', text:'Deal 8, +2 per card under 20 deck.'},
 {id:'recycle',    name:'Recycle',     cost:1, kind:'skill', rarity:'uncommon', recycle:3, icon:'♻', text:'Shuffle 3 discard back. Draw 1.'},
 {id:'echo',       name:'Echo Strike', cost:2, kind:'atk',   rarity:'rare',     dmg:9,  echo:1, icon:'◉', text:'Deal 9. Replay last attack free.'},
 {id:'sleight',    name:'Sleight',     cost:0, kind:'skill', rarity:'common',   draw:2, icon:'🃏', text:'Draw 2.'},
 {id:'momentum',   name:'Momentum',    cost:1, kind:'power', rarity:'uncommon', power:'mom', icon:'➰', text:'Power: every 4th card +1 energy.'},
 {id:'paper-cut',  name:'Paper Cut',   cost:0, kind:'atk',   rarity:'common',   dmg:2,  draw:1, icon:'✉', text:'Deal 2. Draw 1.'},
 {id:'grand-finale',name:'Grand Finale',cost:3,kind:'atk',   rarity:'rare',     dmg:18, icon:'🎆', text:'Deal 18.'},
 {id:'trim',       name:'Trim the Fat',cost:1, kind:'skill', rarity:'uncommon', trim:1, draw:2, icon:'🪒', text:'Burn 1 weakest card. Draw 2.'},
 {id:'glass-knife',name:'Glass Knife', cost:2, kind:'atk',   rarity:'uncommon', dmg:13, burnSelf:1, icon:'🔪', text:'Deal 13. Burn 1 of your cards.'},
 {id:'perfect-form',name:'Perfect Form',cost:2,kind:'power', rarity:'rare',     power:'form', icon:'✧', text:'Power: attacks +3, draw +1/turn.'},
 {id:'mend',       name:'Mend the Deck',cost:2,kind:'skill', rarity:'uncommon', restore:4, block:4, icon:'🧵', text:'Restore 4 burned. Block 4.'},
];
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
// Starting 30-card deck: the deck IS your health bar.
export const STARTER = [
 'char-cut','char-cut','char-cut','ember-jab','ember-jab','cinder-fan','quick-cut','quick-cut',
 'ash-guard','ash-guard','ash-guard','soot-shield','soot-shield','soot-veil','guard-stance','smoke-step',
 'kindling','scorch','riposte','thorn-lash','paper-cut','sleight','ash-storm','ward','rooted',
 'second-wind','flurry','sunder','iron-bark','mend',
];
export const RELICS = [
 {id:'ec', name:'Ember Compass', icon:'🧭', text:'Every 10th card: +1 energy'},
 {id:'am', name:'Ash Magnet',    icon:'🧲', text:'Ash power +1'},
 {id:'gw', name:'Glass Ward',    icon:'🔮', text:'Start fights +6 block'},
 {id:'tb', name:'Thorn Belt',    icon:'🌵', text:'Thorns +2 always'},
 {id:'pk', name:'Phoenix Key',   icon:'🗝', text:'Restore 3 after bosses'},
 {id:'gd', name:'Gold Tooth',    icon:'🦷', text:'+30% gold'},
 {id:'bs', name:'Blood Siphon',  icon:'🩸', text:'Kill: restore 1 burned'},
 {id:'st', name:'Storm Cell',    icon:'🔋', text:'+1 energy floor 1 of acts'},
 {id:'mp', name:'Map Fragment',  icon:'🗺', text:'See 2 rooms ahead'},
 {id:'an', name:'Anvil Charm',   icon:'⚒', text:'Forge upgrades +1 more'},
 {id:'fe', name:'Feather Boots', icon:'🪶', text:'Draw 6 first turn'},
 {id:'cr', name:'Crown of Cinders',icon:'👑',text:'Boss damage +25%'},
];
export const ENEMIES = [
 {name:'Cinder Imp',      hp:34,  intent:[6,8,7],    hue:'#e4572e', shape:'imp'},
 {name:'Soot Hound',      hp:44,  intent:[8,10,6],   hue:'#8d6e63', shape:'hound'},
 {name:'Ash Wraith',      hp:52,  intent:[9,7,12],   hue:'#7e57c2', shape:'wraith'},
 {name:'Furnace Knight',  hp:88,  intent:[14,10,16], hue:'#d81b60', shape:'knight', boss:true},
 {name:'Thorn Revenant',  hp:74,  intent:[11,13,9],  hue:'#2e7d32', shape:'wraith'},
 {name:'Magma Brute',     hp:96,  intent:[15,11,13], hue:'#ef6c00', shape:'brute'},
 {name:'Glass Serpent',   hp:82,  intent:[12,16,10], hue:'#00838f', shape:'serpent'},
 {name:'Kiln Golem',      hp:128, intent:[17,13,19], hue:'#6d4c41', shape:'brute', boss:true},
 {name:'Pyre Herald',     hp:104, intent:[15,18,12], hue:'#ad1457', shape:'wraith'},
 {name:'Obsidian Stag',   hp:118, intent:[18,14,16], hue:'#37474f', shape:'hound'},
 {name:'Crown Eater',     hp:142, intent:[19,15,22], hue:'#4527a0', shape:'serpent'},
 {name:'THE FIRST FIRE',  hp:196, intent:[22,17,26], hue:'#ff3d00', shape:'knight', boss:true},
];
export const ROOM_KINDS = ['fight','elite','shop','boss','fight','rest','elite','boss','shop','fight','elite','boss'];
export const ROOM_ICON = {fight:'⚔',elite:'★',shop:'🛒',rest:'🔥',boss:'👑',event:'?'};
export const ROOM_NAME = {fight:'FIGHT',elite:'ELITE',shop:'SHOP',rest:'FORGE',boss:'BOSS',event:'EVENT'};
