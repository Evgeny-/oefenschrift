import fs from 'node:fs/promises';

// Word lists: the sidebar leads to the index, a list pages through its hundreds without a
// new data request, search finds Dutch, inflected and English words, the self-check hides
// English until asked, marked words make up My list, search recovers from a failed load,
// and a phone-width list has no sideways scroll.
const origin = process.env.TEST_ORIGIN;
const ws = new WebSocket(`ws://127.0.0.1:${process.env.FIREFOX_BIDI_PORT}/session`);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
let next = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  message.type === 'error'
    ? request.reject(Error(JSON.stringify(message)))
    : request.resolve(message.result);
};
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
await send('session.new', { capabilities: { alwaysMatch: { acceptInsecureCerts: false } } });
const { userContext } = await send('browser.createUserContext');
const { context } = await send('browsingContext.create', { type: 'tab', userContext });
async function evaluate(expression) {
  const result = await send('script.evaluate', {
    expression,
    target: { context },
    awaitPromise: true,
  });
  if (result.type === 'exception') throw Error(JSON.stringify(result));
  return result.result?.value;
}
async function shot(name) {
  await evaluate('document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,250)))');
  const result = await send('browsingContext.captureScreenshot', { context });
  await fs.writeFile(`tmp/words-preview/${name}.png`, Buffer.from(result.data, 'base64'));
}
async function wait(expression) {
  try {
    await evaluate(
      `new Promise((resolve,reject)=>{const end=Date.now()+10000;const poll=()=>(${expression})?resolve(true):Date.now()>end?reject(Error('timeout')):setTimeout(poll,40);poll();})`,
    );
  } catch (error) {
    await shot('failure').catch(() => {});
    const state = await evaluate(
      `JSON.stringify({url:location.href,h1:document.querySelector('main h1')?.textContent,status:document.querySelector('.words-status')?.textContent})`,
    );
    throw Error(`Not reached: ${expression}\nState: ${state}`, { cause: error });
  }
}
async function navigate(path) {
  await send('browsingContext.navigate', { context, url: origin + path, wait: 'complete' });
  await wait(`document.querySelector('.app-shell[data-hydrated]')`);
}
async function click(selector) {
  await wait(
    `document.querySelector(${JSON.stringify(selector)})&&!document.querySelector(${JSON.stringify(selector)}).disabled`,
  );
  const point = JSON.parse(
    await evaluate(
      `JSON.stringify((()=>{const el=document.querySelector(${JSON.stringify(selector)});el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})())`,
    ),
  );
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'pointer',
        id: 'words-mouse',
        parameters: { pointerType: 'mouse' },
        actions: [
          { type: 'pointerMove', ...point, origin: 'viewport' },
          { type: 'pointerDown', button: 0 },
          { type: 'pointerUp', button: 0 },
        ],
      },
    ],
  });
}
// Marks an element found by a script so click() can address it by selector.
async function target(expression) {
  await wait(expression);
  await evaluate(
    `document.querySelector('[data-target]')?.removeAttribute('data-target');(${expression}).dataset.target='1';true`,
  );
  return '[data-target="1"]';
}
async function press(value) {
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'key',
        id: 'words-keyboard',
        actions: [
          { type: 'keyDown', value },
          { type: 'keyUp', value },
        ],
      },
    ],
  });
}
async function type(selector, text) {
  await click(selector);
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).select();true`);
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'key',
        id: 'words-keyboard',
        actions: [...text].flatMap((value) => [
          { type: 'keyDown', value },
          { type: 'keyUp', value },
        ]),
      },
    ],
  });
}
async function check(expression, label) {
  if (!(await evaluate(expression))) throw Error(label);
  console.log('  ✓ ' + label);
}
const rows = `[...document.querySelectorAll('.word-row')]`;
const saved = `JSON.parse(localStorage.getItem('oefenschrift.words.v1')||'null')`;

try {
  await fs.mkdir('tmp/words-preview', { recursive: true });
  await send('browsingContext.setViewport', { context, viewport: { width: 1280, height: 900 } });
  await navigate('/a2/reading');
  await click('.utility-nav [data-page=words]');
  await wait(`location.pathname==='/words'&&document.querySelector('.words-groups')`);
  await check(
    `document.querySelector('.utility-nav [data-page=words]').getAttribute('aria-current')==='page'&&document.querySelectorAll('.words-groups .words-group').length>=20`,
    'The sidebar opens the index of word lists',
  );
  await shot('index');

  await click('.words-top');
  await wait(
    `location.pathname==='/words/top'&&document.querySelectorAll('.word-row').length===100`,
  );
  await check(
    `${rows}[0].querySelector('.word-rank').textContent==='1'&&${rows}[99].querySelector('.word-rank').textContent==='100'&&document.querySelectorAll('.words-pages')[0].children.length===10&&document.querySelector('.toolbar .back')?.getAttribute('href')==='/words'`,
    'The ranked list shows its first hundred with ten parts and a way back',
  );
  await evaluate(`performance.clearResourceTimings();true`);
  await click(
    await target(
      `[...document.querySelectorAll('.words-pages a')].find(a=>a.textContent==='201–300')`,
    ),
  );
  await wait(
    `location.search==='?page=3'&&document.querySelector('.word-rank')?.textContent==='201'`,
  );
  await check(
    `performance.getEntriesByType('resource').filter(e=>/\\.data(\\?|$)/.test(e.name)).every(e=>e.name.includes('_routes=')&&!e.name.includes('study'))&&document.querySelector('.words-pages a[aria-current=page]').textContent==='201–300'`,
    'A new hundred comes from the list already loaded',
  );

  await type('.words-controls input[type=search]', 'huis');
  await wait(`${rows}.length>0&&${rows}.every(r=>r.textContent.includes('huis'))`);
  await check(
    `!document.querySelector('.word-rank')&&!document.querySelector('.words-pages')`,
    'Searching a list shows every match at once',
  );

  // An empty My list is one line and a way to the most common words, without controls.
  await navigate('/words/my-list');
  await wait(`document.querySelector('.words-empty')`);
  await check(
    `document.querySelector('.words-controls').hidden&&!document.querySelector('.words-sources')&&document.querySelector('.words-empty a').getAttribute('href')==='/words/top'`,
    'An empty My list explains the bookmark and links to the most common words',
  );

  await navigate('/words/top');
  const first = await evaluate(`${rows}[3].dataset.word`);
  await click(`.word-row[data-word="${first}"] .word-mark`);
  await wait(
    `document.querySelector('.word-row[data-word="${first}"] .word-mark[aria-pressed=true]')`,
  );
  await check(
    `${saved}.marked.includes(${JSON.stringify(first)})`,
    'Marking a word keeps it in this browser',
  );
  await click('.words-toggles .toggle');
  await wait(`document.querySelectorAll('.word-reveal').length===100`);
  await check(
    `!document.querySelector('.word-example-en')&&!document.querySelector('.word-note')&&${saved}.hideEnglish===true`,
    'Hide English hides every translation and note',
  );
  await click('.word-row:nth-child(2) .word-reveal');
  await wait(`document.querySelectorAll('.word-reveal').length===99`);
  await check(
    `document.querySelector('.word-row:nth-child(2) .word-example-en')&&!document.querySelector('.word-row:nth-child(1) .word-example-en')`,
    'One row reveals its English on request',
  );
  await click('.words-toggles .toggle');
  await wait(`!document.querySelector('.word-reveal')`);

  // My list holds the marked word and keeps it in place when it is unmarked.
  await navigate('/words/my-list');
  await wait(`${rows}.length===1`);
  await check(
    `${rows}[0].dataset.word===${JSON.stringify(first)}`,
    'My list shows the marked word',
  );
  await click('.word-mark');
  await wait(`document.querySelector('.word-mark[aria-pressed=false]')`);
  await check(
    `${rows}.length===1&&${saved}.marked.length===0`,
    'Unmarking keeps the row until the list is opened again',
  );

  // The start page offers the word lists under the subjects.
  await navigate('/');
  await wait(`document.querySelectorAll('.home-words a').length===3`);
  await check(
    `[...document.querySelectorAll('.home-words a')].map((a)=>a.getAttribute('href')).join()==='/words/practice,/words/top,/words'&&[...document.querySelectorAll('.home-words img')].every((img)=>img.getAttribute('alt')==='')`,
    'The start page links to practice, the most common words and the theme lists',
  );

  // Practice: the index card opens the choice (recovering from a failed load), a round
  // turns cards with Space and the number keys, a miss comes back at the end of the round
  // and every answer is kept in this browser.
  await navigate('/words');
  await evaluate(
    `window.__fetch=window.fetch;window.fetch=(url,...rest)=>String(url).includes('/api/words')?Promise.reject(new TypeError('offline')):window.__fetch(url,...rest);true`,
  );
  await click('.words-practise');
  await wait(
    `location.pathname==='/words/practice'&&document.querySelector('.words-status button')`,
  );
  await evaluate(`window.fetch=window.__fetch;true`);
  await click('.words-status button');
  await wait(`document.querySelectorAll('.words-groups .words-group').length>15`);
  await check(
    `[...document.querySelectorAll('.words-group')].some(a=>a.getAttribute('href')==='/words/practice?list=a2'&&a.querySelector('.practice-yours'))`,
    'The practice choice recovers from a failed load and marks the learner’s level',
  );
  // Rounds are shuffled; a random source that keeps the list's order pins the cards here
  // (tests/word-practice.test.ts covers the shuffle itself).
  await navigate('/words/irregular-verbs');
  // The anonymous events a round sends are kept here to be checked after two answers.
  await evaluate(
    `window.__random=Math.random;Math.random=()=>0.9999999;window.__events=[];window.__fetch=window.fetch;window.fetch=(url,init)=>{if(String(url).includes('/api/events'))window.__events.push(...JSON.parse(init.body).events);return window.__fetch(url,init)};true`,
  );
  await click('.words-practise-list');
  await wait(`location.search==='?list=irregular-verbs'&&document.querySelector('.practice-show')`);
  await evaluate(`Math.random=window.__random;true`);
  await check(
    `document.querySelector('.practice-word').textContent==='zijn'&&document.querySelector('.practice-type').textContent==='werkwoord'&&document.querySelector('.practice-progress').textContent.startsWith('1 / 20')`,
    'A list’s practice is a round of twenty, naming the kind of a word spelled twice',
  );
  await check(
    `document.querySelector('.back').getAttribute('href').endsWith('/words/practice')&&document.querySelector('.back').textContent.includes('Terug naar oefenen')`,
    'A round goes back to the practice choice, not to the word lists',
  );
  await evaluate(`document.activeElement.blur();true`);
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'key',
        id: 'keyboard',
        actions: [
          { type: 'keyDown', value: ' ' },
          { type: 'keyUp', value: ' ' },
        ],
      },
    ],
  });
  await wait(`document.querySelector('.practice-answer')`);
  await check(
    `document.querySelector('.practice-answer').textContent.includes('to be')&&document.querySelector('.practice-answer').textContent.includes('ik ben · jij bent · hij is')`,
    'Space turns the card to the meaning and the present tense',
  );
  await check(
    `[...document.querySelectorAll('.practice-rating button .key-hint')].map((hint)=>hint.textContent).join()==='1,2,3'`,
    'each rating button carries its key, as the exercise buttons do',
  );
  await send('input.performActions', {
    context,
    actions: [
      {
        type: 'key',
        id: 'keyboard',
        actions: [
          { type: 'keyDown', value: '1' },
          { type: 'keyUp', value: '1' },
        ],
      },
    ],
  });
  await wait(`document.querySelector('.practice-word')?.textContent==='hebben'`);
  await check(
    `${saved}.cards.zijn.again===true&&${saved}.cards.zijn.misses===1&&document.querySelector('.practice-progress').textContent.startsWith('2 / 20')`,
    'Again keeps the miss without growing the count of the round',
  );
  await click('.practice-show');
  await click('.practice-rating .primary');
  await wait(`document.querySelector('.practice-word')?.textContent==='kunnen'`);
  await check(
    `${saved}.cards.hebben.step===2&&!${saved}.cards.hebben.again&&${saved}.cards.hebben.first===${saved}.cards.zijn.first`,
    'Got it on a new word spaces it out from the second step, three days',
  );
  await wait(`window.__events.filter((e)=>e.kind==='word').length===2`);
  await check(
    `JSON.stringify(window.__events.filter((e)=>e.kind==='word').map((e)=>[e.item,e.mode,e.selected,e.list,e.level]))===JSON.stringify([['zijn','nl-en','again','irregular-verbs','A2'],['hebben','nl-en','good','irregular-verbs','A2']])`,
    'Each answer sends one anonymous event: the word, the way, the answer and the list',
  );
  await navigate('/words/practice');
  await wait(`document.querySelector('.practice-stats')`);
  await check(
    `document.querySelector('.practice-stats').textContent.includes('2')&&[...document.querySelectorAll('.words-card')].find(a=>a.getAttribute('href')==='/words/practice?list=mistakes').textContent.includes('1 woord')&&document.querySelector('.practice-hardest').textContent.includes('zijn')`,
    'The choice shows the practice so far, the mistake and the hardest word',
  );
  await check(
    `document.querySelector('.words-card').getAttribute('href')==='/words/practice?list=my-practice'&&document.querySelector('.words-card').textContent.includes('Woorden oefenen')&&document.querySelector('.words-card').textContent.includes('Nieuwe A2-woorden')`,
    'Woorden oefenen (My practice) comes first and offers new words of the learner’s level',
  );
  await click('.words-card[href="/words/practice?list=my-practice"]');
  await wait(`document.querySelector('.practice-show')`);
  await check(
    `document.querySelector('main h1').textContent==='Woorden oefenen'&&document.querySelector('.practice-mode-name').textContent==='Mix · Nederlands → Engels'&&document.querySelector('.practice-progress').textContent==='1 / 8'`,
    'My practice starts a mixed round at once, with the 10 new cards of a day less the 2 answered',
  );
  // The sidebar starts the same round in one click from anywhere.
  await navigate('/reading');
  await click('.utility-nav [data-page="word-practice"]');
  await wait(`location.search==='?list=my-practice'&&document.querySelector('.practice-show')`);
  await check(
    `document.querySelector('.utility-nav [data-page="word-practice"]').getAttribute('aria-current')==='page'&&!document.querySelector('.utility-nav [data-page=words]').hasAttribute('aria-current')&&document.querySelector('main h1').textContent==='Woorden oefenen'`,
    'The sidebar’s Woorden oefenen starts a round at once and is marked as the current page',
  );
  await click('[data-page="progress"]');
  await wait(`document.querySelector('.progress-words .progress-subjects')`);
  await check(
    `document.querySelector('.progress-words .practice-stats').textContent.includes('2 geoefend')&&document.querySelector('.progress-words .practice-stats').textContent.includes('1 fouten')&&document.querySelectorAll('.progress-words .word-bar').length===3&&document.querySelector('.progress-words .word-bar').getAttribute('aria-label').startsWith('A1-woorden: 2 geoefend, 0 geleerd, van ')`,
    'Voortgang shows the word practice, and each level bar counts practised words before any is learned',
  );

  // The other two modes keep their own cards. English → Dutch shows the English with the kind
  // of word and the Dutch on the back, with any word of exactly the same English. A missed
  // word comes back after the round under its own count. De or het takes D and H: a right
  // answer goes straight on, a wrong one shows the article and waits.
  await navigate('/words/practice');
  await evaluate(`window.__about=document.querySelector('.heading p').textContent;true`);
  await click('.practice-modes [data-choice="en-nl"]');
  await wait(
    `location.search==='?mode=en-nl'&&[...document.querySelectorAll('.practice-stats strong')].map((n)=>n.textContent).join()==='0,0,0'`,
  );
  await check(
    `[...document.querySelectorAll('.words-group')].every(a=>a.getAttribute('href').endsWith('mode=en-nl'))&&document.querySelector('.heading p').textContent===window.__about&&document.querySelector('.practice-modes [data-choice="de-het"]').textContent==='De of het'`,
    'English → Dutch keeps its mode in every link, the same description and its own figures',
  );
  // My list is read when the page loads; a pinned random source keeps its order in the round.
  await evaluate(
    `(()=>{const p=${saved};p.marked=['dokter','huis'];localStorage.setItem('oefenschrift.words.v1',JSON.stringify(p));return true})()`,
  );
  await navigate('/words/practice?mode=en-nl');
  await evaluate(`window.__random=Math.random;Math.random=()=>0.9999999;true`);
  await click('.words-card[href$="list=my-list&mode=en-nl"]');
  await wait(`document.querySelector('.practice-word')?.textContent==='doctor'`);
  await evaluate(`Math.random=window.__random;document.activeElement.blur();true`);
  await check(
    `document.querySelector('.practice-word').lang==='en'&&document.querySelector('.practice-type').textContent==='zelfstandig naamwoord'&&document.querySelector('.practice-mode-name').textContent==='Engels → Nederlands'&&document.querySelector('.practice-progress').textContent==='1 / 2'&&document.querySelector('.back').getAttribute('href').endsWith('/words/practice?mode=en-nl')`,
    'An English → Dutch card shows the English, the kind of word and the mode',
  );
  await press(' ');
  await wait(`document.querySelector('.practice-answer-nl')`);
  await check(
    `document.querySelector('.practice-answer-nl').textContent==='de dokter'&&document.querySelector('.practice-forms').textContent.includes('Ook goedde arts')`,
    'The back shows the Dutch word and the other word with the same English',
  );
  await press('1');
  await wait(`document.querySelector('.practice-word')?.textContent==='house; home'`);
  await press(' ');
  await wait(`document.querySelector('.practice-answer-nl')`);
  await press('1');
  await wait(`document.querySelector('.practice-word')?.textContent==='doctor'`);
  await check(
    `document.querySelector('.practice-progress').textContent==='Nog een keer · 1 / 2'&&${saved}.reverse.dokter.again===true&&!${saved}.cards.dokter`,
    'Missed words come back counted on their own, in the English → Dutch cards only',
  );
  await press(' ');
  await wait(`document.querySelector('.practice-next')`);
  await check(
    `!document.querySelector('.practice-rating')&&document.querySelector('.practice-next button').textContent.startsWith('Verder')&&document.activeElement===document.querySelector('.practice-next button')`,
    'Once more turns the word again with one Continue button: its answer is already saved',
  );
  await press('\uE007');
  await wait(`document.querySelector('.practice-progress')?.textContent==='Nog een keer · 2 / 2'`);
  await check(`${saved}.reverse.dokter.again===true`, 'Continue leaves the saved answer alone');
  await click('.practice-undo');
  await wait(`document.querySelector('.practice-progress')?.textContent==='Nog een keer · 1 / 2'`);
  await check(
    `document.querySelector('.practice-word').textContent==='doctor'&&document.querySelector('.practice-show')`,
    'Undo steps back to the card before, turned to its front',
  );
  await navigate('/words/practice?list=my-list&mode=de-het');
  await wait(`document.querySelector('.practice-article')`);
  await check(
    `!document.querySelector('.practice-article .practice-word .word-article')&&[...document.querySelectorAll('.practice-article-choices .key-hint')].map((hint)=>hint.textContent).join()==='D,H'`,
    'De or het shows the noun without its article and the D and H keys',
  );
  const firstNoun = await evaluate(`document.querySelector('.practice-word').textContent`);
  const nounArticle = { dokter: 'de', huis: 'het' };
  const otherNoun = firstNoun === 'dokter' ? 'huis' : 'dokter';
  await press(nounArticle[firstNoun][0]);
  await wait(`document.querySelector('.practice-word')?.textContent==='${otherNoun}'`);
  await check(
    `document.querySelector('.practice-last').textContent.includes('${nounArticle[firstNoun]} ${firstNoun}')&&${saved}.articles.${firstNoun}.step===1`,
    'A right article goes straight on and says so beside the progress',
  );
  await press(nounArticle[otherNoun] === 'de' ? 'h' : 'd');
  await wait(`document.querySelector('.practice-article-verdict')`);
  await check(
    `document.querySelector('.practice-article-choices [data-result=right]').textContent.startsWith('${nounArticle[otherNoun]}')&&document.querySelector('.practice-right-article').textContent==='${nounArticle[otherNoun]}'&&document.activeElement.textContent.startsWith('Volgende')&&${saved}.articles.${otherNoun}.again===true`,
    'A wrong article shows the right one and waits for Next',
  );
  await press('\uE007');
  await wait(`document.querySelector('.practice-progress')?.textContent==='Nog een keer · 1 / 1'`);
  await check(
    `document.querySelector('.practice-word').textContent==='${otherNoun}'`,
    'The missed noun comes back once',
  );
  await click('[data-page="progress"]');
  await wait(`document.querySelector('.progress-word-modes')`);
  await check(
    `document.querySelector('.progress-word-modes').textContent.includes('Engels → Nederlands: 2 geoefend')&&document.querySelector('.progress-word-modes').textContent.includes('De of het: 2 geoefend')`,
    'Voortgang names the other two modes once they are practised',
  );

  // Mix, the default, asks each word once, in a way that is due or new: a word seen by its
  // meaning opens English → Dutch and de or het, and each answer goes to its own mode.
  const later = `{step:2,due:'2999-01-01',seen:2,misses:0}`;
  await evaluate(
    `(()=>{const p=${saved};p.marked=['dokter','huis'];p.cards={dokter:${later},huis:${later}};p.reverse={huis:${later}};p.articles={};localStorage.setItem('oefenschrift.words.v1',JSON.stringify(p));return true})()`,
  );
  await navigate('/words/practice');
  await wait(`document.querySelector('.practice-modes [data-choice="mix"][data-checked]')`);
  await evaluate(`window.__random=Math.random;Math.random=()=>0.9999999;true`);
  await click('.words-card[href$="list=my-list"]');
  await wait(`document.querySelector('.practice-word')?.textContent==='doctor'`);
  await evaluate(`Math.random=window.__random;document.activeElement.blur();true`);
  await check(
    `location.search==='?list=my-list'&&document.querySelector('.practice-mode-name').textContent==='Mix · Engels → Nederlands'&&document.querySelector('.practice-progress').textContent==='1 / 2'`,
    'Mix is the default and asks a word already seen from English to Dutch',
  );
  await press(' ');
  await wait(`document.querySelector('.practice-answer-nl')`);
  await press('2');
  await wait(`document.querySelector('.practice-article .practice-word')?.textContent==='huis'`);
  await check(
    `document.querySelector('.practice-mode-name').textContent==='Mix · De of het'&&${saved}.reverse.dokter.step===2&&${saved}.cards.dokter.step===2`,
    'Mix asks a seen noun de or het, and keeps the English → Dutch answer apart',
  );
  await press('h');
  await wait(`document.querySelector('.practice-done')`);
  await check(
    `${saved}.articles.huis.step===1&&document.querySelector('.practice-done').textContent.includes('2 keer goed')&&[...document.querySelectorAll('.practice-outlook dt')].map((dt)=>dt.textContent).join()==='geleerd,nog vandaag,morgen'`,
    'The mixed round ends with both answers kept and the figures of all words',
  );

  // Search across lists, with the dictionary failing once and loading on retry.
  await navigate('/words');
  await evaluate(
    `window.__fetch=window.fetch;window.fetch=(url,...rest)=>String(url).includes('/api/words')?Promise.reject(new TypeError('offline')):window.__fetch(url,...rest);true`,
  );
  await type('.words-search input', 'begon');
  await wait(`document.querySelector('.words-status button')`);
  await check(
    `document.querySelector('.words-status').textContent.startsWith('Zoeken lukt nu niet')`,
    'A failed search load says so and offers a retry',
  );
  await evaluate(`window.fetch=window.__fetch;true`);
  await click('.words-status button');
  await wait(`document.querySelector('.word-row[data-word=beginnen]')`);
  await check(`true`, 'The retry loads the words and a past form finds its verb');
  await type('.words-search input', 'to call');
  await wait(`document.querySelector('.word-row[data-word=bellen]')`);
  await check(`true`, 'English finds the Dutch word');

  await check(`fetch('/words/does-not-exist').then(r=>r.status===404)`, 'An unknown list is a 404');
  await navigate('/en/words/irregular-verbs');
  await check(
    `document.querySelector('main h1').textContent==='Irregular verbs'&&document.querySelector('.word-row [lang=nl]')&&document.querySelector('.toolbar .back').textContent.includes('Back to')&&document.querySelector('.word-columns').textContent.includes('Past participle')`,
    'The English interface names the list in English and keeps the Dutch words',
  );
  await check(
    `document.querySelector('.word-row[data-word=zijn] .word-present').textContent==='ik ben · jij bent · hij is'&&document.querySelector('.word-columns').textContent.includes('Present tense')&&scrollY===0`,
    'A verb list shows the present tense first and opens at its heading',
  );

  for (const width of [360, 390]) {
    await send('browsingContext.setViewport', { context, viewport: { width, height: 800 } });
    for (const path of [
      '/words',
      '/words/top',
      '/words/irregular-verbs',
      '/words/nouns',
      '/words/practice',
    ]) {
      await navigate(path);
      await check(
        `document.documentElement.scrollWidth<=innerWidth`,
        `${path} fits ${width}px without sideways scrolling`,
      );
      if (width === 390) await shot(`phone-${path.split('/').pop()}`);
    }
    // A round on a phone: no toolbar line above the short title and no footer, and the turned card with its
    // answers fits a small screen.
    await navigate('/words/practice?list=irregular-verbs');
    await wait(`document.querySelector('.practice-show')`);
    await click('.practice-card');
    await wait(`document.querySelector('.practice-rating')`);
    await check(
      `getComputedStyle(document.querySelector('.toolbar')).display==='none'&&getComputedStyle(document.querySelector('.footer')).display==='none'&&document.querySelector('.practice-rating').getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth`,
      `A word round at ${width}px drops the toolbar and fits the card and its answers`,
    );
    if (width === 390) await shot('phone-round');
  }
  console.log('Word lists Firefox journey passed; screenshots in tmp/words-preview/.');
} finally {
  await send('browser.removeUserContext', { userContext });
  await send('session.end');
  ws.close();
}
