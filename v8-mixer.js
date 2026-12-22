(() => {
  'use strict';

  const mixer = document.querySelector('.candy-mixer');
  if (!mixer) return;

  const find = selector => mixer.querySelector(selector);
  const slots = [...mixer.querySelectorAll('[data-slot]')];
  const menu = find('#flavor-menu');
  const mixButton = find('#candy-mix');
  const result = find('#pairing-result');
  const help = find('#mixer-help');
  if (slots.length !== 2 || !menu || !mixButton || !result) return;

  // On-pack names and illustration colors. These are pairing ideas, not measurements.
  const flavors = [
    {id:'blue', name:'Blue Razz Splash', color:'#287bd7', pack:'Everyday', notes:['sweet','fruity','tart']},
    {id:'berry', name:'Strawberry Wave', color:'#ed4652', pack:'Everyday', notes:['sweet','fruity']},
    {id:'lime', name:'Fresh Lime Fizz', color:'#81b43c', pack:'Everyday', notes:['tart','fruity']},
    {id:'tropical', name:'Tropical Breeze', color:'#f7b927', pack:'Everyday', notes:['sweet','fruity','tropical']},
    {id:'mango', name:'Mango Fresca', color:'#f99b27', pack:'Tropical', notes:['sweet','fruity','tropical']},
    {id:'peach', name:'Peach Sunrise', color:'#f2a56e', pack:'Tropical', notes:['sweet','fruity']},
    {id:'lagoon', name:'Blue Lagoon', color:'#299bc7', pack:'Tropical', notes:['fruity','tropical']},
    {id:'island', name:'Island Rush', color:'#de4d73', pack:'Tropical', notes:['fruity','tropical']}
  ];
  const lookup = id => flavors.find(flavor => flavor.id === id);
  const selected = [null, null];
  let activeSlot = 0;
  let hasMix = false;

  const bottle = color => `<svg viewBox="0 0 32 66" aria-hidden="true"><path d="M11 3h10v5l-2 3v11l7 12v24q0 5-5 5H11q-5 0-5-5V34l7-12V11l-2-3Z" fill="${color}" stroke="#652e42" stroke-width="1.5"/><path d="M10 36h12M10 41h12M14 14v11l-4 10v18" fill="none" stroke="#fff9" stroke-width="2"/></svg>`;
  const complete = () => selected.every(Boolean);

  function helperText() {
    const current = activeSlot === 0 ? 'first' : 'second';
    if (hasMix) return `Your mix is ready. Swap a bottle to try another combo.`;
    if (complete()) return `Two bottles. One mix. Show yours below, or swap the ${current} bottle.`;
    return `Pick your ${current} bottle below${selected.some(Boolean) ? '.' : `, then your ${activeSlot === 0 ? 'second' : 'first'}.`}`;
  }

  function paint() {
    slots.forEach(button => {
      const index = Number(button.dataset.slot);
      const flavor = lookup(selected[index]);
      const label = index === 0 ? 'First bottle' : 'Second bottle';
      button.innerHTML = bottle(flavor ? flavor.color : '#f2d9ce') +
        `<span><small>${index + 1} / ${label}</small><strong>${flavor ? flavor.name : 'Pick your bottle'}</strong><em>${index === activeSlot ? 'Pick below ↓' : flavor ? 'Tap to swap' : 'Tap to pick'}</em></span>`;
      button.setAttribute('aria-pressed', String(index === activeSlot));
      button.setAttribute('aria-label', `${label}: ${flavor ? flavor.name : 'not chosen'}. ${index === activeSlot ? 'Picking this bottle below.' : 'Pick or swap this bottle.'}`);
      button.setAttribute('aria-controls', 'flavor-menu');
      button.setAttribute('aria-describedby', 'mixer-help');
    });

    menu.querySelectorAll('[data-flavor]').forEach(button => {
      const flavor = lookup(button.dataset.flavor);
      const positions = selected.map((id, index) => id === flavor.id ? index + 1 : null).filter(Boolean);
      // Pressed means the selected flavor in the active candy slot.
      button.setAttribute('aria-pressed', String(selected[activeSlot] === flavor.id));
      button.dataset.selected = positions.join('+');
      button.setAttribute('aria-label', `${flavor.name}, ${flavor.pack} pack${positions.length ? `. Bottle ${positions.join(' and ')}` : ''}`);
    });

    if (help) help.textContent = helperText();
    mixButton.disabled = !complete();
    mixButton.textContent = complete() ? 'Show my mix ↗' : 'Pick two bottles first';
  }

  function selectFlavor(id) {
    if (!lookup(id)) return;
    if (selected[activeSlot] !== id) {
      selected[activeSlot] = id;
      hasMix = false;
      result.hidden = true;
    }
    // Guide the first pair once. Later changes stay in the explicitly selected slot.
    const otherSlot = activeSlot === 0 ? 1 : 0;
    if (!selected[otherSlot]) activeSlot = otherSlot;
    paint();
  }

  ['Everyday', 'Tropical'].forEach(pack => {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = `${pack} pack`;
    group.append(legend);
    flavors.filter(flavor => flavor.pack === pack).forEach(flavor => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.flavor = flavor.id;
      button.innerHTML = bottle(flavor.color) + `<span>${flavor.name}</span>`;
      button.addEventListener('click', () => selectFlavor(flavor.id));
      group.append(button);
    });
    menu.append(group);
  });

  slots.forEach(button => button.addEventListener('click', () => {
    activeSlot = Number(button.dataset.slot);
    paint();
  }));

  function pairing(first, second) {
    const ids = [first.id, second.id];
    const notes = new Set([...first.notes, ...second.notes]);
    const name = first.id === second.id ? `Double ${first.name}` :
      ids.includes('mango') ? 'Mango soda escape' :
      ids.includes('lime') && ids.includes('berry') ? 'Strawberry lime light' :
      ids.includes('lime') ? 'A little lime time' :
      ids.includes('peach') ? 'Peach after hours' :
      ids.includes('blue') && ids.includes('berry') ? 'Berry good company' :
      ids.includes('lagoon') ? 'Blue hour' : 'Island daydream';
    const description = notes.has('tart') ? 'Bright fruit with a tangy little twist.' :
      notes.has('tropical') ? `${notes.has('sweet') ? 'A sweet, fruity' : 'A fruity'} pairing with a tropical mood.` :
      'A sweet little fruit-flavor duet.';
    return {name, description, notes};
  }

  mixButton.addEventListener('click', () => {
    if (!complete()) return;
    const [first, second] = selected.map(lookup);
    const mix = pairing(first, second);
    find('#pairing-name').textContent = mix.name;
    find('#pairing-description').textContent = `${first.name} + ${second.name}. ${mix.description}`;
    mixer.querySelectorAll('[data-note]').forEach(note => {
      const active = mix.notes.has(note.dataset.note);
      note.dataset.active = String(active);
      note.hidden = !active;
      note.removeAttribute('aria-label');
    });
    hasMix = true;
    result.hidden = false;
    paint();
  });

  paint();
})();
