/**
 * A single-file, editable version of the standard gift page.
 * It is what the admin code editor starts from when a gift has no saved HTML yet.
 */

type Input = {
  recipient: string;
  message: string;
  occasionTitle: string;
  photos: string[];
  audioUrl: string | null;
  songTitle: string;
};

function esc(v: string) {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildDefaultGiftHtml(input: Input): string {
  const name = esc(input.recipient || '');
  const title = esc(input.occasionTitle || 'Happy 2027');
  const letter = esc(input.message || '')
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => `<p>${l}</p>`)
    .join('\n        ');

  const photos = input.photos.length
    ? input.photos
        .map((src, i) => `        <figure class="shot"><img src="${esc(src)}" alt=""><figcaption>${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][i % 12]}</figcaption></figure>`)
        .join('\n')
    : '        <p class="muted">مفيش صور في الهدية دي.</p>';

  return `<!doctype html>
<html dir="rtl" lang="ar">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>هدية لـ ${name}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Katibeh&family=Marcellus&family=Tajawal:wght@300;500&display=swap" rel="stylesheet">
<style>
  :root{ --top:#3A1220; --mid:#1B080E; --deep:#0A0406; --gold:#E0B04A; --cream:#F6F0E7; --paper:#F3E7D3; --ink:#2A1E14; }
  *{ box-sizing:border-box; }
  body{ margin:0; background:radial-gradient(120% 80% at 50% -10%, var(--top) 0%, var(--mid) 45%, var(--deep) 100%); color:var(--cream);
        font-family:'Tajawal', system-ui, sans-serif; min-height:100vh; overflow-x:hidden; }
  .wrap{ max-width:720px; margin:0 auto; padding:0 20px 90px; }
  /* 1. hero */
  .hero{ position:relative; text-align:center; padding:64px 0 44px; }
  .hero canvas{ position:absolute; inset:0; width:100%; height:100%; }
  .kicker{ font-family:'Marcellus', serif; letter-spacing:.45em; font-size:10px; text-transform:uppercase; color:rgba(224,176,74,.75); margin:0 0 10px; }
  .hero h1{ font-family:'Katibeh', serif; font-size:64px; margin:0; color:#F9EEDC; text-shadow:0 4px 24px rgba(224,176,74,.35); font-weight:400; }
  .hero .who{ font-size:22px; color:rgba(246,240,231,.85); margin:6px 0 0; }
  .btn{ display:inline-block; margin-top:26px; border:1px solid rgba(224,176,74,.4); background:rgba(224,176,74,.1);
        color:var(--gold); border-radius:999px; padding:11px 28px; font-size:14px; cursor:pointer; font-family:inherit; }
  .btn:hover{ background:rgba(224,176,74,.2); }
  /* 2. envelope + letter */
  .env{ text-align:center; padding:10px 0 40px; }
  .envelope{ width:230px; height:150px; margin:0 auto; border-radius:12px; background:linear-gradient(160deg,#F7E9C9,#E4CFA0);
             display:grid; place-items:center; cursor:pointer; box-shadow:0 24px 50px -24px rgba(0,0,0,.9); }
  .envelope span{ width:44px; height:44px; border-radius:50%; background:linear-gradient(180deg,#F0D89A,#C79B3C); display:grid; place-items:center; color:#2A1E08; }
  .letter{ display:none; background:var(--paper); color:var(--ink); border-radius:14px; padding:26px 24px; margin-top:26px; text-align:right; line-height:2; }
  .letter.show{ display:block; animation:up .7s ease both; }
  .letter p{ margin:0 0 10px; font-size:16px; }
  .letter .sign{ font-family:'Katibeh', serif; font-size:26px; color:#7A4A1E; }
  @keyframes up{ from{ opacity:0; transform:translateY(14px);} to{ opacity:1; transform:none;} }
  /* 3. photos */
  .shots{ display:flex; gap:14px; overflow-x:auto; padding:8px 0 22px; }
  .shot{ margin:0; flex:0 0 auto; background:#FFFDF8; padding:8px 8px 26px; border-radius:6px; box-shadow:0 16px 34px -20px #000; transform:rotate(-2deg); }
  .shot:nth-child(even){ transform:rotate(2deg); }
  .shot img{ width:190px; height:230px; object-fit:cover; display:block; border-radius:3px; background:#ddd; }
  .shot figcaption{ text-align:center; color:#6B5A45; font-size:12px; margin-top:8px; }
  /* 4. rose */
  .rose{ text-align:center; padding:26px 0 8px; }
  .rose svg{ width:230px; height:auto; }
  /* 5. question */
  .ask{ text-align:center; padding:36px 0 10px; }
  .ask h2{ font-size:26px; margin:0 0 22px; font-weight:500; }
  .ask .row{ display:flex; gap:14px; justify-content:center; flex-wrap:wrap; }
  .yes{ background:linear-gradient(180deg,#F0D89A,#C79B3C); color:#2A1E08; border:0; border-radius:999px; padding:13px 34px; font-size:15px; font-weight:700; cursor:pointer; font-family:inherit; }
  .no{ background:transparent; color:rgba(246,240,231,.7); border:1px solid rgba(246,240,231,.25); border-radius:999px; padding:13px 34px; font-size:15px; cursor:pointer; font-family:inherit; transition:transform .18s ease; }
  /* love burst */
  .burst{ position:fixed; inset:0; display:none; place-items:center; background:rgba(10,4,6,.86); z-index:50; text-align:center; }
  .burst.on{ display:grid; }
  .burst p{ font-family:'Katibeh', serif; font-size:52px; color:#F9EEDC; margin:0; }
  .heart{ position:fixed; font-size:22px; pointer-events:none; animation:fly 3.2s ease-out forwards; }
  @keyframes fly{ from{ opacity:1; transform:translateY(0) scale(.7);} to{ opacity:0; transform:translateY(-260px) scale(1.25);} }
  /* 6. player */
  .player{ position:sticky; bottom:0; background:rgba(10,4,6,.85); backdrop-filter:blur(10px); border-top:1px solid rgba(224,176,74,.18); padding:10px 14px; }
  .player audio{ width:100%; }
  .muted{ color:rgba(246,240,231,.4); font-size:13px; }
</style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <canvas id="fw"></canvas>
      <p class="kicker">a gift for the new year</p>
      <h1>${title}</h1>
      <p class="who">${name}</p>
      <button class="btn" id="open">افتح الهدية ↓</button>
    </section>

    <section class="env" id="env">
      <div class="envelope" id="envelope"><span>♥</span></div>
      <article class="letter" id="letter">
        ${letter || '<p>كل سنة وانت طيب.</p>'}
        <p class="sign">${name}</p>
      </article>
    </section>

    <section class="shots">
${photos}
    </section>

    <section class="rose">
      <svg viewBox="0 0 240 330" aria-label="وردة">
        <g fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="120" cy="112" r="10"/><circle cx="120" cy="112" r="20"/><circle cx="120" cy="112" r="30"/>
          <circle cx="120" cy="112" r="40"/><circle cx="120" cy="112" r="50"/>
          <path d="M120 162 C114 210 127 250 118 300"/>
          <path d="M117 220 C94 208 78 222 76 238 C94 242 110 232 117 220 Z"/>
          <path d="M121 250 C144 238 162 250 166 266 C146 272 128 262 121 250 Z"/>
        </g>
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8A0AE"/><stop offset="1" stop-color="#8E1F3C"/></linearGradient></defs>
      </svg>
    </section>

    <section class="ask">
      <h2>هتكمل معايا 2027؟</h2>
      <div class="row">
        <button class="yes" id="yes">أكيد</button>
        <button class="no" id="no">هفكر</button>
      </div>
    </section>
  </div>

  <div class="player">
    ${input.audioUrl ? `<audio controls preload="none" src="${esc(input.audioUrl)}"></audio>` : '<p class="muted">مفيش أغنية في الهدية دي.</p>'}
  </div>

  <div class="burst" id="burst"><p>بحبك ${name}</p></div>

<script>
  // fireworks behind the title
  (function(){
    var c = document.getElementById('fw'), x = c.getContext('2d');
    function fit(){ c.width = c.offsetWidth; c.height = c.offsetHeight; }
    fit(); addEventListener('resize', fit);
    var bits = [], last = 0;
    function burst(){
      var bx = Math.random()*c.width, by = c.height*0.35*Math.random()+20;
      for (var i=0;i<34;i++){ var a = Math.PI*2*i/34, s = 1.2+Math.random()*2.2;
        bits.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1}); }
    }
    function loop(t){
      x.clearRect(0,0,c.width,c.height);
      if (t-last > 620){ burst(); last = t; }
      for (var i=bits.length-1;i>=0;i--){ var b=bits[i];
        b.x+=b.vx; b.y+=b.vy; b.vy+=0.02; b.life-=0.012;
        if (b.life<=0){ bits.splice(i,1); continue; }
        x.globalAlpha = Math.max(0,b.life); x.fillStyle = '#E0B04A';
        x.fillRect(b.x, b.y, 2, 2);
      }
      x.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  document.getElementById('open').onclick = function(){ document.getElementById('env').scrollIntoView({behavior:'smooth'}); };
  document.getElementById('envelope').onclick = function(){
    document.getElementById('letter').classList.add('show');
    var a = document.querySelector('audio'); if (a) a.play().catch(function(){});
  };
  var no = document.getElementById('no');
  no.addEventListener('mouseenter', function(){
    no.style.transform = 'translate(' + (Math.random()*180-90) + 'px,' + (Math.random()*70-35) + 'px)';
  });
  document.getElementById('yes').onclick = function(){
    var b = document.getElementById('burst'); b.classList.add('on');
    for (var i=0;i<18;i++){
      var h = document.createElement('div'); h.className='heart'; h.textContent='♥';
      h.style.left = (10+Math.random()*80)+'vw'; h.style.top = (60+Math.random()*30)+'vh';
      h.style.color = ['#E0708C','#E0B04A','#F6F0E7'][i%3];
      document.body.appendChild(h); setTimeout(function(el){ return function(){ el.remove(); }; }(h), 3300);
    }
    setTimeout(function(){ b.classList.remove('on'); }, 6000);
  };
</script>
</body>
</html>`;
}
