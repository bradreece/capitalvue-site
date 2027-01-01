const GUARDS_JS = String.raw`
/* ---- Lead junk guards. Shared across every lead form on the site (calculator gate,
   Evaluate pages) and mirrored in content/readiness-funnel.src.html and
   netlify/functions/submit.mjs. Change all three together. ---- */
var CV_JUNK_NAME=/^(test|testing|tester|asdf|qwerty|abc|xyz|aaa|na|n\/a|none|null|undefined|anon|anonymous|user|admin|first|name|firstname|first name|full name|me)$/i;
var CV_SHORT_NAMES=/^(jo|ty|bo|al|ed|vi|di|su|lu|mo|ky|aj|jb|jp|tj|cj|dj|rj|pj|jd|kc|bj|jj|ki|li|ai|an|yu|wu|xu|hu|ng|om|ox|el|em|ev|ia|io|ja|ju|ka|ko|la|le|lo|ma|mi|na|ni|no|ra|re|ri|ro|ru|sa|si|so|ta|ti|to|tu|ya|yo|zo)$/i;
var CV_JUNK_EMAIL_DOMAIN=/(^|\.)(test|example|example\.com|example\.net|example\.org|test\.com|test\.net|test\.org|email\.com|mail\.com|fake\.com|asdf\.com|abc\.com|aaa\.com|xyz\.com|localhost|invalid|mailinator\.com|guerrillamail\.com|10minutemail\.com|tempmail\.com|temp-mail\.org|yopmail\.com|sharklasers\.com|trashmail\.com|dispostable\.com|getnada\.com|maildrop\.cc)$/i;
var CV_JUNK_EMAIL_LOCAL=/^(test|testing|tester|asdf|qwerty|abc|xyz|aaa|fake|none|null|noreply|no-reply|email|mail|user|admin|example|a|x)[0-9]*$/i;
function cvValidName(v){
  var t=(v||'').trim();
  if(t.length<2||t.length>60) return false;
  if(!/^[A-Za-zÀ-ɏ][A-Za-zÀ-ɏ' .-]*$/.test(t)) return false;
  var w=t.split(/\s+/)[0];
  if(w.length===2&&!CV_SHORT_NAMES.test(w)) return false;
  if(!CV_SHORT_NAMES.test(w)&&!/[aeiouyAEIOUYÀ-ɏ]/.test(w)) return false;
  if(/^(.)\1+$/.test(w)) return false;
  if(CV_JUNK_NAME.test(t)||CV_JUNK_NAME.test(w)) return false;
  return true;
}
function cvValidEmail(v){
  var t=(v||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(t)) return false;
  var p=t.split('@'),local=p[0],domain=p[1];
  if(CV_JUNK_EMAIL_DOMAIN.test(domain)) return false;
  if(CV_JUNK_EMAIL_LOCAL.test(local)) return false;
  if(/^(.)\1{2,}@/.test(t)) return false;
  if(/^([a-z])\1*[0-9]*$/.test(local)&&local.length<=3) return false;
  if(/^[a-z]{5,}$/.test(local)&&!/[aeiouy]/.test(local)) return false;
  return true;
}
function cvValidMobile(v){
  var d=(v||'').replace(/[\s()-]/g,'').replace(/^\+?61/,'0');
  if(!/^04\d{8}$/.test(d)) return false;
  var tail=d.slice(2);
  if(/^(\d)\1{7}$/.test(tail)) return false;
  if(/^(\d)\1{5,}/.test(tail)) return false;
  if('0123456789'.indexOf(tail)>=0||'9876543210'.indexOf(tail)>=0) return false;
  if(/^(\d{2})\1{3}$/.test(tail)||/^(\d{4})\1$/.test(tail)) return false;
  return true;
}
`;

const fs = require('fs');
const path = require('path');
// Output directory = wherever this script lives. Must stay relative so the
// build works in Netlify's container as well as on a local clone.
const DIR = __dirname;
const BASE = 'https://www.capitalvue.com.au/';
const A = f => 'assets/' + f;
const LOGO_DARK = A('logo-2.png');
const LOGO_WHITE = A('logo-white.png');
const FAVICON = A('favicon.png');
const PHOTO = {
  brad:A('team-brad.png'), andrew:A('team-andrew.png'), chris:A('team-chris.png'),
  bec:A('team-bec.png'), tony:A('team-tony.png'), nolan:A('team-nolan.png')
};
const BUY = {
  taigum:A('buy-taigum.jpg'), carina:A('buy-carina.jpg'),
  chapel:A('buy-chapelhill.jpg'), morning:A('buy-morningside.jpg'),
  keperra:A('buy-keperra.jpg'), stmorris:A('buy-stmorris.jpg'),
  petigrain:A('buy-petigrain.jpg'), wellington:A('buy-wellington.jpg')
};
const PURCHASES = [
  {img:BUY.morning,   type:'Investment purchase', loc:'Morningside, QLD', paid:'$1,925,000', value:'$1,990,000', grow:'+3.38%'},
  {img:BUY.carina,    type:'Investment purchase', loc:'Carina Heights, QLD', paid:'$944,500', value:'$1,250,000', grow:'+32.35%'},
  {img:BUY.taigum,    type:'Investment purchase', loc:'Taigum, QLD', paid:'$865,000', value:'$1,050,000', grow:'+21.39%'},
  {img:BUY.chapel,    type:'Investment purchase', loc:'Chapel Hill, QLD', paid:'$1,642,500', value:'$1,840,000', grow:'+12.02%'},
  {img:BUY.keperra,   type:'Owner-occupier home', loc:'Keperra, QLD', paid:'$1,160,000', value:'$1,260,000', grow:'+8.62%'},
  {img:BUY.stmorris,  type:'Investment purchase', loc:'St Morris, SA', paid:'$1,507,000', value:'$1,720,000', grow:'+14.13%'},
  {img:BUY.petigrain, type:'Owner-occupier home', loc:'Palmwoods, QLD', paid:'$1,070,000', value:'$1,170,000', grow:'+9.35%'},
  {img:BUY.wellington,type:'Investment purchase · apartment', loc:'Kangaroo Point, QLD', paid:'$850,000', value:'$1,193,000', grow:'+40.35%'}
];
const fcard = p => `<a class="fcard" href="#purchases"><div class="fimg"><img loading="lazy" decoding="async" src="${p.img}" alt="${p.type} secured in ${p.loc}"></div><div class="fbd"><div class="ftype">${p.type}</div><div class="floc">${p.loc}</div><div class="fgrow">${p.grow} <span>since purchase</span></div></div></a>`;
const featBand = `
<section class="featband"><div class="wrap feat-wrap">
  <div class="feat-lead reveal">
    <span class="eyebrow" style="color:#4fc2c2">Recent client wins</span>
    <div class="feat-title serif">Real assets, already working.</div>
    <a class="feat-jump" href="#purchases">See other purchases <span>↓</span></a>
  </div>
  <div class="feat-cards" id="featCards">${fcard(PURCHASES[0])}${fcard(PURCHASES[1])}</div>
</div></section>`;
const readContent = f => fs.readFileSync(path.join(DIR,'content',f),'utf8');
const DASH = A('tracker-shot.jpg');
const BLOGIMG = {
  'cgt-value-1-july-2027': A('blog-cgt-value-1-july-2027.jpg'),
  'bought-paused-or-still-looking': A('blog-bought-paused-or-still-looking.jpg'),
  'when-the-headlines-turn': A('blog-when-the-headlines-turn.jpg'),
  'adelaide-property-market-update-november-2026': A('blog-adelaide-market-update-nov-2026.jpg'),
  'buying-in-a-housing-downturn': A('blog-buying-in-a-downturn.jpg'),
  'negative-gearing-after-july-2027': A('blog-negative-gearing-after-july-2027.jpg'),
  'brisbane-property-market-update-october-2026': A('blog-brisbane-market-update-oct-2026.jpg'),
  'sell-first-or-buy-first': A('blog-sell-first-or-buy-first.jpg'),
  'why-you-lost-the-last-one': A('blog-why-you-lost-the-last-one.jpg'),
  'home-loan-pre-approval-explained': A('blog-pre-approval-explained.jpg'),
  'borrowing-capacity-housing-cycles': A('blog-borrowing-capacity-cycles.jpg'),
  'adelaide-property-market-update-september-2026': A('blog-adelaide-market-update-sep-2026.jpg'),
  'brisbane-flood-risk-flood-maps': A('blog-brisbane-flood-risk.jpg'),
  'brisbane-property-market-update-august-2026': A('blog-brisbane-market-update-aug-2026.jpg'),
  'buyers-agent-fees-australia': A('blog-buyers-agent-fees.jpg'),
  'adelaide-house-vs-unit-yield-gap': A('blog-adelaide-yield.jpg'),
  'property-due-diligence-checklist': A('blog-due-diligence.jpg'),
  'wait-or-buy-brisbane-2026': A('blog-wait-or-buy.jpg'),
  'australian-property-investment-structures': A('blog-structures.jpg'),
  'rental-crisis-cgt-investors': A('blog-perfect-storm.jpg'),
  'cgt-discount-review': A('blog-cgt-review.jpg'),
  'benefits-of-rentvesting': A('blog-rentvesting.jpg'),
};

const CSS = `
@font-face{font-family:'Poppins';font-style:normal;font-weight:400;font-display:optional;src:url('assets/fonts/poppins-400.woff2') format('woff2')}
@font-face{font-family:'Poppins';font-style:normal;font-weight:500;font-display:optional;src:url('assets/fonts/poppins-500.woff2') format('woff2')}
@font-face{font-family:'Poppins';font-style:normal;font-weight:600;font-display:optional;src:url('assets/fonts/poppins-600.woff2') format('woff2')}
@font-face{font-family:'Poppins';font-style:normal;font-weight:700;font-display:optional;src:url('assets/fonts/poppins-700.woff2') format('woff2')}
@font-face{font-family:'Fraunces';font-style:normal;font-weight:400 700;font-display:optional;src:url('assets/fonts/fraunces-var.woff2') format('woff2-variations')}
@font-face{font-family:'Poppins Fallback';src:local('Roboto'),local('Arial'),local('Helvetica Neue');ascent-override:93.62%;descent-override:31.21%;line-gap-override:8.92%;size-adjust:112.15%}
@font-face{font-family:'Fraunces Fallback';src:local('Georgia'),local('Times New Roman'),local('Times');size-adjust:125%}
:root{
  --navy:#092a4b; --navy-2:#123a63; --ink:#071f38;
  --emerald:#148f8f; --emerald-d:#0f7373;
  --purple:#6d3bf0; --gold:#c9a24b;
  --paper:#f6f8fb; --paper-2:#eef1f6; --line:#dde3ec;
  --muted:#57687f; --white:#fff; --radius:18px;
  --shadow:0 18px 45px -20px rgba(9,42,75,.4);
  --shadow-sm:0 8px 24px -14px rgba(9,42,75,.45);
  --maxw:1160px;
  color-scheme:only light;
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:'Poppins','Poppins Fallback',system-ui,-apple-system,sans-serif;color:var(--ink);background:#fff;line-height:1.6;-webkit-font-smoothing:antialiased}
h1,h2,h3{line-height:1.14;letter-spacing:-.02em;font-weight:700}
h2{font-size:clamp(1.8rem,4vw,2.7rem)}
h3{font-size:1.25rem}
p{color:var(--muted)}
a{color:inherit;text-decoration:none}
/* In-text links: visible by colour AND underline (WCAG 1.4.1). Buttons excluded. */
.article a:not(.btn),section p a:not(.btn),section li a:not(.btn){color:var(--emerald);font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px}
img{max-width:100%;display:block}
.wrap{max-width:var(--maxw);margin:0 auto;padding:0 22px}
.eyebrow{font-size:.78rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--emerald)}
.serif{font-family:'Fraunces','Fraunces Fallback',Georgia,serif;font-weight:600;letter-spacing:-.01em}
.btn{display:inline-flex;align-items:center;gap:.5rem;font-weight:600;font-size:.98rem;padding:.85rem 1.5rem;border-radius:999px;transition:.2s;cursor:pointer;border:1px solid transparent;white-space:nowrap}
.btn-primary{background:var(--emerald);color:#fff;box-shadow:0 10px 22px -10px rgba(20,143,143,.7)}
.btn-primary:hover{background:var(--emerald-d);transform:translateY(-2px)}
.btn-ghost{background:transparent;color:var(--navy);border-color:var(--line)}
.btn-ghost:hover{border-color:var(--navy);background:#fff}
.btn-navy{background:var(--navy);color:#fff}
.btn-navy:hover{background:#0c3a66;transform:translateY(-2px)}
.btn-light{background:#fff;color:var(--navy)}
.btn-light:hover{transform:translateY(-2px)}
.btn-outline-l{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.btn-outline-l:hover{border-color:#fff;background:rgba(255,255,255,.08)}
header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.nav{display:flex;align-items:center;justify-content:space-between;gap:1.6rem;height:74px}
.logo{flex:0 0 auto}
.logo img{height:38px;width:auto;max-width:none}
.nav-links{display:flex;align-items:center;gap:1.15rem}
.nav-links a{font-size:.93rem;font-weight:500;color:#33465f}
.nav-links a:hover,.nav-links a.active{color:var(--emerald)}
.nav-dd{position:relative;padding:27px 0}
.nav-dd>button{font:inherit;font-size:.93rem;font-weight:500;color:#33465f;background:none;border:0;padding:0;cursor:pointer;display:inline-flex;align-items:center;gap:.34rem;line-height:1.2}
.nav-dd>button:after{content:"";width:6px;height:6px;border-right:1.7px solid currentColor;border-bottom:1.7px solid currentColor;transform:rotate(45deg) translateY(-2px);opacity:.55}
.nav-dd:hover>button,.nav-dd:focus-within>button,.nav-dd.on>button{color:var(--emerald)}
.nav-dd-menu{position:absolute;top:100%;left:-14px;min-width:250px;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow-sm);padding:8px;display:none;flex-direction:column}
.nav-dd:hover>.nav-dd-menu,.nav-dd:focus-within>.nav-dd-menu{display:flex}
.nav-dd-menu a{display:block;padding:9px 12px;border-radius:9px;font-size:.9rem;white-space:nowrap;color:#33465f}
.nav-dd-menu a:hover,.nav-dd-menu a.active{background:#f2f6fa;color:var(--emerald)}
.nav-m{display:none}
.nav-cta{display:flex;align-items:center;gap:.8rem}
.cta-short{display:none}
.nav-phone{font-weight:600;color:var(--navy);font-size:.93rem;white-space:nowrap}
@media(max-width:1300px){.nav-phone{display:none}}
.burger{display:none;flex-direction:column;gap:5px;background:none;border:0;cursor:pointer;padding:6px}
.burger span{width:24px;height:2px;background:var(--navy);border-radius:2px}
/* Burger from 960px, not 640px: the flat nav was already overflowing on tablets
   between those widths, and the dropdowns need room to sit. */
@media(max-width:960px){
  .nav-links{display:none}
  .nav-links.open{display:flex;position:absolute;top:74px;left:0;right:0;flex-direction:column;align-items:flex-start;text-align:left;background:#fff;padding:18px 22px;gap:.95rem;border-bottom:1px solid var(--line);box-shadow:var(--shadow-sm);max-height:calc(100vh - 74px);overflow-y:auto}
  .nav-links.open>a{width:100%;font-weight:600;color:var(--navy)}
  .burger{display:flex}
  .nav-dd{padding:0;width:100%}
  .nav-dd>button{width:100%;justify-content:flex-start;font-weight:600;color:var(--navy)}
  .nav-dd>button:after{display:none}
  .nav-dd-menu{display:flex;position:static;border:0;box-shadow:none;padding:4px 0 2px 14px;min-width:0;background:none}
  .nav-dd-menu a{padding:6px 0;white-space:normal}
  /* Client portal and the phone number live in .nav-cta, outside the link list,
     so they were unreachable once the burger took over. Surface them in the menu. */
  .nav-m{display:block;width:100%;font-weight:600;color:var(--emerald)}
  .nav-links.open>.nav-m{border-top:1px solid var(--line);padding-top:.9rem;margin-top:.15rem}
  .nav-links.open>.nav-m+.nav-m{border-top:0;padding-top:0;margin-top:-.2rem}
  .nav-portal{display:none}
}
.hero{position:relative;background:radial-gradient(1200px 600px at 80% -10%,#12457b 0%,var(--navy) 45%,#061a30 100%);color:#fff;overflow:hidden}
.hero:before{content:"";position:absolute;inset:0;background:radial-gradient(600px 300px at 12% 100%,rgba(20,143,143,.22),transparent 60%),radial-gradient(500px 260px at 95% 30%,rgba(109,59,240,.16),transparent 60%)}
.hero-grid{position:relative;display:grid;grid-template-columns:1.1fr .9fr;gap:52px;align-items:center;padding:78px 0 84px}
.hero h1{font-size:clamp(2.2rem,5vw,3.6rem);color:#fff}
.hero h1 em{font-style:normal;color:#4fc2c2}
.hero .sub{color:#c6d2e2;font-size:1.12rem;margin:1.3rem 0 2rem;max-width:34ch}
.hero-actions{display:flex;gap:.9rem;flex-wrap:wrap}
.hero-trust{margin-top:2.2rem;display:flex;align-items:center;gap:1rem;color:#aebccf;font-size:.9rem}
.stars{color:#f5b942;letter-spacing:2px}
.hcard{background:linear-gradient(180deg,#fff,#f4f7fb);border-radius:22px;padding:26px;box-shadow:0 40px 80px -30px rgba(0,0,0,.55);color:var(--ink)}
.hc-top{display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid var(--line)}
.hc-badge{display:flex;align-items:center;gap:.5rem;font-weight:600;color:var(--navy);font-size:.95rem}
.hc-badge .dot{width:22px;height:22px;border-radius:50%;background:var(--emerald);display:grid;place-items:center;color:#fff;font-size:.7rem}
.hc-tag{font-size:.72rem;font-weight:600;color:var(--emerald);background:#e3f4f4;padding:.25rem .6rem;border-radius:999px}
.res-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
.res-table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;font-size:.94rem;min-width:560px}
.res-table th{text-align:left;padding:13px 14px;background:#f6f8fa;color:var(--navy);font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;font-weight:700;border-bottom:1px solid var(--line)}
.res-table td{padding:13px 14px;border-bottom:1px solid var(--line);color:var(--muted)}
.res-table td strong{color:var(--ink)}
.res-table tbody tr:last-child td{border-bottom:1px solid var(--line)}
.res-table td.g{color:var(--emerald);font-weight:700;white-space:nowrap}
.res-table tfoot td{background:#f6f8fa;border-bottom:0;color:var(--ink)}
.hc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px}
.mkt-copy p{margin-bottom:1.05rem;font-size:1.02rem;line-height:1.75}
.mkt-copy p:last-child{margin-bottom:0}
.hc-stat{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 12px}
.hc-stat .ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;margin-bottom:8px;font-size:.85rem}
.hc-stat .n{font-size:1.35rem;font-weight:700;color:var(--ink);letter-spacing:-.02em}
.hc-stat .l{font-size:.72rem;color:var(--muted);line-height:1.3}
.hc-foot{margin-top:16px;font-size:.72rem;color:#93a1b5}
.featband{position:relative;background:linear-gradient(180deg,#061a30,#04121f);color:#fff}
.feat-wrap{display:grid;grid-template-columns:.62fr 1.38fr;gap:32px;align-items:center;padding:30px 0 40px}
.feat-lead .eyebrow{display:block}
.feat-title{font-size:1.45rem;color:#fff;margin:.3rem 0 1rem;line-height:1.2}
.feat-jump{display:inline-flex;align-items:center;gap:.4rem;font-weight:600;font-size:.9rem;color:#4fc2c2;border:1px solid rgba(79,194,194,.4);border-radius:999px;padding:.5rem 1rem;transition:background .2s}
.feat-jump:hover{background:rgba(79,194,194,.12)}
.feat-jump span{transition:transform .2s}.feat-jump:hover span{transform:translateY(2px)}
.feat-cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;transition:opacity .45s ease}
.feat-cards.fade{opacity:0}
.fcard{display:flex;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:16px;overflow:hidden;color:#fff;transition:border-color .2s,transform .2s}
.fcard:hover{border-color:rgba(79,194,194,.5);transform:translateY(-2px)}
.fcard .fimg{width:118px;flex:0 0 118px;overflow:hidden}
.fcard .fimg img{width:100%;height:100%;object-fit:cover;display:block}
.fcard .fbd{padding:14px 16px;display:flex;flex-direction:column;justify-content:center;min-width:0}
.fcard .ftype{font-size:.7rem;letter-spacing:.04em;text-transform:uppercase;color:#8fb0c9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fcard{min-height:92px}
.fcard .floc{font-family:'Fraunces','Fraunces Fallback',serif;font-size:1.05rem;font-weight:600;margin:.15rem 0 .4rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fcard .fgrow{font-size:1.1rem;font-weight:700;color:#4fc2c2}
.fcard .fgrow span{font-size:.72rem;font-weight:500;color:#8fb0c9}
@media(max-width:860px){.feat-wrap{grid-template-columns:1fr;gap:20px;padding:26px 0 32px}}
@media(max-width:560px){.feat-cards{grid-template-columns:1fr}.feat-cards .fcard:nth-child(2){display:none}}
.trustbar{background:var(--ink);color:#fff}
.trustbar .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:18px;padding:22px}
.tb-item{display:flex;flex-direction:column}
.tb-item .n{font-size:1.5rem;font-weight:700;letter-spacing:-.02em}
.tb-item .n b{color:#4fc2c2}
.tb-item .l{font-size:.78rem;color:#9fb0c6;text-transform:uppercase;letter-spacing:.08em}
section{padding:84px 0}
.sec-head{max-width:660px;margin-bottom:48px}
.sec-head.center{margin-left:auto;margin-right:auto;text-align:center}
.sec-head h2{margin-top:.5rem}
.sec-head p{margin-top:1rem;font-size:1.05rem}
.bg-paper{background:var(--paper)}
.page-hero{background:radial-gradient(900px 400px at 85% -20%,#12457b,var(--navy) 55%,#061a30);color:#fff;padding:66px 0 58px}
.page-hero .eyebrow{color:#4fc2c2}
.page-hero h1{font-size:clamp(2rem,4.5vw,3rem);color:#fff;margin-top:.5rem}
.page-hero p{color:#c6d2e2;margin-top:1rem;max-width:56ch;font-size:1.08rem}
.crumb{font-size:.82rem;color:#93a7c2;margin-bottom:.3rem}
.crumb a:hover{color:#fff}
.prob-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.prob{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:28px}
.prob h3{font-size:1.05rem;margin-bottom:.5rem;color:var(--ink)}
.prob p{font-size:.95rem}
.prob .q{font-family:'Fraunces','Fraunces Fallback',serif;font-size:1.05rem;color:var(--navy);font-style:italic;margin-bottom:.8rem}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.step{padding:28px 22px;border-radius:var(--radius);background:#fff;border:1px solid var(--line)}
.step .num{font-family:'Fraunces','Fraunces Fallback',serif;font-size:2.2rem;color:var(--emerald);line-height:1}
.step h3{font-size:1.05rem;margin:.7rem 0 .4rem;color:var(--ink)}
.step p{font-size:.9rem}
.svc-grid{display:grid;grid-template-columns:1.35fr 1fr;gap:24px}
.svc-hero{background:linear-gradient(160deg,var(--navy),#061a30);color:#fff;border-radius:22px;padding:38px;position:relative;overflow:hidden}
.svc-hero:after{content:"";position:absolute;right:-60px;bottom:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(20,143,143,.35),transparent 70%)}
.svc-hero .price{font-size:2.4rem;font-weight:700;letter-spacing:-.02em;margin:.4rem 0}
.svc-hero .price span{font-size:.95rem;font-weight:500;color:#aebccf}
.svc-hero ul{list-style:none;margin:1.4rem 0 1.8rem;display:grid;gap:.6rem}
.svc-hero li{display:flex;gap:.6rem;align-items:flex-start;font-size:.95rem;color:#dbe4f0}
.svc-hero li svg{flex:0 0 auto;margin-top:3px}
.svc-side{display:grid;gap:24px}
.svc-min{background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px}
.svc-min h3{font-size:1.05rem;color:var(--ink)}
.svc-min .p2{font-weight:700;color:var(--navy);font-size:1.3rem;margin:.3rem 0}
.svc-min p{font-size:.9rem}
.svc-min .row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:.55rem 0;border-top:1px dashed var(--line);font-size:.92rem}
.svc-min .row:first-of-type{border-top:0}
.svc-min .row b{color:var(--navy)}
.svc-min ul{list-style:none;margin:.9rem 0;display:grid;gap:.45rem}
.svc-min li{display:flex;gap:.55rem;align-items:flex-start;font-size:.88rem;color:#33465f}
.svc-min li svg{flex:0 0 auto;margin-top:2px}
.svc-min .svc-cta{margin-top:.8rem;font-weight:600}
.svc-min .svc-cta a{color:var(--emerald)}
.prob-grid.two{grid-template-columns:repeat(2,1fr);align-items:start}
.prob p{font-size:.94rem}
.feat{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.feat-list{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:1.6rem}
.feat-item{display:flex;gap:.6rem;align-items:flex-start;font-size:.92rem;color:#33465f}
.feat-item .tick{width:22px;height:22px;border-radius:6px;background:#e3f4f4;color:var(--emerald);display:grid;place-items:center;flex:0 0 auto;font-size:.7rem;font-weight:700}
.feat-visual{background:linear-gradient(160deg,#0d3157,#061a30);border-radius:22px;padding:26px;color:#fff;box-shadow:var(--shadow)}
.fv-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.fv-chip{font-size:.7rem;background:rgba(255,255,255,.1);padding:.3rem .7rem;border-radius:999px;color:#cdd8e8}
.fv-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fv-card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px}
.fv-card .l{font-size:.72rem;color:#9fb0c6}
.fv-card .n{font-size:1.4rem;font-weight:700;margin-top:4px}
.fv-card .n.up{color:#4fc2c2}
.fv-bar{margin-top:12px;height:60px;display:flex;align-items:flex-end;gap:6px}
.fv-bar span{flex:1;background:linear-gradient(180deg,#148f8f,#123a63);border-radius:4px 4px 0 0;opacity:.85}
.rev-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.rev{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:26px;display:flex;flex-direction:column;box-shadow:var(--shadow-sm)}
.rev .stars{font-size:.95rem;margin-bottom:.8rem}
.rev q{font-family:'Fraunces','Fraunces Fallback',serif;font-size:1.06rem;color:var(--ink);quotes:none;line-height:1.5}
.rev .who{margin-top:auto;padding-top:18px;display:flex;align-items:center;gap:.7rem}
.rev .av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:600;font-size:.95rem;flex:0 0 auto}
.rev .who .nm{font-weight:600;color:var(--ink);font-size:.92rem}
.rev .who .src{font-size:.75rem;color:var(--muted)}
.rev-cta{text-align:center;margin-top:36px}
.team-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.member{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:24px;text-align:center}
.member .av{width:70px;height:70px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;color:#fff;font-weight:600;font-size:1.3rem}
.member .nm{font-weight:600;color:var(--ink)}
.member .rl{font-size:.82rem;color:var(--emerald);font-weight:600;margin-bottom:.6rem}
.member p{font-size:.85rem}
.member p+p{margin-top:.55rem}
.member .contact{margin-top:.7rem;font-size:.82rem;line-height:1.6}
.member .contact a{color:var(--emerald);font-weight:600}
.member .contact .lbl{color:var(--muted);font-weight:500}
.member.wide{grid-column:span 2;text-align:left;display:flex;gap:18px;align-items:flex-start}
.member.wide .av{margin:0}
.member .av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.member .photo{width:100%;aspect-ratio:37/48;max-height:240px;object-fit:cover;border-radius:14px;margin-bottom:14px}
.member.wide{display:flex;gap:18px;align-items:flex-start;text-align:left}
.member.wide .photo{width:118px;height:150px;margin-bottom:0;flex:0 0 auto}
.socials{display:flex;gap:.6rem;margin-top:1.1rem}
.socials a{width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.08);display:grid;place-items:center;color:#c2cddd;transition:.2s}
.socials a:hover{background:var(--emerald);color:#fff}
.hero .slogan{font-family:'Fraunces','Fraunces Fallback',serif;font-size:1.22rem;color:#eaf3ff;margin-top:.7rem}
.buys{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;max-width:920px;margin:0 auto}
.buy{background:#fff;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow-sm)}
.buy .img{height:210px;overflow:hidden}
.buy .img img{width:100%;height:100%;object-fit:cover}
.buy .bd{padding:22px}
.buy .sub2{font-size:.8rem;color:var(--muted)}
.buy .loc{font-weight:600;color:var(--ink);font-size:1.05rem;margin:.1rem 0 .8rem}
.buy .figs{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px}
.buy .fig .l{font-size:.66rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.buy .fig .v{font-weight:700;color:var(--ink)}
.buy .fig .v.up{color:var(--emerald)}
@media(max-width:960px){.buys{grid-template-columns:1fr 1fr}}
@media(max-width:640px){.buys{grid-template-columns:1fr}}
.cta{background:radial-gradient(900px 400px at 20% 0%,#12457b,var(--navy));color:#fff;text-align:center;border-radius:26px;padding:60px 26px;box-shadow:var(--shadow)}
.cta h2{color:#fff}
.cta p{color:#c6d2e2;max-width:52ch;margin:1rem auto 2rem;font-size:1.05rem}
.cta .hero-actions{justify-content:center}
.timeline{display:grid;gap:0;max-width:760px}
.tl{display:grid;grid-template-columns:130px 1fr;gap:22px;padding:0 0 26px;position:relative}
.tl:before{content:"";position:absolute;left:139px;top:6px;bottom:-6px;width:2px;background:var(--line)}
.tl:last-child:before{display:none}
.tl .yr{font-weight:700;color:var(--navy);font-size:.95rem;text-align:right;position:relative}
.tl .yr:after{content:"";position:absolute;right:-16px;top:5px;width:11px;height:11px;border-radius:50%;background:var(--emerald);border:3px solid #fff;box-shadow:0 0 0 2px var(--emerald)}
.tl .bd h3{font-size:1.02rem;color:var(--ink);margin-bottom:.2rem}
.tl .bd p{font-size:.92rem}
.values{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:10px}
.value{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:28px;text-align:center}
.value .vi{width:48px;height:48px;border-radius:12px;background:#e3f4f4;color:var(--emerald);display:grid;place-items:center;margin:0 auto 14px;font-size:1.3rem}
.value h3{font-size:1.1rem;color:var(--ink)}
.value p{font-size:.92rem;margin-top:.4rem}
.blog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.post{background:#fff;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;display:flex;flex-direction:column;transition:.2s}
.post:hover{transform:translateY(-4px);box-shadow:var(--shadow-sm)}
.post .thumb{height:150px;background:linear-gradient(140deg,var(--navy),#123a63);position:relative;overflow:hidden}
.post .thumb img{width:100%;height:100%;object-fit:cover}
.post .thumb .cat{position:absolute;left:14px;bottom:14px;font-size:.7rem;font-weight:600;color:#fff;background:rgba(255,255,255,.15);padding:.25rem .6rem;border-radius:999px}
.post .pb{padding:20px;display:flex;flex-direction:column;flex:1}
.post .dt{font-size:.76rem;color:var(--muted)}
.post h3{font-size:1.05rem;color:var(--ink);margin:.4rem 0 .8rem;line-height:1.3}
.post .rd{margin-top:auto;font-size:.85rem;color:var(--emerald);font-weight:600}
.article-meta{font-size:.88rem;color:#93a7c2;margin-top:.6rem}
.article{max-width:760px;margin:0 auto}
.article .lead{font-size:1.12rem;color:var(--ink)}
.article p{color:#33465f;margin:0 0 1.15rem;font-size:1.02rem;line-height:1.75}
.article h3{font-family:'Fraunces','Fraunces Fallback',serif;font-size:1.5rem;color:var(--ink);margin:2.2rem 0 .8rem;letter-spacing:-.01em}
.article h4{font-size:1.05rem;color:var(--navy);margin:1.4rem 0 .5rem}
.article ul{margin:0 0 1.2rem 1.15rem;color:#33465f}
.article li{margin:.4rem 0;line-height:1.65}
.article strong{color:var(--ink)}
.article table{width:100%;border-collapse:collapse;margin:1.4rem 0;font-size:.9rem}
.article th{background:var(--navy);color:#fff;text-align:left;padding:.65rem .75rem;font-weight:600}
.article td{border:1px solid var(--line);padding:.6rem .75rem;color:#33465f;vertical-align:top}
.article tbody tr:nth-child(even) td{background:var(--paper)}
.article .disc{font-size:.8rem;color:var(--muted);border-top:1px solid var(--line);margin-top:2.2rem;padding-top:1.1rem;font-style:italic}
@media(max-width:640px){.article table{font-size:.8rem}.article th,.article td{padding:.45rem .5rem}}
.contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
.field{margin-bottom:16px}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
@media(max-width:640px){.field-row{grid-template-columns:1fr}}
.field label{display:block;font-size:.85rem;font-weight:600;color:var(--ink);margin-bottom:.35rem}
.field input,.field textarea,.field select{width:100%;padding:.8rem 1rem;border:1px solid var(--line);border-radius:12px;font-family:inherit;font-size:.95rem;background:#fff}
.field input:focus,.field textarea:focus,.field select:focus{outline:none;border-color:var(--emerald);box-shadow:0 0 0 3px rgba(20,143,143,.15)}
.info-row{display:flex;gap:.8rem;align-items:flex-start;padding:16px 0;border-bottom:1px solid var(--line)}
.info-row .ic{width:40px;height:40px;border-radius:10px;background:#eef4fb;color:var(--navy);display:grid;place-items:center;flex:0 0 auto}
.info-row .l{font-size:.78rem;color:var(--muted)}
.info-row .v{font-weight:600;color:var(--ink)}
footer{background:var(--ink);color:#c2cddd;padding:60px 0 28px;font-size:.9rem}
.foot-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:32px;padding-bottom:36px;border-bottom:1px solid rgba(255,255,255,.1)}
.foot-grid h4{color:#fff;font-size:.85rem;text-transform:uppercase;letter-spacing:.1em;margin-bottom:1rem;font-weight:600}
.foot-grid a{display:block;color:#9fb0c6;margin-bottom:.55rem;overflow-wrap:anywhere}
.foot-grid a:hover{color:#fff}
.foot-logo img{height:40px;width:auto;max-width:none;margin-bottom:1rem}
.foot-bottom{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-top:24px;font-size:.8rem;color:#8595ac}
.bare-head{background:#fff;border-bottom:1px solid var(--line)}
.bare-head .wrap{display:flex;align-items:center;justify-content:space-between;height:72px}
.bare-head .back{color:var(--muted);font-size:.9rem;font-weight:500}
.bare-head .back:hover{color:var(--navy)}
.bare-foot{background:var(--ink);color:#9fb0c6;font-size:.85rem}
.bare-foot .wrap{padding:26px 22px}
.bare-foot a{color:#9fb0c6}
.bare-foot a:hover{color:#fff}
.disclaimer{font-size:.76rem;color:#7889a1;margin-top:14px;line-height:1.6}
.site-credit{font-size:.74rem;color:#7889a1;margin-top:12px}
.site-credit a{color:#9fb0c6}
.site-credit a:hover{color:#fff}
.faq{display:flex;flex-direction:column;gap:.4rem}
.fq{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px 20px}
.fq h3{font-size:1.02rem;margin-bottom:.4rem;color:var(--ink)}
.fq p{color:#33465f;font-size:.94rem}
.own{background:linear-gradient(160deg,var(--navy),#061a30);border-radius:22px;padding:46px;color:#fff;display:grid;grid-template-columns:1.4fr auto;gap:32px;align-items:center;box-shadow:var(--shadow)}
.own .eyebrow{color:#4fc2c2}
.own h2{color:#fff;margin-top:.4rem;font-size:clamp(1.45rem,3vw,2rem)}
.own p{color:#c6d2e2;margin-top:1rem;max-width:52ch}
@media(max-width:760px){.own{grid-template-columns:1fr;padding:34px}}
.reveal{opacity:0;transform:translateY(22px);transition:.7s cubic-bezier(.2,.7,.2,1)}
.reveal.in{opacity:1;transform:none}
@media(max-width:960px){
  .hero-grid{grid-template-columns:1fr;gap:38px;padding:56px 0 64px}
  .feat,.contact-grid{grid-template-columns:1fr;gap:30px}
  .svc-grid{grid-template-columns:1fr}
  .team-grid,.values,.blog-grid{grid-template-columns:repeat(2,1fr)}
  .rev-grid,.prob-grid,.prob-grid.two{grid-template-columns:1fr}
  .steps{grid-template-columns:1fr 1fr}
  .member.wide{grid-column:span 2}
  .foot-grid{grid-template-columns:1fr 1fr}
}
@media(max-width:640px){
  .wrap{padding:0 28px}
  .nav-links,.nav-phone,.nav-portal{display:none}
  .nav-cta .btn-primary{padding:.6rem 1.05rem;font-size:.85rem}
  .cta-long{display:none}.cta-short{display:inline}
  .nav{gap:10px}
  .nav-cta{gap:1.05rem}
  .burger{margin-right:2px}
  .burger{display:flex}
  .nav-links.open{display:flex;position:absolute;top:74px;left:0;right:0;flex-direction:column;background:#fff;padding:18px 22px;gap:1rem;border-bottom:1px solid var(--line);box-shadow:var(--shadow-sm)}
  .nav-dd{padding:0;width:100%}
  .nav-dd>button{width:100%;justify-content:flex-start;font-weight:600;color:var(--navy)}
  .nav-dd>button:after{display:none}
  .nav-dd-menu{display:flex;position:static;border:0;box-shadow:none;padding:4px 0 2px 14px;min-width:0;background:none}
  .nav-dd-menu a{padding:6px 0;white-space:normal}
  section{padding:60px 0}
  .steps,.team-grid,.values,.blog-grid{grid-template-columns:1fr}
  .foot-grid{grid-template-columns:1fr 1fr;gap:24px}
  .foot-logo{grid-column:span 2}
  .hc-stats{grid-template-columns:1fr}
  .member.wide{grid-column:span 1;flex-direction:column;text-align:center}
  .member.wide{align-items:center}
  .member.wide .av{margin:0 auto 14px}
  .member.wide .photo{margin:0 auto 14px}
  .tb-item .n{font-size:1.25rem}
  .tl{grid-template-columns:1fr;gap:6px}
  .tl:before{display:none}
  .tl .yr{text-align:left}
  .tl .yr:after{display:none}
}
`;

// Grouped nav. Flat lists ran out of room once the city pages and the snapshot
// landed, so Services and Tools became dropdowns: 6 top-level items, everything reachable.
const NAV = [
  {href:'about.html', label:'About'},
  {label:'Services', href:'services.html', children:[
    ['services.html','Services &amp; pricing'],
    ['buyers-agent-brisbane.html','Buyers agent Brisbane'],
    ['buyers-agent-adelaide.html','Buyers agent Adelaide'],
  ]},
  {label:'Tools', href:'buying-power.html', children:[
    ['buying-power.html','Buying power calculator'],
    ['property-readiness.html','Property readiness snapshot'],
    ['tracker.html','CapitalVue Portfolio'],
  ]},
  {href:'team.html', label:'Team'},
  {href:'blog.html', label:'Blog'},
  {href:'contact.html', label:'Contact'},
];
const navItem = (n, active) => {
  if(!n.children) return `<a href="${n.href}"${active===n.href?' class="active"':''}>${n.label}</a>`;
  const on = n.children.some(c=>c[0]===active);
  return `<div class="nav-dd${on?' on':''}">
        <button type="button" aria-haspopup="true" aria-expanded="false">${n.label}</button>
        <div class="nav-dd-menu">${n.children.map(c=>`<a href="${c[0]}"${active===c[0]?' class="active"':''}>${c[1]}</a>`).join('')}</div>
      </div>`;
};

// noCta drops the phone number and the Book a call button. Used by the noted pages,
// where the visitor has just said they are not buying.
const header = (active, noCta) => `
<header>
  <div class="wrap nav">
    <a class="logo" href="index.html"><img src="${LOGO_DARK}" alt="CapitalVue"></a>
    <nav class="nav-links" id="navlinks">
      ${NAV.map(n=>navItem(n, active)).join('\n      ')}
      <a class="nav-m" href="https://clientportal.capitalvue.com.au/" target="_blank" rel="noopener">Client portal</a>
      <a class="nav-m" href="tel:+61499484727">Call 0499 484 727</a>
    </nav>
    <div class="nav-cta">
      ${noCta?'':'<a class="nav-phone" href="tel:+61499484727">0499 484 727</a>'}
      <a class="btn btn-navy nav-portal" href="https://clientportal.capitalvue.com.au/" target="_blank" rel="noopener">Client portal</a>
      ${noCta?'':'<a class="btn btn-primary" href="contact.html#book">Book a call</a>'}
      <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;

const bareHeader = `
<header class="bare-head"><div class="wrap">
  <a class="logo" href="index.html"><img src="${LOGO_DARK}" alt="CapitalVue"></a>
  <a class="back" href="index.html">← Back to site</a>
</div></header>`;
const bareFooter = `
<footer class="bare-foot"><div class="wrap">
  <p style="margin-bottom:.5rem">CapitalVue Pty Ltd · ABN 56 671 085 028 · 28 Bovelles St, Camp Hill QLD 4152 · <a href="mailto:info@capitalvue.com.au">info@capitalvue.com.au</a> · 0499 484 727</p>
  <p><a href="privacy-policy.html">Privacy Policy</a> · <a href="terms-and-conditions.html">Terms &amp; Conditions</a> · <a href="aml-ctf-statement.html">AML/CTF Statement</a> · <a href="https://g.page/r/CYYd0G3qyAejEBE" target="_blank" rel="noopener">Find us on Google</a> · <a href="https://g.page/r/CYYd0G3qyAejEBE/review" target="_blank" rel="noopener">Leave us a Google review</a> · <a href="index.html">Home</a> · © 2026 CapitalVue Pty Ltd</p>
  <p class="site-credit">SEO &amp; AI search by <a href="https://lumilogicmedia.com/" rel="sponsored">LumiLogic Media</a> · <a href="https://lumilogicmedia.com/website-check" rel="sponsored">Free website check</a></p>
</div></footer>`;
const footer = () => `
<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <div class="foot-logo"><img src="${LOGO_WHITE}" alt="CapitalVue"></div>
        <p class="serif" style="color:#7fd6d6;font-size:1.05rem;margin-bottom:.6rem">Build a portfolio. Create a legacy.</p>
        <p style="color:#9fb0c6;max-width:34ch">A licensed buyers agency helping Australians build property portfolios, and prove they're working.</p>
        <div class="socials">
          <a href="https://www.facebook.com/capitalvueinvestments" target="_blank" rel="noopener" aria-label="Facebook"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.95.93-1.95 1.87v2.25h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.1 24 12.07Z"/></svg></a>
          <a href="https://www.instagram.com/capitalvueinvestments/" target="_blank" rel="noopener" aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://www.linkedin.com/company/capitalvue-pty-ltd/" target="_blank" rel="noopener" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg></a>
          <a href="https://maps.google.com/?cid=11747579062209486214" target="_blank" rel="noopener" aria-label="CapitalVue on Google, 5.0 from 28 reviews"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1H12v3.2h5.35c-.5 2.4-2.6 3.9-5.35 3.9a6.2 6.2 0 1 1 0-12.4c1.55 0 2.95.57 4.03 1.5l2.4-2.4A9.6 9.6 0 0 0 12 2.4a9.6 9.6 0 1 0 0 19.2c5.3 0 9.6-3.6 9.6-9.6 0-.3-.1-.6-.25-.9z"/></svg></a>
        </div>
      </div>
      <div>
        <h4>Explore</h4>
        <a href="about.html">About</a><a href="services.html">Services &amp; pricing</a>
        <a href="buying-power.html">Buying power calculator</a>
        <a href="buyers-agent-brisbane.html">Buyers agent Brisbane</a>
        <a href="buyers-agent-adelaide.html">Buyers agent Adelaide</a>
        <a href="property-readiness.html">Property readiness snapshot</a>
        <a href="tracker.html">CapitalVue Portfolio</a><a href="team.html">Our team</a><a href="blog.html">Blog</a>
      </div>
      <div>
        <h4>Account</h4>
        <a href="https://app.capitalvue.com.au/portfoliologic/login/" target="_blank" rel="noopener">CapitalVue Portfolio login</a>
        <a href="https://clientportal.capitalvue.com.au/" target="_blank" rel="noopener">Client portal</a>
        <a href="contact.html#book">Book a strategy call</a>
      </div>
      <div>
        <h4>Contact</h4>
        <a href="mailto:info@capitalvue.com.au">info@capitalvue.com.au</a>
        <a href="tel:+61499484727">0499 484 727</a>
        <a href="https://maps.app.goo.gl/s9fyPFnemrxc4oq56" target="_blank" rel="noopener">28 Bovelles St, Camp Hill QLD 4152</a>
        <a href="https://g.page/r/CYYd0G3qyAejEBE" target="_blank" rel="noopener">Find us on Google</a>
        <a href="https://g.page/r/CYYd0G3qyAejEBE/review" target="_blank" rel="noopener">Leave us a Google review</a>
        <span style="color:#9fb0c6;display:block;margin-top:.4rem">Licensed: QLD 4769773 · SA 335016</span>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 CapitalVue. All rights reserved.</span>
      <span><a href="terms-and-conditions.html" style="color:#9fb0c6">Terms &amp; Conditions</a> &nbsp;·&nbsp; <a href="privacy-policy.html" style="color:#9fb0c6">Privacy Policy</a> &nbsp;·&nbsp; <a href="aml-ctf-statement.html" style="color:#9fb0c6">AML/CTF Statement</a></span>
    </div>
    <p class="disclaimer">*Performance note: the +16.44% figure reflects the combined change in market value across CapitalVue's 23 settled client purchases since acquisition (first purchase May 2024), measured as at July 2026. It is a portfolio-wide capital growth figure, not an annualised or compounding rate, and is shown for illustration only. Past performance is not a reliable indicator of future performance. Property investment carries risk. This website is general information only and does not constitute financial, investment, legal or tax advice; seek independent advice for your circumstances.</p>
    <p class="site-credit">SEO &amp; AI search by <a href="https://lumilogicmedia.com/" rel="sponsored">LumiLogic Media</a> · <a href="https://lumilogicmedia.com/website-check" rel="sponsored">Free website check</a></p>
  </div>
</footer>`;

const SCRIPT = `
<script>
/* HubSpot form submit listener -> dataLayer (for GA4 generate_lead via GTM). Handles the native HubSpot embed on the contact page. */
(function(){window.dataLayer=window.dataLayer||[];var hsFired=false,mtgFired=false;window.addEventListener("message",function(e){var d=e&&e.data;if(typeof d==="string"){try{d=JSON.parse(d);}catch(_){return;}}if(!d||typeof d!=="object")return;var fn=d.eventName,ty=d.type;if(ty==="hsFormCallback"&&(fn==="onFormSubmit"||fn==="onFormSubmitted")){if(!hsFired){hsFired=true;window.dataLayer.push({event:"hs_form_submitted",form_source:"hubspot_embed"});}}if(d.meetingBookSucceeded||fn==="meetingBookSucceeded"){if(!mtgFired){mtgFired=true;window.dataLayer.push({event:"hs_meeting_booked"});}}});})();
var burger=document.getElementById("burger"),nav=document.getElementById("navlinks");
if(burger&&nav){burger.addEventListener("click",function(){nav.classList.toggle("open");});
nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("open");});});}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.12});
document.querySelectorAll(".reveal").forEach(function(el){io.observe(el);});
var FEAT=${JSON.stringify(PURCHASES.map(function(p){return {img:p.img,type:p.type,loc:p.loc,grow:p.grow};}))};
var featEl=document.getElementById("featCards");
if(featEl&&FEAT.length>2){
  var fi=0;
  var card=function(p){return '<a class="fcard" href="#purchases"><div class="fimg"><img loading="lazy" decoding="async" src="'+p.img+'" alt="'+p.type+' secured in '+p.loc+'"></div><div class="fbd"><div class="ftype">'+p.type+'</div><div class="floc">'+p.loc+'</div><div class="fgrow">'+p.grow+' <span>since purchase</span></div></div></a>';};
  var mq=window.matchMedia("(prefers-reduced-motion:reduce)");
  if(!mq.matches){setInterval(function(){
    fi=(fi+2)%FEAT.length;
    featEl.classList.add("fade");
    setTimeout(function(){
      var a=FEAT[fi],b=FEAT[(fi+1)%FEAT.length];
      featEl.innerHTML=card(a)+card(b);
      featEl.classList.remove("fade");
    },460);
  },4600);}
}
function hsCtx(n){var c={pageUri:location.href,pageName:n||document.title},p=document.cookie.split(";");for(var i=0;i<p.length;i++){var k=p[i].trim();if(k.indexOf("hubspotutk=")===0){c.hutk=k.slice(11);break;}}return c;}
var HS="https://api-ap1.hsforms.com/submissions/v3/integration/submit/45491120/9732e175-6e3c-4fd5-be4c-0ea2341cd65e";
document.querySelectorAll("form[data-hs]").forEach(function(f){
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var data=Object.fromEntries(new FormData(f).entries());
    if(data.service){ data.message=(data.message?data.message+" ":"")+"[Interested in: "+data.service+"]"; delete data.service; }
    var fields=Object.keys(data).filter(function(k){return data[k];}).map(function(k){return {name:k,value:data[k]};});
    var btn=f.querySelector("button[type=submit]"); var lbl=btn?btn.textContent:"";
    if(btn){btn.disabled=true;btn.textContent="Sending...";}
    fetch(HS,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:fields,context:hsCtx()})})
    .then(function(r){ if(!r.ok){throw new Error("bad");} f.innerHTML='<div style="text-align:center;padding:1.5rem 0"><h3 style="color:var(--ink);font-family:Fraunces,serif">Thank you</h3><p style="margin-top:.5rem">We have your details and will be in touch shortly.</p></div>'; })
    .catch(function(){ if(btn){btn.disabled=false;btn.textContent=lbl||"Try again";} alert("Sorry, something went wrong. Please email info@capitalvue.com.au and we will respond right away."); });
  });
});
</script>`;

// Service area: Adelaide and South East Queensland only. Never WA. Kept as
// cities/regions, not whole states, so answer engines do not infer statewide cover.
const AREA_SERVED = [
  {"@type":"City","name":"Adelaide","containedInPlace":{"@type":"State","name":"South Australia"}},
  {"@type":"AdministrativeArea","name":"South East Queensland","containedInPlace":{"@type":"State","name":"Queensland"}}
];
// People who author content or represent clients. Andrew is deliberately
// left out until his consent to public naming is confirmed (HANDOVER.md).
const PEOPLE = {
  brad:{"@type":"Person","@id":BASE+"team.html#brad","name":"Brad Reece","jobTitle":"Founder & CEO","url":BASE+"team.html#brad","image":BASE+"assets/team-brad.png","worksFor":{"@id":BASE+"#organisation"}},
  rebecca:{"@type":"Person","@id":BASE+"team.html#dr-rebecca-cox","name":"Dr Rebecca Cox","honorificPrefix":"Dr","jobTitle":"Owner-Occupier Buyers Agent","url":BASE+"team.html#dr-rebecca-cox","image":BASE+"assets/team-bec.png","worksFor":{"@id":BASE+"#organisation"}},
  tony:{"@type":"Person","@id":BASE+"team.html#tony","name":"Tony Eaton","jobTitle":"Buyers Agent","url":BASE+"team.html#tony","image":BASE+"assets/team-tony.png","worksFor":{"@id":BASE+"#organisation"}}
};
const PEOPLE_REFS = Object.values(PEOPLE).map(x=>({"@id":x["@id"]}));
// Visible byline name -> schema person. Default byline is "Brad".
const AUTHOR_KEY = n => /rebecca/i.test(n||'') ? 'rebecca' : /tony/i.test(n||'') ? 'tony' : 'brad';
const ORG_SCHEMA = {"@context":"https://schema.org","@type":"RealEstateAgent","@id":BASE+"#organisation","name":"CapitalVue","description":"Licensed Australian buyers agency helping busy Australians buy investment property and homes, with real-time portfolio tracking.","url":BASE,"logo":BASE+"assets/cv-logo-stacked.png","image":BASE+"assets/og.jpg","telephone":"+61499484727","email":"info@capitalvue.com.au","priceRange":"$$$","address":{"@type":"PostalAddress","streetAddress":"28 Bovelles St","addressLocality":"Camp Hill","addressRegion":"QLD","postalCode":"4152","addressCountry":"AU"},"areaServed":AREA_SERVED,"knowsAbout":["Buyers agent services","Residential property valuation","Property due diligence","Auction bidding","Property investment"],"founder":{"@id":BASE+"team.html#brad"},"employee":PEOPLE_REFS,"sameAs":["https://www.facebook.com/capitalvueinvestments","https://www.instagram.com/capitalvueinvestments/","https://www.linkedin.com/company/capitalvue-pty-ltd/","https://maps.google.com/?cid=11747579062209486214","https://g.page/r/CYYd0G3qyAejEBE"],"hasMap":"https://maps.google.com/?cid=11747579062209486214"};
const esc = s => String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/"/g,'&quot;');
const CRUMB = {
  'about.html':'About','services.html':'Services & pricing','tracker.html':'CapitalVue Portfolio',
  'buying-power.html':'Buying Power Calculator','evaluate-and-negotiate.html':'Evaluate and Negotiate','evaluate-only.html':'Evaluate Only',
  'buyers-agent-brisbane.html':'Buyers Agent Brisbane','buyers-agent-adelaide.html':'Buyers Agent Adelaide',
  'team.html':'Team','blog.html':'Blog','contact.html':'Contact',
  'terms-and-conditions.html':'Terms & Conditions','privacy-policy.html':'Privacy Policy','aml-ctf-statement.html':'AML/CTF Statement',
  'why-no-price.html':'Why there is no price'
};
const bcList = items => ({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items.map((it,i)=>({"@type":"ListItem","position":i+1,"name":it.name,"item":it.url}))});
const page = (title, desc, body, active, pathName, schema, opts) => {
  const bare = !!(opts && opts.bare);
  const og = opts||{};
  const ogTitle = og.ogTitle || title;
  const ogDesc = og.ogDesc || desc;
  const ogImage = BASE + (og.ogImage || 'assets/og.jpg');
  const url = BASE + (pathName==='index.html'?'':(pathName||''));
  const extra = schema ? (Array.isArray(schema)?schema:[schema]) : [];
  let crumbLd = null;
  if (pathName && pathName!=='index.html') {
    const items = [{name:'Home',url:BASE}];
    const post = pathName.indexOf('post-')===0 ? ARTICLES.find(a=>'post-'+a.slug+'.html'===pathName) : null;
    if (post) {
      items.push({name:'Blog',url:BASE+'blog.html'});
      items.push({name:post.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'"),url});
    } else {
      items.push({name:CRUMB[pathName]||title.split('|')[0].replace(/&amp;/g,'&').trim(),url});
    }
    crumbLd = bcList(items);
  }
  const ld = [ORG_SCHEMA, ...extra, ...(crumbLd?[crumbLd]:[])];
  return `<!DOCTYPE html>
<html lang="en-AU"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${(opts&&opts.noindex)?(opts.nofollow?'noindex, nofollow':'noindex,follow'):'index,follow,max-image-preview:large'}">
${(opts&&opts.baseHref)?'<base href="/">':''}<!-- 404 only. Netlify serves 404.html for ANY missing path, so at /wp-content/uploads/x/y.png every relative href on this page would resolve against that directory and 404 again. 79 legacy redirect entries sit at subpath depth, and this page exists to recover exactly that traffic. -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="CapitalVue">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="icon" type="image/png" href="${FAVICON}">
<link rel="apple-touch-icon" href="${FAVICON}">
<meta name="theme-color" content="#092a4b">
<meta name="color-scheme" content="only light"><!-- Opts out of browser auto-dark. Without it some phone browsers invert the palette: white header to black, navy hero to pale blue. -->
<meta name="facebook-domain-verification" content="17ylvcghlmyioj9ehbiswnt20svyf2">
<link rel="preload" href="assets/fonts/poppins-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS.trim()}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<!-- Tags (GTM + GA4 + Meta pixel + Microsoft Clarity) load on the production host only, to keep deploy-preview and non-www traffic out of analytics. NOTE: if a GA4 tag is ever added inside GTM container GTM-WFV2RRJZ, remove the gtag block below to avoid double-counting.
     SPEED (16/11/2026): Clarity and the HubSpot tracking script load through cvLate(), on the first interaction or 5s after load, whichever comes first. The GA4 library is no longer fetched here: GTM fetches it for G-MB36F9MP7P because its GA4 event tags use that ID, and the gtag('config') below still sends the page view through it. If those GTM tags are ever removed, restore the gtag/js script element.
     META: the base pixel is hardcoded here, NOT delivered by GTM. The GTM tag 'Meta Pixel - Base Code' MUST stay paused or PageView fires twice. GTM should carry Meta EVENT tags only, which reuse this fbq. -->
<script>window.cvLate=(function(){var q=[],done=0,ev=['pointerdown','keydown','touchstart','scroll','mousemove'],i;function go(){if(done)return;done=1;for(var k=0;k<ev.length;k++)removeEventListener(ev[k],go,true);for(var j=0;j<q.length;j++){try{q[j]()}catch(e){}}}for(i=0;i<ev.length;i++)addEventListener(ev[i],go,{capture:true,passive:true});addEventListener('load',function(){setTimeout(go,5000)});return function(f){done?f():q.push(f)}})();(function(){var d=document;window.dataLayer=window.dataLayer||[];if(!/(^|\.)capitalvue\.com\.au$/i.test(location.hostname))return;(function(w,s,l,i){w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,'script','dataLayer','GTM-WFV2RRJZ');function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','G-MB36F9MP7P');!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,d,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','440670218340973');fbq('track','PageView');(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};cvLate(function(){t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);});})(window,d,"clarity","script","zb95vo2j4f");})();</script>
<!-- End tags -->
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WFV2RRJZ" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${bare?bareHeader:header(active, !!(opts&&opts.noCta))}
${body}
${bare?bareFooter:footer()}
${bare?'':SCRIPT}
<!-- Start of HubSpot Embed Code -->
<script>(window.cvLate||function(f){f()})(function(){var s=document.createElement('script');s.id='hs-script-loader';s.async=true;s.src='https://js-ap1.hs-scripts.com/45491120.js';document.body.appendChild(s);});</script>
<!-- End of HubSpot Embed Code -->
</body></html>`;
};

const check = (color='#4fc2c2') => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="m5 12 5 5 9-11" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const pageHero = (crumb,eyebrow,h1,p) => `
<section class="page-hero"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> / ${crumb}</div>
  <span class="eyebrow">${eyebrow}</span>
  <h1 class="serif">${h1}</h1>
  <p>${p}</p>
</div></section>`;

const trustbar = `
<div class="trustbar"><div class="wrap">
  <div class="tb-item"><span class="n"><b>$21.31M</b></span><span class="l">Property secured</span></div>
  <div class="tb-item"><span class="n"><b>23</b> settled</span><span class="l">Client purchases</span></div>
  <div class="tb-item"><span class="n"><b>+16.44%</b></span><span class="l">Capital growth (settled)*</span></div>
  <div class="tb-item"><span class="n">5.0 <span class="stars">★</span></span><span class="l">From 28 Google reviews</span></div>
  <div class="tb-item"><span class="n">QLD · SA</span><span class="l">Fully licensed</span></div>
</div></div>`;

const REVIEWS = [
  ['CA','#6d3bf0','Chris Anderson','Local Guide · Verified Google review',"Having worked with other buyers agents before, Brad is on another level. We wouldn't look back. He saved us from making a foolish mistake, that level of integrity and professional conviction is rare."],
  ['SJ','#148f8f','Stephen Jacobsen','Verified Google review',"After months of open houses we were about to give up. We engaged Brad and within weeks we had a contract. He fought hard for our best interests and secured us a fantastic investment property."],
  ['SR','#092a4b','Shaun David Randles','Verified Google review',"Hiring Brad was the secret weapon we needed. His brilliance in negotiating and thorough due diligence meant the deal was signed in under one week. Stress-free and worth every cent."],
  ['X','#c9a24b','Xavier','Verified Google review',"There is no one better than Brad if you're wanting to build a property portfolio. We purchased interstate and secured an asset that is already growing in value at pace."],
  ['AT','#148f8f','Anna Thompson','Local Guide · Verified Google review',"It has been absolutely seamless from day one. Brad made the whole search super simple. We'd 100% recommend him to anyone looking to save time, energy and money."],
  ['RO','#6d3bf0',"Rosie O'Connor",'Verified Google review',"I used Brad to purchase my first investment property and it made the process so easy. He handles everything and explains it all in so much detail. Highly recommend."],
];
const revCard = r => `<div class="rev reveal"><div class="stars">★★★★★</div><q>${r[4]}</q><div class="who"><span class="av" style="background:${r[1]}">${r[0]}</span><span><span class="nm">${r[2]}</span><span class="src">${r[3]}</span></span></div></div>`;

const HOME_FAQ = [
 {q:'What does a buyers agent do?',
  a:'A buyers agent acts only for the buyer. We set the strategy and the brief, search on and off market, run the due diligence, negotiate or bid at auction, and oversee settlement through to a tracked property. What each service includes is on our <a href="services.html">services and pricing page</a>.'},
 {q:'How much does CapitalVue charge?',
  a:'Our fees are fixed and published. The Full Buyers Agent Service is $19,500 inc GST, Evaluate and Negotiate is $11,500, Evaluate Only is $7,000 and the Auction Bidding Service is $1,650 per auction. Every fee, the payment split and what it covers is on our <a href="services.html">services and pricing page</a>.'},
 {q:'Do you work with home buyers or only investors?',
  a:'Both. Investment purchases are led by founder Brad Reece, and owner-occupier purchases are led by Dr Rebecca Cox, our Owner-Occupier Buyers Agent. Tony Eaton guides buyers relocating to Brisbane from interstate or overseas. See <a href="services.html">who each service is for</a>.'},
 {q:'Which areas do you buy in?',
  a:'South East Queensland and Adelaide, under real estate licences in Queensland and South Australia. Current market data and a selection of client purchases, with prices paid and current values, are on our <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> and <a href="buyers-agent-adelaide.html">Adelaide buyers agent</a> pages.'},
 {q:'Can you assess or negotiate a property I have already found?',
  a:'Yes. With <a href="evaluate-only.html">Evaluate Only</a> you run the negotiation and we supply the price evidence from settled sales, the risk checks and an offer strategy. With <a href="evaluate-and-negotiate.html">Evaluate and Negotiate</a> we price each shortlisted property and deal with the selling agent for you.'},
 {q:'What happens after settlement?',
  a:'We oversee settlement, and for investors we connect a vetted property manager to find a tenant. Once you have bought with us we load the property into <a href="tracker.html">CapitalVue Portfolio</a>: live market value, loans, expenses and an EOFY report for your accountant, with access set up at settlement.'}
];

const ctaBand = `
<section id="book"><div class="wrap"><div class="cta reveal">
  <span class="eyebrow" style="color:#4fc2c2">Get in touch</span>
  <h2 class="serif">Let's talk about your next property.</h2>
  <p>Tell us where you are at and we will tell you what we would look at next. You will hang up with a plan, not more questions.</p>
  <div class="hero-actions"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="tel:+61499484727">Call 0499 484 727</a></div>
</div></div></section>`;

/* ---------------- INDEX ---------------- */
const indexBody = `
<section class="hero" style="padding:0"><div class="wrap hero-grid">
  <div class="reveal in">
    <span class="eyebrow" style="color:#4fc2c2">Licensed buyers agency · QLD · SA</span>
    <h1>We buy the right property for <em>busy Australians</em>, investment or home.</h1>
    <p class="slogan">Build a portfolio. Create a legacy.</p>
    <p class="sub">Stop losing out on offers and second-guessing the market. Whether you're building an investment portfolio or buying the home you'll live in, we find, negotiate and secure the right property for you.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="#how">See how it works</a></div>
    <div class="hero-trust"><span class="stars">★★★★★</span><span>5.0 from 28 Google reviews · $21.31M secured for clients</span></div>
  </div>
  <div class="hcard reveal in">
    <div class="hc-top"><div class="hc-badge"><span class="dot">✓</span> Client portfolio · settled</div><span class="hc-tag">Live data</span></div>
    <div class="hc-stats">
      <div class="hc-stat"><div class="ic" style="background:#eef0ff;color:#6d3bf0">◈</div><div class="n">23</div><div class="l">Properties secured &amp; settled</div></div>
      <div class="hc-stat"><div class="ic" style="background:#eef0ff;color:#6d3bf0">⌂</div><div class="n">$21.31M</div><div class="l">Total purchase value</div></div>
      <div class="hc-stat"><div class="ic" style="background:#e3f4f4;color:#148f8f">↗</div><div class="n" style="color:#148f8f">+16.44%</div><div class="l">Capital growth on settled*</div></div>
    </div>
    <div class="hc-foot">*See performance note below. Past performance is not a reliable indicator of future performance.</div>
  </div>
</div></section>
${featBand}
${trustbar}
<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Who we help</span><h2 class="serif">Investors and home buyers, both looked after.</h2><p>Whatever you're buying, you get the same rigour: the right property, well bought, with a team on your side of the table.</p></div>
  <div class="prob-grid" style="grid-template-columns:1fr 1fr">
    <div class="prob reveal"><h3>Building an investment portfolio</h3><p>Data-led acquisition, structuring and real-time performance tracking, led by founder Brad Reece. Grow with confidence and know exactly how every asset is performing.</p></div>
    <div class="prob reveal"><h3>Buying the home you'll live in</h3><p>Owner-occupier search, evaluation and negotiation, led by Dr Rebecca Cox, so you secure the right home at the right price without the stress or the guesswork.</p></div>
  </div>
  <p style="text-align:center;color:var(--muted);font-size:.92rem;margin-top:20px">Relocating to Brisbane from interstate or overseas? Tony guides both investors and home buyers through the move.</p>
</div></section>
<section id="problem"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Sound familiar?</span><h2 class="serif">Buying investment property alone is exhausting, and expensive when you get it wrong.</h2></div>
  <div class="prob-grid">
    <div class="prob reveal"><div class="q">"We were tired of losing out on several offers and started to put in emotional bids."</div><h3>Missing out, over and over</h3><p>Weekend after weekend at open homes, out-negotiated by agents who do this for a living. Real client, real words.</p></div>
    <div class="prob reveal"><div class="q">"It all seemed too much, so I kept avoiding investing."</div><h3>Paralysed by the risk</h3><p>The stakes feel too high to guess, and generic advice doesn't give you the confidence to act.</p></div>
    <div class="prob reveal"><div class="q">"How do I even tell if this is a fair price?"</div><h3>Flying blind on value</h3><p>Without the data and the network, you can't see what a property is really worth. <a href="why-no-price.html" style="color:var(--emerald);font-weight:600">Why there is no price on the listing →</a></p></div>
  </div>
</div></section>
<section id="how" class="bg-paper"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">The CapitalVue process</span><h2 class="serif">We handle the heavy lifting, from strategy to settled and tenanted.</h2><p>One team, one accountable point of contact, and a vetted network of specialists behind every purchase.</p></div>
  <div class="steps">
    <div class="step reveal"><div class="num">01</div><h3>Strategy</h3><p>We map your goals, borrowing capacity and structure with our data-driven approach, and build a clear investment brief.</p></div>
    <div class="step reveal"><div class="num">02</div><h3>Search &amp; due diligence</h3><p>We source on and off market, run comprehensive due diligence, and inspect virtually or on the ground, interstate included.</p></div>
    <div class="step reveal"><div class="num">03</div><h3>Negotiate &amp; secure</h3><p>We negotiate hard or bid at auction on your behalf, and fight for terms that protect your interests.</p></div>
    <div class="step reveal"><div class="num">04</div><h3>Settle &amp; track</h3><p>We oversee settlement, connect a vetted property manager to find a tenant, and put the asset on your live dashboard.</p></div>
  </div>
  <p style="text-align:center;max-width:760px;margin:34px auto 0">We buy across South East Queensland and South Australia. Most of our work runs through our <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> and <a href="buyers-agent-adelaide.html">Adelaide buyers agent</a> desks, where you can see the current market data and a selection of client purchases in each state, with prices paid and current values.</p>
  <p style="text-align:center;max-width:760px;margin:14px auto 0">Want to see the search from your side? <a href="portal-demo.html" style="color:var(--emerald);font-weight:600">Try the client portal demo</a>, built with sample data.</p>
  <div style="text-align:center;margin-top:26px"><a class="btn btn-primary" href="services.html">See services &amp; pricing</a></div>
</div></section>
<section><div class="wrap">
  <div class="own reveal">
    <div>
      <span class="eyebrow">The CapitalVue difference</span>
      <h2 class="serif">Most buyers agents disappear at settlement. We hand you the keys and the data.</h2>
      <p>Every CapitalVue purchase client gets exclusive access to CapitalVue Portfolio, our platform that tracks your equity, yield and growth in real time, so you always know your next move.</p>
    </div>
    <div><a class="btn btn-primary" href="tracker.html">See the platform</a></div>
  </div>
</div></section>
<section id="purchases" class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Recent client purchases</span><h2 class="serif">Real assets, already working.</h2><p>A selection of settled purchases we've secured for clients, with growth since acquisition.*</p></div>
  <div class="buys">
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.morning}" alt="Investment property secured in Morningside, QLD"></div><div class="bd"><div class="sub2">Investment purchase</div><div class="loc">Morningside, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$1,925,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,990,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+3.38%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.carina}" alt="Investment property secured in Carina Heights, QLD"></div><div class="bd"><div class="sub2">Investment purchase</div><div class="loc">Carina Heights, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$944,500</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,250,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+32.35%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.taigum}" alt="Investment property secured in Taigum, QLD"></div><div class="bd"><div class="sub2">Investment purchase</div><div class="loc">Taigum, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$865,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,050,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+21.39%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.chapel}" alt="Investment property secured in Chapel Hill, QLD"></div><div class="bd"><div class="sub2">Investment purchase</div><div class="loc">Chapel Hill, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$1,642,500</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,840,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+12.02%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.keperra}" alt="Home secured in Keperra, QLD"></div><div class="bd"><div class="sub2">Owner-occupier home</div><div class="loc">Keperra, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$1,160,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,260,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+8.62%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.stmorris}" alt="Investment property secured in St Morris, SA"></div><div class="bd"><div class="sub2">Investment purchase</div><div class="loc">St Morris, SA</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$1,507,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,720,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+14.13%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.petigrain}" alt="Home secured in Palmwoods, QLD"></div><div class="bd"><div class="sub2">Owner-occupier home</div><div class="loc">Palmwoods, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$1,070,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,170,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+9.35%</div></div></div></div></div>
    <div class="buy reveal"><div class="img"><img loading="lazy" decoding="async" src="${BUY.wellington}" alt="Investment apartment secured in Kangaroo Point, QLD"></div><div class="bd"><div class="sub2">Investment purchase · apartment</div><div class="loc">Kangaroo Point, QLD</div><div class="figs"><div class="fig"><div class="l">Paid</div><div class="v">$850,000</div></div><div class="fig"><div class="l">Value</div><div class="v">$1,193,000</div></div><div class="fig"><div class="l">Growth</div><div class="v up">+40.35%</div></div></div></div></div>
  </div>
  <p style="text-align:center;color:var(--muted);font-size:.8rem;margin-top:22px">Growth reflects current estimated value versus purchase price, as at July 2026. Past performance is not a reliable indicator of future performance.</p>
</div></section>
<section id="reviews"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">★★★★★ &nbsp;5.0 from 28 Google reviews</span><h2 class="serif">Clients don't just recommend CapitalVue. They come back.</h2></div>
  <div class="rev-grid">${REVIEWS.map(revCard).join('')}</div>
  <div class="rev-cta"><a class="btn btn-ghost" href="https://maps.app.goo.gl/s9fyPFnemrxc4oq56" target="_blank" rel="noopener">Read all reviews on Google →</a></div>
</div></section>

<section style="background:#f4f7fb" id="faq"><div class="wrap" style="max-width:860px">
  <div class="sec-head center reveal"><h2 class="serif">Common questions</h2></div>
  <div class="faq">
${HOME_FAQ.map(f=>`    <div class="fq"><h3>${f.q}</h3><p>${f.a}</p></div>`).join('\n')}
  </div>
</div></section>
${ctaBand}`;

/* ---------------- ABOUT ---------------- */
const aboutBody = `
${pageHero('About','Your property investment experts','Built to make property investing simple, transparent and provable.','CapitalVue pairs a licensed buyers agency with technology that shows you exactly how your portfolio is performing. No jargon, no guesswork, no hidden agenda.')}
<section><div class="wrap feat">
  <div class="reveal">
    <span class="eyebrow">Our story</span>
    <h2 class="serif">From an idea in 2023 to $21.31M secured for clients.</h2>
    <p style="margin-top:1rem">CapitalVue was founded on a simple frustration: investment property is one of the biggest financial decisions people make, yet most buyers are left to navigate it alone, without data and without an advocate. We built the agency we wished existed, then built the technology to keep clients informed long after settlement.</p>
    <p style="margin-top:1rem">Today we help busy Australians and expats acquire the right assets for their strategy, and prove the results with live portfolio data.</p>
  </div>
  <div class="reveal">
    <div class="values" style="grid-template-columns:1fr">
      <div class="value" style="text-align:left"><div class="vi" style="margin:0 0 12px">◎</div><h3>Deliver value</h3><p>Every recommendation is judged on the outcome it creates for you, not the commission it creates for us.</p></div>
      <div class="value" style="text-align:left"><div class="vi" style="margin:0 0 12px">✦</div><h3>Communication</h3><p>You are informed at every stage. Clients repeatedly tell us this is what set the experience apart.</p></div>
      <div class="value" style="text-align:left"><div class="vi" style="margin:0 0 12px">⚖</div><h3>Operate with integrity</h3><p>We'll challenge your decision if we think you're wrong, and walk away from a deal that isn't right.</p></div>
    </div>
  </div>
</div></section>
${trustbar}
<section class="bg-paper"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">The journey so far</span><h2 class="serif">A short history, backed by real numbers.</h2></div>
  <div class="timeline reveal">
    <div class="tl"><div class="yr">Early 2023</div><div class="bd"><h3>The idea</h3><p>CapitalVue is conceptualised, with foundational work beginning in September 2023.</p></div></div>
    <div class="tl"><div class="yr">May 2024</div><div class="bd"><h3>Licensed &amp; live</h3><p>Licensing obtained and the buyers agency service launches. Our first client purchase settles.</p></div></div>
    <div class="tl"><div class="yr">Dec 2024</div><div class="bd"><h3>Early traction</h3><p>$15M in refinancing arranged (saving clients over $6,000 a month), $8.5M in purchases completed, and 100+ Dashboard accounts created.</p></div></div>
    <div class="tl"><div class="yr">2025</div><div class="bd"><h3>The Dashboard grows up</h3><p>The CapitalVue Dashboard evolves into a full portfolio-performance and landlord-retention platform.</p></div></div>
    <div class="tl"><div class="yr">Jul 2026</div><div class="bd"><h3>Where we are now</h3><p>$21.31M secured across 23 settled client purchases, with +16.44% capital growth on settled properties.*</p></div></div>
  </div>
</div></section>
<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Why CapitalVue</span><h2 class="serif">Advice, technology and a network, in one place.</h2></div>
  <div class="prob-grid">
    <div class="prob reveal" style="text-align:center"><h3>A licensed buyers agent</h3><p>Experience, technology and data analysis to find opportunities aligned with your strategy.</p></div>
    <div class="prob reveal" style="text-align:center"><h3>CapitalVue Portfolio</h3><p>Live value, equity, loans and cash flow for every property you own, set up at settlement.</p></div>
    <div class="prob reveal" style="text-align:center"><h3>A trusted partner network</h3><p>Vetted brokers, accountants, conveyancers and property managers supporting the whole journey.</p></div>
  </div>
</div></section>
${ctaBand}`;

/* ---------------- SERVICES ---------------- */
const li = t => `<li>${check()} ${t}</li>`;
/* ---------------- SERVICES (rewritten 12 Oct 2026 per Website Build Brief) ----------------
   Owns the "buyers agent fees" query. Fee line is deliberate here: this is the
   pricing page. Suburb data is history, never a forecast: do not write "the
   suburbs that will outperform" anywhere on this page. */
const SVC_FAQ = [
  {q:'When will a buyers agent tell you not to bother?', a:'You know the street, you have the sales evidence, you are comfortable negotiating and you enjoy the search. Call us anyway and we will say so on the call. We would rather lose the fee than take it from someone who did not need us. And if you only need part of it, we will tell you that too, and quote you the $11,500 or the $7,000.'}
];
const SVC_SCHEMA = {"@context":"https://schema.org","@type":"Service","@id":BASE+"services.html#service","name":"Buyers agent services","serviceType":"Buyers agent","provider":{"@id":BASE+"#organisation"},"areaServed":[{"@type":"Place","name":"Adelaide, SA"},{"@type":"Place","name":"South East Queensland"}],"url":BASE+"services.html","offers":[
  {"@type":"Offer","name":"Full Buyers Agent Service","price":"19500","priceCurrency":"AUD","description":"$19,500 inc GST, fixed fee: $11,500 on engagement, $8,000 when the contract goes unconditional. Market and suburb selection, on and off-market search, inspections, price evidence from comparable sales, due diligence, negotiation and auction bidding, contract review and settlement."},
  {"@type":"Offer","name":"Owner-Occupier Evaluate and Negotiate","price":"11500","priceCurrency":"AUD","description":"$11,500 inc GST, fixed fee: $8,500 on engagement, $3,000 when the contract goes unconditional. You find the listings and attend inspections. We assess every listing you send against comparable sales, run due diligence, negotiate or bid, and manage contract and settlement."},
  {"@type":"Offer","name":"Evaluate Only","price":"7000","priceCurrency":"AUD","url":BASE+"evaluate-only.html","description":"$7,000 inc GST, paid on engagement. Up to four property reviews a week for 12 weeks, three offer packs with disclosure review, and an offer strategy. You negotiate."},
  {"@type":"Offer","name":"Auction Bidding Service","price":"1650","priceCurrency":"AUD","description":"$1,650 inc GST per auction, payable on the day. No success fee."}
]};
/* Shared copy: the after-settlement commitment, on Full Service and E&N. The
   annual call and the stay-available commitment are live from November 2026.
   Do not add rate or insurance tracking for owner-occupiers; not live. */
const AFTER_SETTLEMENT = `<p><strong style="color:var(--ink)">After settlement.</strong> We stay available to talk through any property or related decision, and we call every client once a year to review where things stand. Investors also get CapitalVue Portfolio, which tracks loans, expenses, insurance and equity on every property we have bought for them. No charge for either.</p>`;
const objQ = (q,body) => `<div class="prob reveal"><h3>&ldquo;${q}&rdquo;</h3>${body}</div>`;
const servicesBody = `
<section class="page-hero"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> / Services &amp; pricing</div>
  <span class="eyebrow">Services &amp; pricing</span>
  <h1 class="serif">What a buyers agent costs, published.</h1>
  <p>You can search realestate.com.au for free. The problem starts at &ldquo;Contact Agent&rdquo;.</p>
  <p>No price, no guide, and the only person who will tell you what it is worth is paid by the seller. We tell you what it is worth before you fall in love with it.</p>
  <div class="hero-actions" style="margin-top:1.6rem"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="#fees">See the fees</a></div>
</div></section>
<section class="bg-paper"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">What buyers tell us</span><h2 class="serif">Four things we hear every week</h2></div>
  <div class="prob-grid two">
    ${objQ('There is no price, so I scroll past.',`<p>Most listings are not going to auction. On those, the missing price is not a rule, it is a decision somebody made. The vendor may be testing the market and has not settled on what they will accept. It may be overpriced, where a real number would stop the enquiry and no number keeps the inspections coming. Or nothing comparable has sold nearby in months and it is genuinely hard to price, which is where buyers overpay by the most.</p><p style="margin-top:.8rem">Two cases are the law rather than the vendor. In Queensland, if it is going to auction, the selling agent and the auctioneer are not allowed to give you a price guide. In South Australia a price must be a single figure or a two-figure range, and the top of that range cannot exceed 110 per cent of the bottom.</p><p style="margin-top:.8rem"><a href="why-no-price.html" style="color:var(--emerald);font-weight:600">Read the full breakdown, including what an SA range actually tells you →</a></p>`)}
    ${objQ('The asking price looks fine to me.',`<p>A listing a hundred thousand above what the comparable two streets away actually sold for still looks reasonable in the photographs. Nothing on the portal tells you which one you are looking at.</p>`)}
    ${objQ('I will just ask the agent what it is worth.',`<p>You can, and they will answer. The selling agent is engaged by the seller and paid on the sale. That is not a criticism, it is the structure. It does mean the only valuation in the room belongs to the other side unless you bring one.</p>`)}
    ${objQ('I have been told what I can borrow.',`<p>Borrowing capacity and what you can afford to hold are different numbers, and the gap is where people get hurt. A pre-approval is a lender&#39;s appetite, not a budget.</p>`)}
  </div>
</div></section>
<section id="fees"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">Fees</span><h2 class="serif">Transparent, fixed fees. No surprises.</h2><p>The difference between our services is not how much help you get. It is which parts of the purchase you want to do yourself.</p></div>
  <div class="article reveal" style="max-width:none">
    <div style="overflow-x:auto"><table>
      <thead><tr><th>Service</th><th>Fee, inc GST</th><th>Payment</th><th>For</th></tr></thead>
      <tbody>
        <tr><td><strong>Full Buyers Agent Service</strong></td><td>$19,500</td><td>$11,500 on engagement, $8,000 when the contract goes unconditional</td><td>Investors and home buyers who want the search, the inspections, the negotiation and settlement handled</td></tr>
        <tr><td><strong>Owner-Occupier Evaluate and Negotiate</strong></td><td>$11,500</td><td>$8,500 on engagement, $3,000 when the contract goes unconditional</td><td>Home buyers already looking, typically buying above $800,000, who want every listing assessed before they inspect and the negotiation run for them</td></tr>
        <tr><td><strong><a href="evaluate-only.html" style="color:var(--emerald)">Evaluate Only</a></strong></td><td>$7,000</td><td>$7,000 on engagement</td><td>Home buyers who will negotiate themselves and want the property priced, checked and an offer strategy set first</td></tr>
        <tr><td><strong>Auction Bidding Service</strong></td><td>$1,650 per auction</td><td>On the day</td><td>Anyone who has found the property and wants it bid for</td></tr>
        <tr><td><strong>CapitalVue Portfolio</strong></td><td>Included when you buy</td><td></td><td>Every investor client, set up at settlement</td></tr>
      </tbody>
    </table></div>
    <p><strong>The published fee is the whole fee.</strong> There is no percentage of the purchase price, no success fee beyond the balance shown, and no settlement fee. Where a fee is in two parts, the second part is only payable when your contract goes unconditional. We do not take commission from sellers.</p>
  </div>
  <div class="article reveal" style="max-width:none;margin-top:2.2rem">
    <h3>What each one covers</h3>
    <div style="overflow-x:auto"><table>
      <thead><tr><th></th><th>Evaluate Only<br>$7,000 inc GST</th><th>Evaluate and Negotiate<br>$11,500 inc GST</th><th>Full Buyers Agent Service<br>$19,500 inc GST</th></tr></thead>
      <tbody>
        <tr><td><strong>Choosing the market and the suburbs</strong></td><td>You already know</td><td>You already know, you are buying a life not an asset</td><td>We shortlist areas against twenty years of suburb performance and the metrics in your strategy</td></tr>
        <tr><td><strong>Finding the listings</strong></td><td>You, on the portals</td><td>You, on the portals</td><td>Us</td></tr>
        <tr><td><strong>Off-market access</strong></td><td>No</td><td>No</td><td>Yes</td></tr>
        <tr><td><strong>Inspections</strong></td><td>You attend</td><td>You attend</td><td>We inspect and report back, including video walkthroughs</td></tr>
        <tr><td><strong>Assessing what you send us</strong></td><td>Up to four a week for 12 weeks</td><td>Yes, every listing, no cap</td><td>Not needed, we source it</td></tr>
        <tr><td><strong>Price evidence from comparable sales</strong></td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Due diligence, building and pest, disclosure</strong></td><td>Yes, on three offer packs</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Offer strategy</strong></td><td>Yes, written, before you offer</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Dealing with the selling agent</strong></td><td>You</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Negotiation and auction bidding</strong></td><td>You</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Contract review and settlement</strong></td><td>Disclosure review only</td><td>Yes</td><td>Yes</td></tr>
        <tr><td><strong>Usually suits</strong></td><td>Home buyers who will run their own negotiation</td><td>Owner-occupiers buying locally</td><td>Investors, and buyers purchasing interstate or from overseas</td></tr>
      </tbody>
    </table></div>
    <p>Full Service and Evaluate and Negotiate: the same agent from your first call to settlement. Evaluate Only: the same agent for the whole 12-week term.</p>
  </div>
  <div class="article reveal" style="margin-top:2.2rem">
    <h3>The $8,000 buys four things, and the first is the one that matters most.</h3>
    <p>We work out <em>where</em>. An owner-occupier already knows, because they are choosing a suburb to live in. An investor has the whole country, and that one decision moves the result more than anything else in the process.</p>
    <p>We know how every suburb in Adelaide and South East Queensland has performed for the last twenty years. Growth, yield, what happened to them in the downturns and how long they took to come back.</p>
    <p>That is history, not a forecast. Nobody can tell you what a suburb will do next and we are not going to pretend otherwise. What twenty years of evidence does tell you is which markets have held up under pressure, which ones only worked in a boom, and which ones have never done the thing people assume they do. You choose with that in front of you instead of a hunch and a headline.</p>
    <p>Then we find the property, including off-market stock that never reaches a portal, and we inspect it. You get the walkthrough video we get, not a summary of it.</p>
    <p>The depth is not in the walkthrough, and we will not pretend otherwise. It is in the building and pest report: what a qualified inspector actually found, what the repairs cost, and what that does to the number you should be paying. That part is identical whichever service you take.</p>
    <p>If you already know the street you want, and you are going to walk through the house anyway because you intend to live in it, you are paying for work you were always going to do yourself.</p>
  </div>
</div></section>
<section class="bg-paper"><div class="wrap">
  <div class="svc-grid">
    <div class="svc-hero reveal">
      <span class="hc-tag" style="background:rgba(20,143,143,.18);color:#4fc2c2">Investors, interstate and overseas buyers</span>
      <h3 style="color:#fff;font-size:1.5rem;margin-top:.9rem">Full Buyers Agent Service</h3>
      <div class="price">$19,500 <span>inc GST</span></div>
      <p style="color:#c6d2e2">$11,500 on engagement, $8,000 when the contract goes unconditional. For buyers who do not have a suburb picked out, or cannot run the search themselves. We start with where: twenty years of suburb performance across Adelaide and South East Queensland, narrowed to the areas that match the metrics in your strategy. Then we find the property, including off-market stock that never reaches a portal, inspect it and report back, and take it through to settlement. Clients run this from anywhere; the property is in Adelaide or South East Queensland, you do not have to be.</p>
      <ul>
        ${li('Personalised investment strategy &amp; structuring')}
        ${li('On &amp; off-market property identification')}
        ${li('Virtual &amp; on-site inspections and full due diligence')}
        ${li('Price negotiation &amp; auction representation, no separate auction fee')}
        ${li('Settlement oversight &amp; vetted property manager')}
        ${li('<a href="portal-demo.html" style="color:#4fc2c2;text-decoration:underline">Secure client portal</a> with AML compliance')}
      </ul>
      <div style="color:#c6d2e2;margin:0 0 1.4rem">${AFTER_SETTLEMENT.replace('color:var(--ink)','color:#fff')}</div>
      <a class="btn btn-light" href="contact.html#book">Book a free strategy call</a>
    </div>
    <div class="svc-side">
      <div class="svc-min reveal">
        <h3>Owner-Occupier Evaluate and Negotiate</h3>
        <div class="p2">$11,500 <span style="font-size:.8rem;font-weight:500;color:var(--muted)">inc GST</span></div>
        <p>$8,500 on engagement, $3,000 when the contract goes unconditional. Still searching? Send us the listings you find and we will tell you which ones are worth going to see. Most are not: they will sell past your budget, or there is something in the building the photographs are not showing. Then we run the full process on the one you want.</p>
        <p>Designed for purchases from about $800,000. Below that, <a href="evaluate-only.html" style="color:var(--emerald);font-weight:600">Evaluate Only</a> usually fits better; ask us on the call.</p>
        <ul>
          ${li('Every listing you send, for as long as your search takes. No cap')}
          ${li('Price evidence from recent comparable sales, including unpriced and auction listings')}
          ${li('Full due diligence, building and pest and seller disclosure')}
          ${li('All dealings with the selling agent')}
          ${li('Price negotiation and auction bidding, no separate auction fee')}
          ${li('Contract review and settlement management')}
        </ul>
        <p>You attend the inspections. You are buying a home you will live in, so you were going to anyway.</p>
        ${AFTER_SETTLEMENT}
        <p class="svc-cta"><a href="evaluate-and-negotiate.html">How we work out what to pay →</a> · <a href="contact.html#book">Book a free strategy call</a></p>
      </div>
      <div class="svc-min reveal">
        <h3>Evaluate Only</h3>
        <div class="p2">$7,000 <span style="font-size:.8rem;font-weight:500;color:var(--muted)">inc GST</span></div>
        <p>$7,000 on engagement. You negotiate. We price every property you send from the sales data, check the overlays and the disclosure documents, and set your offer strategy before you put a number on the table. Up to four reviews a week for 12 weeks and three full offer packs.</p>
        <p>Move to Evaluate and Negotiate within 90 days and the full $7,000 credits against the $11,500.</p>
        <p class="svc-cta"><a href="evaluate-only.html">What Evaluate Only covers →</a> · <a href="contact.html#book">Book a free strategy call</a></p>
      </div>
      <div class="svc-min reveal">
        <h3>Auction Bidding Service</h3>
        <div class="p2">$1,650 <span style="font-size:.8rem;font-weight:500;color:var(--muted)">/ auction</span></div>
        <p>Standalone auction representation. We set the strategy and bid on your behalf so you do not overpay under pressure.</p>
        <p>Flat fee, payable on the day. No success fee. Included at no extra charge in Full Service and Evaluate and Negotiate.</p>
        <p class="svc-cta"><a href="contact.html#book">Book a free strategy call</a></p>
      </div>
      <div class="svc-min reveal" style="background:var(--paper)">
        <h3>CapitalVue Portfolio</h3>
        <div class="p2" style="color:var(--emerald)">Included when you buy</div>
        <p>Loans, expenses, insurance, equity and EOFY reporting across your whole portfolio, set up for you at settlement. <a href="tracker.html" style="color:var(--emerald);font-weight:600">Learn more →</a></p>
      </div>
    </div>
  </div>
</div></section>
<section><div class="wrap"><div class="article">
  <span class="eyebrow">The fee objection</span>
  <h3 style="margin-top:.6rem">&ldquo;Anyone can do this themselves&rdquo;</h3>
  <p>Mostly true, and we would rather say so here than argue about it in the comments.</p>
  <p>You can find the listings. You can walk through them on a Saturday. You can read a contract and bid at an auction. Plenty of people do all of it and buy well. If that is you, do not hire us for the full service. That is exactly why there is an $11,500 version, and a $7,000 one: you keep the parts you are happy doing and pay for the parts that are hard to do once every ten years.</p>
  <p>What is hard is pricing a property that has no price on it, reading a building and pest report against what the repairs actually cost, and negotiating against someone who does it forty times a year while you do it twice in a lifetime.</p>
  <h4>One agent, three clients.</h4>
  <p>You deal with the same person from the first call to settlement. Not a principal who signs you and then hands you to someone you have not met, and not a different name for the search, the due diligence and the negotiation.</p>
  <p>Each of our agents carries three engagements at a time. That is the arithmetic behind the fee: fewer clients, more hours on each. It is also the part of a buyers agency you cannot assess from a website, which is why we will put it in writing.</p>
  <p>We publish our fees because the alternative is a discovery call that exists to find out what you will pay. We take no commission from a seller, so nobody on our side is paid more when you pay more.</p>
  <h3>When we will tell you not to bother</h3>
  <p>${SVC_FAQ[0].a}</p>
</div></div></section>
<section class="bg-paper"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">What you get</span><h2 class="serif">The full-service process, step by step.</h2></div>
  <div class="steps">
    <div class="step reveal"><div class="num">01</div><h3>Strategy</h3><p>Goals, borrowing capacity and ownership structure mapped into a clear investment brief.</p></div>
    <div class="step reveal"><div class="num">02</div><h3>Search &amp; due diligence</h3><p>On and off-market sourcing, inspections and comprehensive due diligence.</p></div>
    <div class="step reveal"><div class="num">03</div><h3>Negotiate &amp; secure</h3><p>Hard negotiation or auction bidding, with terms that protect you.</p></div>
    <div class="step reveal"><div class="num">04</div><h3>Settle &amp; track</h3><p>Settlement oversight, a tenant via our PM network, and your live dashboard.</p></div>
  </div>
  <div class="own reveal" style="margin-top:40px">
    <div>
      <span class="eyebrow">Your side of the search</span>
      <h2 class="serif">See exactly what you see as a client.</h2>
      <p>From the first strategy call to settlement, every shortlisted property, agency note, document and contract milestone sits in your own client portal. It comes with every CapitalVue service except standalone auction bidding. Click through a working demonstration with sample data, no account needed.</p>
    </div>
    <div><a class="btn btn-primary" href="portal-demo.html">Try the client portal demo</a></div>
  </div>
</div></section>
<section><div class="wrap" style="max-width:860px">
  <div class="sec-head reveal"><span class="eyebrow">Where we buy</span><h2 class="serif">The same service, in the markets we know.</h2></div>
  <p>These fees apply wherever we buy, but most of our work runs through two desks. Our <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> page covers the four South East Queensland submarkets we work in, with a selection of Queensland client purchases and what each is worth now. Our <a href="buyers-agent-adelaide.html">Adelaide buyers agent</a> page does the same for South Australia, including our $700,000 minimum and the reasoning behind it. Both carry current market data, refreshed against the Cotality index.</p>
  <p style="margin-top:1rem">If you are not yet sure which service fits, the free <a href="property-readiness.html">property readiness snapshot</a> takes about 90 seconds and gives you a personalised read on where you stand.</p>
</div></section>
<section><div class="wrap"><div class="sec-head center reveal"><span class="eyebrow">In their words</span><h2 class="serif">Worth every cent.</h2></div>
<div class="rev-grid">${[REVIEWS[2],REVIEWS[1],REVIEWS[0]].map(revCard).join('')}</div></div></section>
${ctaBand}`;

/* ---------------- WHY NO PRICE (new 12 Oct 2026) ----------------
   Landing page for the $11,500 ad: a no-price ad must land on a no-price page,
   not a fee table. Legal statements checked against the Acts on 12 Oct 2026:
   QLD Property Occupations Act 2014 ss 214, 216 (binds the agent and the
   auctioneer, not the seller); SA Land and Business (Sale and Conveyancing)
   Act 1994 ss 24A(1)(d), 24A(2), 24J(1)(ba). The SA floor is the GREATER of the
   agent's estimate and the vendor's price in the agency agreement, not the
   vendor's price alone. Do not simplify it back. */
const WNP_FAQ = [
  {q:'Why is there no price on the listing?', a:'Usually one of four reasons. The vendor is testing the market and has not settled on a number. The property is overpriced and a real number would stop the enquiry. Nothing comparable has sold nearby, so it is genuinely hard to price. Or it is going to auction, and in Queensland the selling agent is not allowed to give you a price guide.'},
  {q:'Can a Queensland agent give a price guide for an auction property?', a:'No. Under the Property Occupations Act 2014 (Qld), the real estate agent and the auctioneer must not give a price guide, the reserve, or an amount they think will be a successful bid to anyone other than a person acting for the seller.'},
  {q:'What does a price range mean in South Australia?', a:'The bottom of the range cannot be lower than the higher of the agent’s estimate and the price the vendor will accept, both as recorded in the sales agency agreement, and the top cannot exceed 110 per cent of the bottom. It describes the seller’s floor, not the ceiling on what the property will sell for.'}
];
const whyNoPriceBody = `
${pageHero('Why there is no price','Buying without a price','Why there is no price on the listing','&ldquo;Contact agent&rdquo;, &ldquo;offers over&rdquo;, &ldquo;auction&rdquo;. Four reasons a listing hides its price in Queensland and South Australia, and what each one means for you as the buyer.')}
<section><div class="wrap"><div class="article">
  <h3>The four reasons</h3>
  <p>Most listings without a price are not going to auction. On those, the missing number is a decision somebody made, and there are three usual reasons for it.</p>
  <h4>The vendor is testing the market</h4>
  <p>They have not settled on what they will accept. The campaign is the research: the enquiry and the offers tell them what the number should be.</p>
  <h4>It is overpriced</h4>
  <p>A real number would stop the enquiry. No number keeps the inspections coming, in the hope that someone falls for it before they check the sales.</p>
  <h4>Nothing comparable has sold</h4>
  <p>Nothing like it has sold nearby in months, so it is genuinely hard to price. This is where buyers overpay by the most, because there is no recent sale to argue with.</p>
  <h4>It is going to auction</h4>
  <p>This is the one case where the missing price is the law rather than the vendor, and the rules differ between Queensland and South Australia.</p>

  <h3>Queensland: the auction rule</h3>
  <p>If a residential property is to be, may be or is being sold by auction, the selling agent and the auctioneer must not give you a price guide. They also cannot tell you the reserve, or an amount they think would be a successful bid. The only people they can tell are those acting for the seller.</p>
  <blockquote><p><em>Property Occupations Act 2014 (Qld), ss 214(2) and 216(2)</em></p></blockquote>
  <p>The same section covers private sales too. If the seller has told the agent not to disclose their price, the agent cannot give you a price guide either. So on a Queensland listing marked &ldquo;contact agent&rdquo;, asking the agent for a number may get you nothing at all, and that is the agent following the law.</p>
  <blockquote><p><em>Property Occupations Act 2014 (Qld), s 216(3)</em></p></blockquote>

  <h3>South Australia: the range is a floor, not a forecast</h3>
  <p>South Australian law sets out how a price can be quoted. It must be a single figure, unqualified by words or symbols, or a range of two figures. The bottom of the range cannot be lower than the higher of two numbers in the sales agency agreement: the agent&#39;s estimate of the selling price, and the price the vendor is seeking or will accept. The top cannot exceed 110 per cent of the bottom. Breaching it carries a maximum penalty of $20,000 or a year&#39;s imprisonment.</p>
  <blockquote><p><em>Land and Business (Sale and Conveyancing) Act 1994 (SA), ss 24A(1) and 24A(2)</em></p></blockquote>
  <p>At auction there is a second rule. The reserve cannot be set above 110 per cent of the vendor&#39;s selling price in the sales agency agreement, at any point before or during the auction.</p>
  <blockquote><p><em>Land and Business (Sale and Conveyancing) Act 1994 (SA), s 24J(1)(ba)</em></p></blockquote>
  <p>Now look at what a range actually describes. The bottom is anchored to the seller&#39;s floor, or the agent&#39;s estimate if that is higher. The top is capped ten per cent above it. The legislation governs what the agent is allowed to <strong>say</strong>, not what the property is allowed to <strong>fetch</strong>.</p>
  <p>So a quoted range tells you roughly the floor plus ten per cent. It tells you nothing whatsoever about the ceiling.</p>
  <p>Which is why properties can clear the top of the range, and why buyers who treat the top of the range as their budget keep losing. The range was never a prediction. It is a disclosure about the seller, read by buyers as a forecast about the market.</p>
  <p>What it cannot tell you is what this particular property is worth. That takes comparable sales, and it is the work we do before you make an offer.</p>

  <h3>What to do about it</h3>
  <p>Treat the missing price as information. Work out which of the four reasons applies before you spend a second Saturday on the property, because each one changes how you should approach it.</p>
  <p>Then find your own number. Pull the recent settled sales of genuinely comparable properties nearby, adjust for what is different about this one, and read the building and pest report for anything that changes the figure. Set that number before the auction or before your first offer, not after the campaign has had a few weeks to work on you.</p>
  <p>And in South Australia, do not treat the top of a quoted range as your budget. It is ten per cent above the floor in the agency agreement, which is a statement about the sale, not the property.</p>

  <p style="margin-top:1.8rem">Buying in South Australia? See our <a style="color:var(--emerald);font-weight:600" href="buyers-agent-adelaide.html">Adelaide buyers agent</a> page. Buying in South East Queensland? See our <a style="color:var(--emerald);font-weight:600" href="buyers-agent-brisbane.html">Brisbane buyers agent</a> page. Or see what our <a style="color:var(--emerald);font-weight:600" href="services.html">services cost</a>.</p>
  <p class="disc">General information only, not legal or financial advice. Legislative references are to the Property Occupations Act 2014 (Qld) and the Land and Business (Sale and Conveyancing) Act 1994 (SA) as in force on 12 October 2026, from the Queensland and South Australian legislation registers. Check the current versions before relying on them, and get advice on your own circumstances.</p>
</div></div></section>
<section id="book" style="padding-top:0"><div class="wrap"><div class="cta reveal">
  <span class="eyebrow" style="color:#4fc2c2">Get in touch</span>
  <h2 class="serif">Send us a listing and we will tell you what it is worth.</h2>
  <p>On a free strategy call we look at the listing you are weighing up and talk through how we would price it.</p>
  <div class="hero-actions"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="tel:+61499484727">Call 0499 484 727</a></div>
</div></div></section>`;

/* ---------------- TRACKER (CapitalVue Portfolio) ---------------- */
// The original Property Tracker closed 16 November 2026. app.capitalvue.com.au now serves the
// CapitalVue Portfolio login (/portfoliologic/login/); the PortfolioLogic URL routes to the same page.
// This page now covers CapitalVue Portfolio only. Copy follows the CapitalVue Portfolio feature and benefit sheet (Oct 2026).
// URL kept as tracker.html for existing links and redirects.
const feat = t => `<div class="feat-item"><span class="tick">✓</span> ${t}</div>`;
const shot = (f,w,h,alt) => `<img src="${A(f)}" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async" style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--line);box-shadow:var(--shadow)">`;
const trackerBody = `
${pageHero('CapitalVue Portfolio','For CapitalVue clients','Your whole portfolio, run from one login.','CapitalVue Portfolio is the platform we set up for clients once they have bought with us. Live market value, rent, expenses, loans, insurance, equity and tax records for every property you own, in one secure place, ready for you and your accountant.')}
<section><div class="wrap feat">
  <div class="reveal">
    <span class="eyebrow">Client-only platform</span>
    <h2 class="serif">See how it performs, what is coming up, and where the next opportunity sits.</h2>
    <p style="margin-top:1rem">When you settle, we load the property into CapitalVue Portfolio. It replaces the spreadsheet, the bank logins and the folder of PDFs with one current view, and it tells you when a rate, a renewal or your equity position needs a decision.</p>
    <div class="feat-list">
      ${feat('Live market value')}${feat('Every loan, fixed and variable')}
      ${feat('Rate-drop alerts')}${feat('Equity opportunity flags')}
      ${feat('Auto-categorised expenses')}${feat('Insurance read from the PDF')}
      ${feat('EOFY report for your accountant')}${feat('Lease and renewal reminders')}
    </div>
    <div class="hero-actions" style="margin-top:1.8rem"><a class="btn btn-navy" href="https://app.capitalvue.com.au/portfoliologic/login/" target="_blank" rel="noopener">CapitalVue Portfolio Login</a></div>
    <p style="color:var(--muted);font-size:.88rem;margin-top:.9rem">Access is set up for you at settlement and sign-in is protected by two-factor authentication. It is not available for purchase separately.</p>
  </div>
  <div class="reveal">
    ${shot('portfolio-insurance.jpg',1190,796,'Insurance report showing annual cost, active policies, expiry counts and alerts for an uninsured property and a possible under-insurance')}
  </div>
</div>
</div></section>
<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Platform features</span><h2 class="serif">Everything you need to run the portfolio.</h2><p>Built for Australian property investors. Powered by PortfolioLogic.</p></div>
  <div class="prob-grid">
    <div class="prob reveal"><h3>Residential and commercial, side by side</h3><p>Houses, units, townhouses and commercial assets sit in one portfolio, each with metrics suited to its type.</p></div>
    <div class="prob reveal"><h3>Add a property in minutes</h3><p>Pull the listing image in and the market value is fetched automatically, then kept current through a live valuation feed.</p></div>
    <div class="prob reveal"><h3>Loans and rate alerts</h3><p>Every loan, fixed and variable, with balance, repayment schedule, fixed-rate expiry and amortisation. You are alerted when market rates fall below your current rate.</p></div>
    <div class="prob reveal"><h3>Equity tracker</h3><p>Equity built from live market value and principal paydown, and a flag on each property that has equity available for the next purchase or a refinance.</p></div>
    <div class="prob reveal"><h3>Expenses that code themselves</h3><p>Income and expenses logged against ATO categories. Recurring items such as council rates, strata and management fees are matched and categorised from the description.</p></div>
    <div class="prob reveal"><h3>Insurance from one upload</h3><p>Drop in a renewal PDF and the insurer, policy number, premium, sum insured and renewal date are filled in, then rolled up into a portfolio-wide insurance view.</p></div>
    <div class="prob reveal"><h3>Cash flow and EOFY reporting</h3><p>Rental yield, net cash flow and cash-on-cash return per property. At year end, one report summarises income, expenses, depreciation and loan interest to send to your accountant.</p></div>
    <div class="prob reveal"><h3>Document vault</h3><p>Leases, contracts, insurance certificates, inspection reports and tax records stored together, ready for the next deal.</p></div>
    <div class="prob reveal"><h3>Tenancy and renewal dates</h3><p>Lease agreements, tenancy reviews and renewal dates tracked with automatic reminders.</p></div>
  </div>
</div></section>
<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Inside the platform</span><h2 class="serif">Real screens, not mock-ups.</h2><p>Taken from a live CapitalVue Portfolio account, with addresses and lender names removed.</p></div>
  <div class="reveal" style="margin-top:8px">
    <div class="feat" style="align-items:end;gap:32px;margin-bottom:22px"><div><span class="eyebrow">Portfolio net worth</span><h3 class="serif" style="font-size:1.6rem;margin-top:.4rem">Every property, one number.</h3></div><p>Total assets less total debt across the portfolio, with offset balances applied, gain against acquisition cost including stamp duty, and the history of both over time. Exportable for your accountant or lender.</p></div>
    ${shot('portfolio-networth.jpg',1400,548,'Portfolio net worth screen showing total assets, net debt after offset, offset applied, total gain and portfolio value over time')}
  </div>
  <div class="reveal" style="margin-top:64px">
    <div class="feat" style="align-items:end;gap:32px;margin-bottom:22px"><div><span class="eyebrow">Mortgage dashboard</span><h3 class="serif" style="font-size:1.6rem;margin-top:.4rem">Every loan, measured against the market.</h3></div><p>Balance, rate, repayment, term and fixed-rate expiry for each loan, with the weighted average rate set against the current market rate. Loans sitting above market are flagged so the refinance conversation happens when it is worth having.</p></div>
    ${shot('portfolio-mortgage.jpg',1400,442,'Mortgage dashboard listing five loans with balance, rate, repayment, term and comparison to market rate')}
  </div>
  <div class="reveal" style="margin-top:64px">
    <div class="feat" style="align-items:end;gap:32px;margin-bottom:22px"><div><span class="eyebrow">Property view</span><h3 class="serif" style="font-size:1.6rem;margin-top:.4rem">Value, equity and LVR on every property.</h3></div><p>Live market value, net wealth and loan-to-value ratio, with an equity and debt chart you can scrub year by year. Loans, valuation history, transactions, depreciation, documents, cash flow and rent history sit one tab away.</p></div>
    ${shot('portfolio-property.jpg',1400,524,'Single property screen showing property value, net wealth, loan-to-value ratio and an equity and debt chart by financial year')}
  </div>
  <p class="disc" style="max-width:860px;margin:40px auto 0;text-align:center">Screens are from one private portfolio, shown to illustrate the platform. They are not client purchase results and do not indicate future performance. The equity and debt chart projects forward from assumptions entered in the platform; it is not a forecast.</p>
</div></section>
<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Two portals, one engagement</span><h2 class="serif">Before settlement and after it.</h2><p>Every client works in a secure client portal during the search. Once you buy, CapitalVue Portfolio takes over.</p></div>
  <div class="prob-grid two" style="align-items:stretch">
    <div class="prob reveal" style="display:flex;flex-direction:column"><span class="eyebrow">During the search</span><h3 style="margin-top:.5rem">Client portal</h3><p>Your brief, shortlist, offers and contract stages in one place, with identity and AML checks completed inside it.</p><p style="margin-top:auto;padding-top:.8rem"><a href="portal-demo.html" style="color:var(--emerald);font-weight:600">Try the portal demo →</a></p></div>
    <div class="prob reveal" style="display:flex;flex-direction:column"><span class="eyebrow">From settlement</span><h3 style="margin-top:.5rem">CapitalVue Portfolio</h3><p>The property moves into your portfolio so you can track its performance, alongside anything else you own.</p><p style="margin-top:auto;padding-top:.8rem"><a href="https://app.capitalvue.com.au/portfoliologic/login/" target="_blank" rel="noopener" style="color:var(--emerald);font-weight:600">Client login →</a></p></div>
  </div>
</div></section>
<section class="bg-paper" style="padding-top:0"><div class="wrap">
  <p class="disc" style="max-width:860px;margin:36px auto 0;text-align:center">CapitalVue Portfolio provides information only. Market values are automated estimates updated from a third-party data feed and may differ from a sale price or a lender's valuation. Rate alerts and equity flags are not credit advice; speak with a licensed credit provider or broker before changing a loan. EOFY reports are a summary for your accountant and are not tax advice. The insurance view records your policies and is not insurance advice.</p>
</div></section>
${ctaBand}`;

/* ---------------- TEAM ---------------- */
const teamBody = `
${pageHero('Team','Your investment team','The people behind every purchase.','Decades of real estate leadership, finance, construction and negotiation, all on your side of the table.')}
<section><div class="wrap"><div class="team-grid">
  <div class="member wide reveal" id="brad"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.brad}" alt="Brad Reece"><div><div class="nm">Brad Reece</div><div class="rl">Founder &amp; CEO</div><p>Property investor since 2004, through the GFC and COVID. Brad learned what most investors learn too late: the structure you buy in, and the broker and accountant you buy with, can make or break a portfolio. He built CapitalVue so clients learn it before it costs them.</p><p class="contact"><a href="mailto:brad@capitalvue.com.au">brad@capitalvue.com.au</a></p></div></div>
  <div class="member wide reveal" id="andrew"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.andrew}" alt="Andrew Friebe"><div><div class="nm">Andrew Friebe</div><div class="rl">Advisor</div><p>A real estate veteran since 2005 and currently Harcourts CEO for Queensland. Previously LJ Hooker Managing Director (SA/WA) and Harcourts International COO.</p><p>At CapitalVue his focus is technology and partnerships, including the PortfolioLogic platform behind CapitalVue Portfolio. He takes no part in client property purchases.</p><p class="contact"><a href="mailto:andrew@capitalvue.com.au">andrew@capitalvue.com.au</a></p></div></div>
  <div class="member reveal" id="tony"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.tony}" alt="Tony Eaton"><div class="nm">Tony Eaton</div><div class="rl">Buyers Agent</div><p>Background in law enforcement. Tony secures property for investors and owner-occupiers, specialising in interstate and overseas relocations to Brisbane.</p><p style="font-size:.86rem;color:var(--muted);margin-top:.5rem">您真诚，专业，值得信赖的房屋顾问</p><p class="contact"><a href="tel:+61400630674">0400 630 674</a><br><a href="mailto:tony@capitalvue.com.au">tony@capitalvue.com.au</a><br><span class="lbl">WeChat:</span> AntEater64</p></div>
  <div class="member reveal" id="dr-rebecca-cox"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.bec}" alt="Dr Rebecca Cox"><div class="nm">Dr Rebecca Cox</div><div class="rl">Owner-Occupier Buyers Agent</div><p>Clinical optometrist (PhD) and researcher at the Queensland Eye Institute. At CapitalVue she represents owner-occupiers who run their own search. She prices unpriced listings against recent sales before they inspect, costs the repairs in the building and pest report, and runs the negotiation or the auction bid. She only takes on three clients at a time.</p><p class="contact"><a href="mailto:bec@capitalvue.com.au">bec@capitalvue.com.au</a></p></div>
  <div class="member reveal" id="chris"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.chris}" alt="Chris van Rensburg"><div class="nm">Chris van Rensburg</div><div class="rl">Founder &amp; Construction Director</div><p>Finance and accounting background applied to building and construction, with a portfolio spanning short-term rentals and commercial property.</p><p class="contact"><a href="mailto:chris@capitalvue.com.au">chris@capitalvue.com.au</a></p></div>
  <div class="member reveal" id="nolan"><img class="photo" loading="lazy" decoding="async" src="${PHOTO.nolan}" alt="Nolan Fuazudeen"><div class="nm">Nolan Fuazudeen</div><div class="rl">Business Development Director</div><p>Property investor and CapitalVue client. Nolan connects new buyers and investors into our network.</p><p class="contact"><a href="mailto:nolan@capitalvue.com.au">nolan@capitalvue.com.au</a></p></div>
</div>
<div style="margin-top:26px"><div class="cta reveal" style="padding:44px 26px"><h2 class="serif" style="font-size:1.7rem">One agent, first call to settlement.</h2><p style="margin-top:.8rem">Brad joins your first call with the agent who would run your purchase. No hand-offs between stages, and no new names halfway through.</p><div class="hero-actions" style="margin-top:1.3rem"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="tel:+61499484727">Call 0499 484 727</a></div></div></div>
</div></section>
<section class="bg-paper"><div class="wrap"><div class="sec-head center reveal"><span class="eyebrow">★★★★★ 5.0 from 28 Google reviews</span><h2 class="serif">What it's like to work with us.</h2></div>
<div class="rev-grid">${[REVIEWS[0],REVIEWS[3],REVIEWS[4]].map(revCard).join('')}</div></div></section>
${ctaBand}`;

/* ---------------- BLOG ---------------- */
// Optional per-article fields: author (visible byline, maps to a PEOPLE schema
// entry), updated (ISO date) + updatedLabel ('12 October 2026'). Set updated
// only for a substantive content change, never for a link or typo fix.
const ALL_ARTICLES = [
  {slug:'cgt-value-1-july-2027', desc:'Your investment property\'s value on 1 July 2027 splits its gain under the new CGT rules. A worked example of market value versus the ATO formula.', date:'2 January 2027', iso:'2027-01-02', cat:'Policy', title:'Your Investment Property\'s 1 July 2027 Value: A Worked CGT Example', seo:'Your Property\'s 1 July 2027 Value and CGT', og:'assets/og-cgt-value-1-july-2027.jpg', file:'cgt-value-1-july-2027.html', faq:[{q:'Why does my investment property\'s value on 1 July 2027 matter?', a:'From 1 July 2027 the 50% capital gains tax discount is replaced with cost base indexation for Australian resident individuals, trusts and partnerships. The law treats the property as sold and reacquired on that date, so growth up to the 1 July 2027 value keeps the discount and growth after it is taxed above inflation, with a minimum tax of 30% for individuals on certain of those gains.'},{q:'Do I need a valuation of my investment property now?', a:'No. The ATO says you do not need a valuation yet and that a valuation done before 1 July 2027 cannot establish the value on that date. It recommends keeping records that would be hard to recreate later, such as the property\'s condition and nearby sales around the changeover.'},{q:'How is the 1 July 2027 value worked out?', a:'Either by market value immediately before 1 July 2027, or, where it is available, an apportioning formula in the Income Tax Assessment (Methods for Apportioning Capital Gains and Capital Losses) Determination 2026. For real property the formula assumes steady growth between purchase and sale. The ATO says taxpayers may be able to choose and that more guidance is coming. Some trusts cannot use the formula.'}]},
  {slug:'bought-paused-or-still-looking', desc:'Just bought, still looking, on hold, still working it out, or plans changed. The short list of things worth doing next for each, and who to ask.', date:'2 January 2027', iso:'2027-01-02', cat:'Strategy', title:'Bought, Paused or Still Looking: What to Do Next', seo:'Bought, Paused or Still Looking: What Next', og:'assets/og-bought-paused-or-still-looking.jpg', file:'bought-paused-or-still-looking.html'},
  {slug:'when-the-headlines-turn', desc:'I held property through 2008, sold managed funds in 2011 and bought again in 2020. What I did when the headlines turned, including the part I got wrong.', date:'23 December 2026', iso:'2026-12-23', cat:'Strategy', title:'When the Headlines Turn: What I Did the Last Two Times', seo:'When the Headlines Turn: What I Did Last Time', og:'assets/og-when-the-headlines-turn.jpg', file:'when-the-headlines-turn.html'},
  {slug:'adelaide-property-market-update-november-2026', desc:'Cotality calls it the largest downturn in its records. Brisbane fell 3.0% in November, Adelaide 1.6%, and October was revised lower in both. What it means.', date:'8 December 2026', iso:'2026-12-08', cat:'Market update', title:'Adelaide Property Market Update: November 2026', seo:'Adelaide Property Market Update, Nov 2026', og:'assets/og-adelaide-market-update-nov-2026.jpg', file:'adelaide-market-update-november-2026.html'},
  {slug:'buying-in-a-housing-downturn', desc:'Cotality calls this the largest downturn in its records. What happened to Brisbane and Adelaide buyers in the last ones, and where buying low did not work.', date:'16 December 2026', iso:'2026-12-16', cat:'Strategy', title:'The Biggest Downturn in 40 Years: How Did Buyers in the Last Ones Do?', seo:'Buying in a Downturn: What Past Cycles Show', og:'assets/og-buying-in-a-downturn.jpg', file:'buying-in-a-downturn.html', faq:[{q:'Is a housing downturn a good time to buy property?', a:'History does not answer that for any one downturn. In Brisbane and Adelaide, buyers near the 2008 and 2012 troughs were ahead after five years and well ahead after nine to ten years, but units lagged houses badly and buyers in Perth and Darwin during their downturns were flat or down five years later. Holding period, repayment buffer and the asset bought decided the outcome.'},{q:'How long did Brisbane and Adelaide take to recover from past downturns?', a:'On the ABS Residential Property Price Index, Brisbane fell 6.6% from the June quarter 2010 to the June quarter 2012 and was back above its previous peak in the December quarter 2013, about three and a half years from peak. Adelaide fell 5.3% from the December quarter 2010 to the September quarter 2012 and passed its previous peak in the March quarter 2014, about three and a quarter years from peak.'},{q:'Do units recover as well as houses after a downturn?', a:'Not in Brisbane after 2010. On the ABS index, a Brisbane unit bought in the June quarter 2010 was up 2.1% ten years later, against 18.9% for an established house bought in the same quarter. Cotality data for the June quarter 2026 shows units resold at a loss 9.5% of the time, against 2.2% for houses.'}]},
  {slug:'negative-gearing-after-july-2027', desc:'From July 2027 a loss on an established home bought after Budget night cannot reduce tax on salary. What still can, and what changes in a trust or company.', date:'17 November 2026', iso:'2026-11-17', cat:'Policy', title:'Negative Gearing After 1 July 2027: What You Can Still Deduct Against Your Salary', seo:'Can You Still Negatively Gear After July 2027?', og:'assets/og-negative-gearing-after-july-2027.jpg', file:'negative-gearing-after-july-2027.html', faq:[{q:'Can I still negatively gear a property I bought before the 2026 Budget?', a:'Yes. An established residential property acquired, by contract, before 7:30pm AEST on 12 May 2026 keeps the existing treatment, so a rental loss can still reduce tax on salary, until the property is sold.'},{q:'Can a rental loss on an established property bought from 1 July 2027 be offset against salary?', a:'No. Under section 26-155 of the Income Tax Assessment Act 1997, inserted by the Treasury Laws Amendment (Tax Reform No. 1) Act 2026, the loss is quarantined. It carries forward and can only be applied against net income from residential dwellings, including capital gains on them.'},{q:'Does buying through a trust or company avoid the negative gearing change?', a:'No. The change applies to individuals, partnerships, companies and most trusts. Trusts and companies never passed rental losses to anyone\'s salary, so for them the larger changes are the CGT reform for trusts and the proposed minimum tax on discretionary trusts, which is not yet law.'}]},
  {slug:'brisbane-property-market-update-october-2026', desc:'Brisbane fell 2.0% in October 2026, the steepest of any capital, and Adelaide 1.2%. September was revised down for both. What the quarterly figures say.', date:'5 November 2026', iso:'2026-11-05', cat:'Market update', title:'Brisbane Property Market Update: October 2026', seo:'Brisbane Property Market Update, Oct 2026', og:'assets/og-brisbane-market-update-oct-2026.jpg', file:'brisbane-market-update-october-2026.html'},
  {slug:'sell-first-or-buy-first', desc:'Vendors are accepting subject-to-sale offers again. In a falling market that is the trap. Why we say sell first now, and what would change the answer.', date:'23 October 2026', iso:'2026-10-23', cat:'Strategy', title:'Sell First or Buy First: Why the Answer Has Changed', seo:'Sell first or buy first in a falling market', og:'assets/og-sell-first-or-buy-first.jpg', file:'sell-first-or-buy-first.html', updated:'2026-12-14', updatedLabel:'14 December 2026', faq:[{q:'Should I sell first or buy first in a falling market?',a:'On the current Cotality data for Brisbane and Adelaide, sell first. You sell at today\'s price and buy at a later one, and your purchase offer carries no sale condition. Bridging and subject-to-sale both lock the purchase at today\'s price while your own sale lands at a later, lower one. This depends on the direction of prices and reverses if they turn.'},{q:'What is a subject-to-sale clause and why do vendors discount it?',a:'It makes your purchase conditional on selling your own home by a stated date, so the vendor carries your risk. In Queensland most such clauses let the vendor keep marketing and serve a notice, commonly 48 to 72 hours, requiring you to go unconditional or walk away if a better offer arrives. Vendors accept it when they have fewer offers and discount it because it is the weakest form of offer.'},{q:'What would change the sell-first recommendation?',a:'A rate cut or a clear easing signal from the Reserve Bank, buyer sentiment returning toward its long-run average, and the annual change in listings turning negative. Any two together and the sequence reverses. The page will carry a dated update if that happens.'}]},
  {slug:'why-you-lost-the-last-one', desc:'The reasons buyers lose repeat, and almost none are about money. Offer rejected, passed in, walked away: five patterns and what changes next time.', date:'28 October 2026', iso:'2026-10-28', cat:'Strategy', title:'Why You Lost the Last One', seo:'Why you keep missing out on properties', og:'assets/og-why-you-lost-the-last-one.jpg', file:'why-you-lost-the-last-one.html'},
  {slug:'home-loan-pre-approval-explained', desc:'What pre-approval is, what it isn\'t, how long it lasts, and why most people who say they\'re ready to buy don\'t have one yet. CapitalVue, Adelaide and SEQ.', date:'21 October 2026', iso:'2026-10-21', cat:'Due diligence', title:'Pre-approval, Explained by Someone Who Isn\'t Selling You a Loan', seo:'Pre-approval, explained without a loan to sell', og:'assets/og-pre-approval-explained.jpg', file:'pre-approval-explained.html', faq:[{q:'What is home loan pre-approval?',a:'A conditional indication from a lender that, on the income, expenses, debts and deposit you have provided, it would be prepared to lend you up to a stated amount. It is not final approval. The property still has to be accepted and valued, and your circumstances have to be unchanged at contract.'},{q:'How long does pre-approval last?',a:'Published lender and broker guidance puts the range at three to six months, and individual lender certificates commonly run 90 days from issue. A change in income, employment, debts, lender policy or interest rates can end it earlier. Check the date on your letter.'},{q:'Does pre-approval guarantee my loan will be approved?',a:'No. Pre-approval is conditional. Final approval only comes after the lender has valued the specific property and completed its own checks on it. A valuation below the contract price or a property the lender will not accept can both result in a decline.'}]},
  {slug:'borrowing-capacity-housing-cycles', desc:'A 1.25 point rise in the cash rate has removed about 10% of borrowing capacity in 2026. What eight past cycles, consumer confidence and the housing supply gap say next.', date:'20 October 2026', iso:'2026-10-20', updated:'2026-12-14', updatedLabel:'14 December 2026', cat:'Market update', title:'Borrowing Capacity, Past Cycles and the Supply Gap', seo:'Housing Cycles and Borrowing Power 2026', og:'assets/og-borrowing-capacity-cycles.jpg', file:'borrowing-capacity-cycles.html'},
    {slug:'adelaide-property-market-update-september-2026', desc:'Adelaide fell 1.3% and Brisbane 1.5% in September 2026, yet both are still up over the year. What the fourth RBA rate rise of 2026 means for buyers.', date:'3 October 2026', iso:'2026-10-03', cat:'Market update', title:'Adelaide Property Market Update: September 2026', seo:'Adelaide Property Market Update, Sep 2026', og:'assets/og-adelaide-market-update-sep-2026.jpg', file:'adelaide-market-update-september-2026.html'},
  {slug:'brisbane-flood-risk-flood-maps', desc:'A council flood map is a screening test, not a diagnosis. What the Brisbane Flood Awareness Map leaves out, and the checks to run before you buy.', date:'22 September 2026', iso:'2026-09-22', cat:'Due diligence', author:'Dr Rebecca Cox', title:'Brisbane Flood Risk: What the Flood Maps Do Not Tell You', seo:'Brisbane Flood Risk: What Flood Maps Miss', og:'assets/og-brisbane-flood-risk.jpg', file:'brisbane-flood-risk.html'},  
    {slug:'brisbane-property-market-update-august-2026', desc:'Brisbane values are up 10.8% over the year and down 2.7% over three months. Why the quarterly figure describes the market you would buy into.', date:'8 September 2026', iso:'2026-09-08', cat:'Market update', title:'Brisbane Property Market Update: What the August 2026 Data Says', seo:'Brisbane Property Market Update, August 2026', og:'assets/og-brisbane-market-update-aug-2026.jpg', file:'brisbane-market-update-august-2026.html'},
  {slug:'buyers-agent-fees-australia', desc:"Fixed fee, percentage or success fee: what a buyers agent costs in Australia, how each model changes the agent's incentives, and how the ATO treats it.", date:'17 August 2026', iso:'2026-08-17', updated:'2026-12-31', updatedLabel:'31 December 2026', cat:'Fees', title:'Buyers Agent Fees in Australia: What You Actually Pay', seo:'Buyers Agent Fees in Australia 2026', og:'assets/og-buyers-agent-fees.jpg', file:'buyers-agent-fees.html'},
  {slug:'adelaide-house-vs-unit-yield-gap', desc:'Adelaide units return about 4.3% gross against 3.4% for houses. The cost that never shows in a yield figure, and why units win less often than it suggests.', date:'5 August 2026', iso:'2026-08-05', updated:'2026-11-25', updatedLabel:'25 November 2026', cat:'Market update', title:'Adelaide&#39;s House vs Unit Yield Gap, and the Cost That Eats It', seo:'Adelaide House vs Unit Yields 2026', og:'assets/og-adelaide-yield.jpg', file:'adelaide-yield-gap.html'},
  {slug:'property-due-diligence-checklist', desc:'A building and pest report covers about a third of the risk. The flood, zoning, title, body corporate and insurance checks to run in Adelaide and SEQ.', date:'6 July 2026', iso:'2026-07-06', cat:'Due diligence', title:'Property Due Diligence Checklist: Adelaide &amp; SEQ Investors', seo:'Property Due Diligence Checklist', file:'due-diligence.html'},
  {slug:'wait-or-buy-brisbane-2026', desc:'Holding preapproval for Brisbane? A framework for weighing six months of waiting against the growth and rent you give up, using May 2026 Cotality data.', date:'17 June 2026', iso:'2026-06-17', cat:'Market update', title:'Wait or Buy? A Decision Framework for Brisbane Investors', seo:'Wait or Buy? Brisbane Investors 2026', file:'wait-or-buy.html'},
  {slug:'australian-property-investment-structures', desc:'Individual, joint, company, family trust, unit trust or SMSF: how each ownership structure affects tax, asset protection and borrowing for investors.', date:'6 May 2026', iso:'2026-05-06', cat:'Strategy', title:'Australian Property Investment Structures', file:'structures.html'},
  {slug:'rental-crisis-cgt-investors', desc:'Record-low vacancies, proposed CGT changes and the role investors play in rental supply: what the early 2026 data means for property buyers.', date:'20 March 2026', iso:'2026-03-20', cat:'Market update', title:'The Perfect Storm: Rental Crisis, CGT Changes &amp; the Role of Investors', seo:'Rental Crisis &amp; CGT: What Investors Face', file:'perfect-storm.html'},
  {slug:'cgt-discount-review', desc:'The 50% CGT discount is under formal government review. What it costs, who it benefits, and what a change would mean for Australian property investors.', date:'5 February 2026', iso:'2026-02-05', cat:'Policy', title:'Australia&#39;s CGT Discount Is Under Formal Government Review', seo:'CGT Discount Review: What It Means', file:'cgt-review.html'},
  {slug:'benefits-of-rentvesting', desc:'Rentvesting explained: rent where you want to live, buy where you can afford to invest. How it works, a Brisbane and Melbourne case study, and the risks.', date:'24 November 2025', iso:'2025-11-24', cat:'Strategy', title:'The Benefits of Rentvesting Explained', file:'rentvesting.html'},
];
// Publish-date guard. An entry whose iso date is after today in Brisbane is left
// out of every surface (page, blog grid, related links, sitemap, llms.txt) and
// appears on the first build on or after that date. Trigger that build with any
// push, or "Trigger deploy" in Netlify. Queensland has no daylight saving, so
// Brisbane is a fixed UTC+10 and the arithmetic below is exact.
const TODAY_BNE = new Date(Date.now() + 10*3600*1000).toISOString().slice(0,10);
const ARTICLES = ALL_ARTICLES.filter(a => a.iso <= TODAY_BNE).sort((a, b) => b.iso.localeCompare(a.iso));
ALL_ARTICLES.filter(a => a.iso > TODAY_BNE).forEach(a => console.log('Scheduled, not yet published:', a.slug, a.iso));

const articleSchema = a => ({"@context":"https://schema.org","@type":"BlogPosting","headline":esc(a.title),"datePublished":a.iso,"dateModified":a.updated||a.iso,"author":PEOPLE[AUTHOR_KEY(a.author)],"publisher":{"@type":"Organization","name":"CapitalVue","logo":{"@type":"ImageObject","url":BASE+"assets/cv-logo-stacked.png"}},"image":BASE+BLOGIMG[a.slug],"articleSection":a.cat,"mainEntityOfPage":{"@type":"WebPage","@id":BASE+"post-"+a.slug+".html"}});
const postCard = a => `<a class="post reveal" href="post-${a.slug}.html"><div class="thumb"><img src="${BLOGIMG[a.slug]}" alt="${esc(a.title)}" loading="lazy" decoding="async" width="820" height="470"><span class="cat">${a.cat}</span></div><div class="pb"><span class="dt">${a.date}</span><h3>${a.title}</h3><span class="rd">Read article →</span></div></a>`;
// Three more posts for the end of each article: the next three in the
// ARTICLES list, wrapping round. Every post gets exactly three internal links
// in from other posts, so older articles are never orphaned behind the blog index.
const relatedPosts = a => {
  const i = ARTICLES.findIndex(x=>x.slug===a.slug), n = ARTICLES.length;
  return [1,2,3].map(k=>ARTICLES[(i+k)%n]);
};
const articleBody = a => `
<section class="page-hero"><div class="wrap" style="max-width:820px;margin:0 auto">
  <div class="crumb"><a href="index.html">Home</a> / <a href="blog.html">Blog</a></div>
  <span class="eyebrow">${a.cat}</span>
  <h1 class="serif" style="font-size:clamp(1.8rem,3.8vw,2.6rem)">${a.title}</h1>
  <div class="article-meta">${a.date}${a.updated?` · Updated ${a.updatedLabel||a.updated}`:''} · By ${a.author||'Brad'} · CapitalVue</div>
</div></section>
<section><div class="wrap"><div class="article">
<img src="${BLOGIMG[a.slug]}" alt="${esc(a.title)}" decoding="async" style="width:100%;border-radius:16px;margin-bottom:2rem;aspect-ratio:16/8;object-fit:cover;box-shadow:var(--shadow-sm)">
${readContent(a.file)}
<p style="margin-top:2.4rem"><a href="blog.html" style="color:var(--emerald);font-weight:600">← Back to all articles</a></p>
</div></div></section>
<section class="bg-paper"><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">Keep reading</span><h2 class="serif">More from The Vue</h2></div>
  <div class="blog-grid">${relatedPosts(a).map(postCard).join('')}</div>
</div></section>
${ctaBand}`;

/* ---------------- 404 ---------------- */
const notFoundBody = `
<section class="page-hero"><div class="wrap" style="max-width:760px;margin:0 auto;text-align:center">
  <span class="eyebrow">Error 404</span>
  <h1 class="serif" style="font-size:clamp(1.9rem,4vw,2.8rem)">That page has moved, or never existed.</h1>
  <p style="margin-top:1rem">We rebuilt the CapitalVue site, so a few older links no longer resolve. Everything below is where you probably wanted to go.</p>
  <div class="hero-actions" style="margin-top:1.6rem;justify-content:center">
    <a class="btn btn-primary" href="index.html">Back to home</a>
    <a class="btn btn-outline-l" href="contact.html#book">Book a strategy call</a>
  </div>
</div></section>
<section><div class="wrap"><div class="team-grid" style="max-width:900px;margin:0 auto">
  <div class="member"><div><div class="nm"><a href="services.html">Services &amp; pricing</a></div><p>Fixed-fee buyers agent packages for investors and home buyers across QLD and SA.</p></div></div>
  <div class="member"><div><div class="nm"><a href="buying-power.html">Buying power calculator</a></div><p>Estimate what you could buy, your repayments and an illustrative growth picture in 60 seconds.</p></div></div>
  <div class="member"><div><div class="nm"><a href="tracker.html">CapitalVue Portfolio</a></div><p>Value, equity, loans and cash flow across your portfolio, set up for clients at settlement.</p></div></div>
  <div class="member"><div><div class="nm"><a href="team.html">Our team</a></div><p>Meet the buyers agents behind every CapitalVue purchase.</p></div></div>
  <div class="member"><div><div class="nm"><a href="blog.html">The Vue blog</a></div><p>Market updates, strategy and buying frameworks for Australian property.</p></div></div>
  <div class="member"><div><div class="nm"><a href="contact.html">Contact us</a></div><p>Call 0499 484 727 or book a free strategy call.</p></div></div>
</div></div></section>
${ctaBand}`;

const legalBody = (title,file) => `
<section class="page-hero"><div class="wrap" style="max-width:820px;margin:0 auto">
  <div class="crumb"><a href="index.html">Home</a> / ${title}</div>
  <h1 class="serif" style="font-size:clamp(1.8rem,3.8vw,2.4rem)">${title}</h1>
  <div class="article-meta">CapitalVue Pty Ltd · ABN 56 671 085 028</div>
</div></section>
<section><div class="wrap"><div class="article">
${readContent(file)}
<p style="margin-top:2.4rem"><a href="contact.html#book" style="color:var(--emerald);font-weight:600">Questions? Get in touch →</a></p>
</div></div></section>`;
const blogBody = `
${pageHero('Blog','Property Investment Blog – The Vue','Insight for Australian property investors.','Market updates, strategy and the frameworks we use with clients. Straight talk, no hype.')}
<section><div class="wrap">
  <div class="blog-grid">${ARTICLES.map(postCard).join('')}</div>
</div></section>
<section class="bg-paper"><div class="wrap"><div class="cta reveal">
  <span class="eyebrow" style="color:#4fc2c2">Free guide</span>
  <h2 class="serif">Get the Property Due Diligence Checklist.</h2>
  <p>The same checklist we run on every purchase. Enter your email and we'll send it over.</p>
  <div class="hero-actions" style="justify-content:center"><a class="btn btn-primary" href="contact.html#book">Request the checklist</a></div>
</div></div></section>`;

/* ---------------- CONTACT ---------------- */
const contactBody = `
${pageHero('Contact','Get in touch','Book a free strategy call.','Not sure where to start, or been in the market and stepped back? Tell us where you are at and we will tell you what we would look at next. If we are not the right people for it, we will say that too.')}
<section id="book"><div class="wrap">
  <div class="reveal" style="max-width:860px;margin:0 auto 52px">
    <div class="meetings-iframe-container" data-src="https://meetings-ap1.hubspot.com/brad660/ba-brad-reece?embed=true" style="min-height:720px"></div>
    <script type="text/javascript" src="https://static.hsappstatic.net/MeetingsEmbed/ex/MeetingsEmbedCode.js"></script>
    <noscript><p style="text-align:center"><a class="btn btn-primary" href="https://meetings-ap1.hubspot.com/brad660/ba-brad-reece" target="_blank" rel="noopener">Open the booking calendar</a></p></noscript>
    <p style="text-align:center;color:var(--muted);font-size:.85rem;margin-top:.9rem">Calendar not showing? <a href="https://meetings-ap1.hubspot.com/brad660/ba-brad-reece" target="_blank" rel="noopener" style="color:var(--emerald);text-decoration:underline">Open it in a new tab</a>.</p>
  </div>
  <div class="contact-grid">
  <div class="reveal">
    <h2 class="serif" style="font-size:1.6rem;margin-bottom:.6rem">Prefer to send a message?</h2>
    <p style="color:var(--muted);margin-bottom:1.3rem;font-size:.96rem">Not ready to pick a time? Send us a note and we'll reply within one business day.</p>
    <div class="hs-form-frame" data-region="ap1" data-form-id="9732e175-6e3c-4fd5-be4c-0ea2341cd65e" data-portal-id="45491120"></div>
    <script src="https://js-ap1.hsforms.net/forms/embed/45491120.js" defer></script>
    <p style="color:var(--muted);font-size:.8rem;margin-top:.9rem;line-height:1.5">This site uses cookies and tracking (Google, Meta and HubSpot) to measure traffic and advertising. See our <a href="privacy-policy.html" style="color:var(--emerald);text-decoration:underline">Privacy Policy</a>.</p>
  </div>
  <div class="reveal">
    <h2 class="serif" style="font-size:1.6rem;margin-bottom:1rem">Contact details</h2>
    <div class="info-row"><span class="ic">✉</span><div><div class="l">Email</div><a class="v" href="mailto:info@capitalvue.com.au">info@capitalvue.com.au</a></div></div>
    <div class="info-row"><span class="ic">✆</span><div><div class="l">Phone</div><a class="v" href="tel:+61499484727">0499 484 727</a></div></div>
    <div class="info-row"><span class="ic">⌖</span><div><div class="l">Office</div><div class="v">28 Bovelles St, Camp Hill QLD 4152</div></div></div>
    <div class="info-row"><span class="ic">◷</span><div><div class="l">Licensing</div><div class="v">QLD 4769773 · SA 335016</div></div></div>
    <div style="margin-top:22px;padding:22px;background:var(--navy);border-radius:var(--radius);color:#fff">
      <div class="stars" style="font-size:1.05rem">★★★★★</div>
      <p style="color:#c6d2e2;margin:.5rem 0 1rem">Rated 5.0 from 27 client reviews on Google.</p>
      <a class="btn btn-light" href="https://maps.app.goo.gl/s9fyPFnemrxc4oq56" target="_blank" rel="noopener">Read our reviews</a>
    </div>
  </div>
  </div>
</div></section>`;

const calcBody = `
${pageHero('Calculator','Borrowing &amp; buying power calculator','What can you buy, and what could it be worth?','Get an indicative buying budget and an illustrative growth picture in under a minute. Adjust the numbers, then reveal your results.')}
<section><div class="wrap">
<div class="calc-grid">
  <div class="calc-inputs reveal">
    <h2 class="serif" style="font-size:1.5rem;margin-bottom:.3rem">Your numbers</h2>
    <p style="color:var(--muted);font-size:.92rem;margin-bottom:1.4rem">Estimates only. Nothing is saved until you choose to reveal your results.</p>
    <div class="cf"><label>Your gross annual income</label><input id="inc1" inputmode="numeric" placeholder="$120,000"></div>
    <div class="cf"><label>Partner's gross annual income <span class="opt">(optional)</span></label><input id="inc2" inputmode="numeric" placeholder="$0"></div>
    <div class="cf"><label>Deposit / equity available</label><input id="dep" inputmode="numeric" placeholder="$100,000"></div>
    <div class="cf"><label>Monthly living expenses</label><input id="exp" inputmode="numeric" placeholder="$4,000"></div>
    <div class="cf-row">
      <div class="cf"><label>Other monthly loan repayments</label><input id="debt" inputmode="numeric" placeholder="$0"></div>
      <div class="cf"><label>Total credit card limits</label><input id="cc" inputmode="numeric" placeholder="$0"></div>
    </div>
    <div class="cf-row">
      <div class="cf"><label>Interest rate (%)</label><input id="rate" inputmode="decimal" value="7.06"></div>
      <div class="cf"><label>Loan term (years)</label><input id="term" inputmode="numeric" value="30"></div>
    </div>
    <p class="ca-note" style="margin:-.4rem 0 1.1rem">The rate is prefilled with the average variable rate for owner-occupiers paying principal and interest, 7.06% (Canstar, as reported 24 November 2026). Replace it with the rate you have actually been quoted. Your assessed rate is this figure plus the 3% serviceability buffer.</p>
    <div class="calc-assume">
      <div class="ca-head">Your growth assumption <span class="opt">(you choose)</span></div>
      <div class="cf-row">
        <div class="cf"><label>Annual growth rate (%)</label><input id="growth" inputmode="decimal" value="5"></div>
        <div class="cf"><label>Time horizon (years)</label><input id="years" inputmode="numeric" value="10"></div>
      </div>
      <p class="ca-note">This is an assumption you set, not a CapitalVue forecast. Past performance is not a reliable indicator of future performance and property values can fall as well as rise.</p>
    </div>
    <div class="calc-own">
      <label class="own-toggle"><input type="checkbox" id="own"><span>I already own property (add equity &amp; rental income)</span></label>
      <div id="ownFields" class="own-fields" hidden>
        <div class="cf"><label>Current property value(s)</label><input id="pval" inputmode="numeric" placeholder="$800,000"></div>
        <div class="cf-row">
          <div class="cf"><label>Current loan balance(s)</label><input id="ploan" inputmode="numeric" placeholder="$400,000"></div>
          <div class="cf"><label>Rent received (per week)</label><input id="prent" inputmode="numeric" placeholder="$550"></div>
        </div>
        <p class="ca-note">We estimate usable equity at 80% of value less current loans, shade rental income to 80%, and assess your existing loan at the buffered rate. Indicative only &mdash; a lender will assess your portfolio in detail.</p>
      </div>
    </div>
    <button type="button" id="revealBtn" class="btn btn-primary" style="width:100%;justify-content:center;margin-top:.4rem">Reveal my results</button>
    <p id="calc_err" style="color:#c0392b;font-size:.85rem;margin-top:.5rem;min-height:1em;text-align:center"></p>
  </div>

  <div class="calc-results reveal">
    <div id="gate" class="calc-gate">
      <h3 class="serif" style="font-size:1.4rem;margin-bottom:.4rem">Where should we send your results?</h3>
      <p style="color:var(--muted);font-size:.92rem;margin-bottom:1.1rem">Enter your details to unlock your indicative buying power and growth picture. We'll also send you a copy.</p>
      <div class="cf"><label>Full name</label><input id="g_name" autocomplete="name" placeholder="Jane Smith"></div>
      <div class="cf"><label>Email</label><input id="g_email" type="email" autocomplete="email" placeholder="you@example.com"></div>
      <div class="cf"><label>Mobile</label><input id="g_phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="04XX XXX XXX"></div>
      <input id="cv_hp" name="cv_hp" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" placeholder="">
      <p class="gate-notice">CapitalVue Pty Ltd (ABN 56 671 085 028) collects your details to respond to your enquiry and provide our services. We may share information with service providers, some located overseas, and use cookies and tracking (Google, Meta, HubSpot). Our <a href="privacy-policy.html" target="_blank" rel="noopener">Privacy Policy</a> explains how we handle your information and how to access, correct or complain.</p>
      <label class="gate-consent"><input type="checkbox" id="g_consent"><span>I've read and agree to CapitalVue's Privacy Policy.</span></label>
      <label class="gate-consent"><input type="checkbox" id="g_mkt"><span>Send me property insights and market updates from CapitalVue. I can unsubscribe anytime.</span></label>
      <button type="button" id="unlockBtn" class="btn btn-primary" style="width:100%;justify-content:center;margin-top:.7rem">Unlock my results</button>
      <p id="gate_err" class="gate-err"></p>
    </div>

    <div id="output" class="calc-output" hidden>
      <div class="ro-head">Your indicative results</div>
      <div class="ro-cards">
        <div class="ro-card ro-hero"><span class="ro-l">Indicative borrowing power</span><span class="ro-v" id="r_loan">—</span></div>
        <div class="ro-card"><span class="ro-l">Estimated purchase budget</span><span class="ro-v" id="r_budget">—</span><span class="ro-s">loan + deposit/equity, before buying costs</span></div>
        <div class="ro-card" id="r_usable_card" hidden><span class="ro-l">Usable equity from existing property</span><span class="ro-v" id="r_usable">—</span><span class="ro-s">~80% of value less current loans</span></div>
        <div class="ro-card"><span class="ro-l">Repayment at your rate</span><span class="ro-v" id="r_repay">—</span><span class="ro-s">per month, principal &amp; interest</span></div>
      </div>
      <div class="ro-growth">
        <div class="ro-g-head">Illustrative picture in <span id="r_years">10</span> years <span class="ro-g-sub">at <span id="r_growth">5</span>% growth you chose</span></div>
        <div class="ro-cards">
          <div class="ro-card"><span class="ro-l">Projected property value</span><span class="ro-v" id="r_fv">—</span></div>
          <div class="ro-card"><span class="ro-l">Projected equity</span><span class="ro-v" id="r_equity">—</span><span class="ro-s">value less remaining loan</span></div>
        </div>
      </div>
      <p id="r_flag" class="ro-flag" hidden></p>
      <a class="btn btn-primary" href="contact.html#book" style="width:100%;justify-content:center;margin-top:.4rem">Turn this into a plan — book a free call</a>
      <button type="button" id="editBtn" class="ro-edit">Change my numbers</button>
    </div>
  </div>
</div>

<div class="calc-disc">
  <strong>Important:</strong> This calculator provides indicative estimates only, based on the information you enter and general assumptions (a 3% serviceability buffer, 2026&ndash;27 resident tax rates, a minimum household living-expense estimate, and a conservative buffer applied to the result). It is deliberately cautious, so a lender may assess you higher or lower. It is not a loan approval, credit assistance, or personal financial or credit advice, and it does not account for your full circumstances or a lender's individual policies. CapitalVue is a licensed buyers agency, not a credit provider, mortgage broker or financial adviser. Speak to a licensed mortgage broker or lender for a borrowing assessment, and obtain independent financial advice before making any investment decision.
</div>
</div></section>

<section style="background:#f4f7fb"><div class="wrap" style="max-width:820px">
  <h2 class="serif" style="font-size:1.6rem;margin-bottom:1rem">How the borrowing power calculator works</h2>
  <p style="color:var(--muted);margin-bottom:1.4rem">This free borrowing power calculator gives Australian home buyers and property investors an indicative estimate of how much they could borrow, their likely purchase budget, and monthly repayments, plus an illustrative view of how the property could grow over time. Enter your income, deposit and expenses to see your buying power in about a minute. If you already own property, you can add your equity and rental income to estimate your next-purchase capacity. CapitalVue is a licensed Australian buyers agency operating across South East Queensland and South Australia.</p>
  <div class="faq">
    <div class="fq"><h3>How much can I borrow for a property?</h3><p>Your borrowing power depends mainly on your income, living expenses, existing debts and the interest rate. This calculator gives an indicative estimate using a 3% serviceability buffer, the way lenders stress-test repayments. A lender will assess your full circumstances and may lend more or less.</p></div>
    <div class="fq"><h3>How is my property buying budget calculated?</h3><p>Your estimated purchase budget is your indicative loan plus your available deposit or usable equity, before buying costs such as stamp duty and legal fees, which typically come out of your deposit.</p></div>
    <div class="fq"><h3>Can I use my existing property's equity to buy another?</h3><p>Yes. Tick "I already own property" to estimate your usable equity (roughly 80% of the property's value less your current loans) and factor in rental income, so you can see your indicative next-purchase capacity.</p></div>
    <div class="fq"><h3>Is this financial or credit advice?</h3><p>No. It is an indicative estimate only and not credit assistance or personal financial advice. Speak to a licensed mortgage broker or lender for a borrowing assessment, and obtain independent advice before making an investment decision.</p></div>
  </div>
</div>
  <p style="margin-top:1.6rem">Know your number? See what it buys in the markets we work in, on our <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> and <a href="buyers-agent-adelaide.html">Adelaide buyers agent</a> pages. Not sure you are ready yet? Take the free <a href="property-readiness.html">property readiness snapshot</a>.</p>
</section>

<style>
.faq{display:flex;flex-direction:column;gap:.4rem}
.fq{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px 20px}
.fq h3{font-size:1.02rem;margin-bottom:.4rem;color:var(--ink)}
.fq p{color:#33465f;font-size:.94rem}
.calc-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:start}
.calc-inputs,.calc-results{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:28px;box-shadow:var(--shadow-sm)}
.calc-results{background:linear-gradient(170deg,#0d3157,#061a30);color:#fff;border:0}
.cf{margin-bottom:1rem}
.cf label{display:block;font-size:.85rem;font-weight:600;color:var(--ink);margin-bottom:.35rem}
.calc-results .cf label{color:#dbe6f4}
.cf .opt{font-weight:400;color:var(--muted)}
.cf input{width:100%;padding:.7rem .9rem;border:1px solid var(--line);border-radius:10px;font-family:inherit;font-size:1rem;background:#fff;color:var(--ink)}
.cf-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end}
.cf-row .cf label{min-height:2.5em;display:flex;align-items:flex-end}
.calc-assume{background:#f4f7fb;border:1px solid var(--line);border-radius:14px;padding:16px;margin:1.1rem 0}
.calc-own{border:1px dashed var(--line);border-radius:14px;padding:14px 16px;margin:0 0 1.1rem}
.own-toggle{display:flex;align-items:center;gap:.6rem;font-weight:600;font-size:.9rem;color:var(--ink);cursor:pointer;user-select:none}
.own-toggle input{width:18px;height:18px;flex:0 0 auto;accent-color:var(--emerald)}
.own-fields{margin-top:14px}
.ca-head{font-weight:600;font-size:.9rem;margin-bottom:.7rem;color:var(--ink)}
.ca-note{font-size:.76rem;color:var(--muted);margin-top:.3rem;line-height:1.5}
.calc-gate .cf label{color:#dbe6f4}
.gate-err{color:#ff9b9b;font-size:.82rem;margin-top:.6rem;min-height:1em}
.gate-notice{color:#a9c0d8;font-size:.76rem;line-height:1.5;margin-top:.9rem}
.gate-notice a{color:#7fe3e3}
.gate-consent{display:flex;gap:.55rem;align-items:flex-start;font-size:.82rem;color:#dbe6f4;margin-top:.7rem;cursor:pointer}
.gate-consent input{margin-top:.15rem;width:16px;height:16px;flex:0 0 auto;accent-color:var(--emerald)}
.gate-consent a{color:#7fe3e3}
.hp{position:absolute!important;left:-9999px!important;top:auto;width:1px;height:1px;overflow:hidden;opacity:0}
.ro-head,.ro-g-head{font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#8fb3d6;font-weight:600;margin-bottom:1rem}
.ro-cards{display:flex;flex-direction:column;gap:12px}
.ro-card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column}
.ro-hero{background:rgba(79,194,194,.14);border-color:rgba(79,194,194,.4)}
.ro-card[hidden]{display:none}
.ro-l{font-size:.85rem;color:#c6d2e2}
.ro-v{font-size:1.7rem;font-weight:700;font-family:'Poppins','Poppins Fallback',sans-serif;margin-top:.15rem}
.ro-hero .ro-v{color:#7fe3e3}
.ro-s{font-size:.75rem;color:#8fb3d6;margin-top:.2rem}
.ro-growth{margin-top:1.4rem;padding-top:1.4rem;border-top:1px solid rgba(255,255,255,.12)}
.ro-g-sub{text-transform:none;letter-spacing:0;color:#8fb3d6;font-weight:400}
.ro-flag{background:rgba(255,196,120,.14);border:1px solid rgba(255,196,120,.35);color:#ffd9a8;font-size:.82rem;border-radius:10px;padding:10px 12px;margin-top:1rem;line-height:1.5}
.ro-edit{background:none;border:0;color:#8fb3d6;text-decoration:underline;font-family:inherit;font-size:.85rem;cursor:pointer;margin-top:.9rem;width:100%}
.calc-disc{font-size:.8rem;color:var(--muted);line-height:1.6;border-top:1px solid var(--line);margin-top:40px;padding-top:20px;max-width:860px}
@media(max-width:860px){.calc-grid{grid-template-columns:1fr;gap:20px}}
</style>

<script>
(function(){
  if(!document.getElementById('revealBtn')) return;
  function hsCtx(n){var c={pageUri:location.href,pageName:n||document.title},p=document.cookie.split(";");for(var i=0;i<p.length;i++){var k=p[i].trim();if(k.indexOf("hubspotutk=")===0){c.hutk=k.slice(11);break;}}return c;}
${GUARDS_JS}
  var HSCALC="https://api-ap1.hsforms.com/submissions/v3/integration/submit/45491120/9f419495-172c-4c2b-9578-e0e87d37fbbe";
  function el(id){return document.getElementById(id);}
  function num(id){var s=(el(id).value||'').toString().replace(/[^0-9.]/g,'');var v=parseFloat(s);return isNaN(v)?0:v;}
  function money(n){return '$'+Math.round(n).toLocaleString('en-AU');}
  function tax(g){var t=0;if(g>190000){t+=(g-190000)*0.45;g=190000;}if(g>135000){t+=(g-135000)*0.37;g=135000;}if(g>45000){t+=(g-45000)*0.30;g=45000;}if(g>18200){t+=(g-18200)*0.15;}return t;}
  function netAnnual(g){if(g<=0)return 0;return g-tax(g)-g*0.02;}
  function factor(ratePct,years){var r=ratePct/100/12,n=years*12;if(r===0)return 1/n;return r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);}
  function balance(loan,ratePct,years,after){var r=ratePct/100/12,k=after*12,m=loan*factor(ratePct,years);if(r===0)return Math.max(0,loan-m*k);var b=loan*Math.pow(1+r,k)-m*((Math.pow(1+r,k)-1)/r);return Math.max(0,b);}
  function calc(){
    var net=(netAnnual(num('inc1'))+netAnnual(num('inc2')))/12;
    var floor=num('inc2')>0?3500:2400;              // HEM-style minimum household living expenses
    var exp=Math.max(num('exp'),floor);
    var rate=num('rate')||7.06,term=num('term')||30;
    var surplus=net-exp-num('debt')-num('cc')*0.038;
    var dep=num('dep'),usable=0;
    if(el('own')&&el('own').checked){               // existing-property investor
      usable=Math.max(0,num('pval')*0.80-num('ploan'));   // accessible equity at 80% LVR
      surplus+=(num('prent')*52/12)*0.80;                 // net rent shaded to 80%
      surplus-=num('ploan')*factor(rate+3,term);          // existing loan assessed at buffered rate
      dep+=usable;
    }
    var HAIRCUT=0.88;                               // conservative buffer for lender policies/haircuts
    var maxLoan=(surplus>0?surplus/factor(rate+3,term):0)*HAIRCUT;
    var budget=maxLoan+dep;
    var repay=maxLoan*factor(rate,term);
    var g=num('growth'),yrs=num('years')||10;
    var fv=budget*Math.pow(1+g/100,yrs);
    var bal=balance(maxLoan,rate,term,Math.min(yrs,term));
    var equity=fv-bal;
    return {maxLoan:maxLoan,budget:budget,repay:repay,fv:fv,equity:equity,dep:dep,surplus:surplus,yrs:yrs,g:g,usable:usable};
  }
  function render(){
    var d=calc();
    el('r_loan').textContent=money(d.maxLoan);
    el('r_budget').textContent=money(d.budget);
    el('r_repay').textContent=money(d.repay);
    if(d.usable>0){el('r_usable_card').hidden=false;el('r_usable').textContent=money(d.usable);}else{el('r_usable_card').hidden=true;}
    el('r_fv').textContent=money(d.fv);
    el('r_equity').textContent=money(d.equity);
    el('r_years').textContent=d.yrs;
    el('r_growth').textContent=d.g;
    var flag=el('r_flag');
    if(d.surplus<=0){flag.hidden=false;flag.textContent="Based on these figures there isn't much surplus income to service a new loan. That's exactly the kind of thing a strategy call can work through.";}
    else if(d.budget>0 && d.dep/d.budget<0.20){flag.hidden=false;flag.textContent="Your deposit is under 20% of the budget, so lenders may require Lenders Mortgage Insurance (LMI), and buying costs like stamp duty come out of your deposit.";}
    else{flag.hidden=true;}
  }
  function reveal(){
    var ce=el('calc_err');
    if(num('inc1')<=0){ce.textContent='Please enter your gross annual income above to see results.';el('inc1').focus();return;}
    if(num('dep')<=0 && !(el('own').checked && num('pval')>0)){ce.textContent='Please enter your deposit, or your property value if you already own.';el('dep').focus();return;}
    ce.textContent='';
    el('gate').hidden=false;el('output').hidden=true;el('gate').scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  ['inc1','inc2','dep','exp','debt','cc','pval','ploan','prent'].forEach(function(id){var f=el(id);if(!f)return;f.addEventListener('input',function(){var v=f.value.replace(/[^0-9]/g,'');f.value=(v==='')?'':'$'+parseInt(v,10).toLocaleString('en-AU');});});
  el('own').addEventListener('change',function(){el('ownFields').hidden=!this.checked;});
  el('revealBtn').addEventListener('click',reveal);
  el('editBtn').addEventListener('click',function(){el('output').hidden=true;el('gate').hidden=false;var ub=el('unlockBtn');ub.disabled=false;ub.textContent='Unlock my results';});
  el('unlockBtn').addEventListener('click',function(){
    if((el('cv_hp').value||'')!==''){return;}   // honeypot (non-autofill name so browsers don't fill it): bots fill this, humans never see it
    var name=(el('g_name').value||'').trim(),email=(el('g_email').value||'').trim(),phone=(el('g_phone').value||'').trim();
    var err=el('gate_err');
    if(!cvValidName(name)){err.textContent='Please enter your name (letters only).';el('g_name').focus();return;}
    if(!cvValidEmail(email)){err.textContent='Please enter the email address you actually use. Your results are sent there.';el('g_email').focus();return;}
    if(!cvValidMobile(phone)){err.textContent='Please enter a real Australian mobile number.';el('g_phone').focus();return;}
    if(!el('g_consent').checked){err.textContent='Please agree to the Privacy Policy to continue.';return;}
    err.textContent='';
    var mkt=el('g_mkt')&&el('g_mkt').checked;
    var d=calc();
    var owns=el('own')&&el('own').checked;
    var summary='[Buying Power Calculator] Income1 '+money(num('inc1'))+', Income2 '+money(num('inc2'))+', Cash deposit '+money(num('dep'))+', Expenses/mo '+money(num('exp'))+'.'+(owns?(' EXISTING OWNER: value '+money(num('pval'))+', loan '+money(num('ploan'))+', rent/wk '+money(num('prent'))+', usable equity '+money(d.usable)+'.'):'')+' Indicative borrowing power '+money(d.maxLoan)+', budget '+money(d.budget)+', repayment/mo '+money(d.repay)+'. Illustrative value in '+d.yrs+'yr at '+d.g+'%: '+money(d.fv)+' (equity '+money(d.equity)+'). Marketing opt-in: '+(mkt?'yes':'no')+'.';
    var fields=[{name:'firstname',value:name},{name:'email',value:email},{name:'mobilephone',value:phone},{name:'message',value:summary}];
    var payload={fields:fields,context:hsCtx(),legalConsentOptions:{consent:{consentToProcess:true,text:"I have read and agree to CapitalVue's Privacy Policy and consent to CapitalVue collecting and handling my personal information."}}};
    var btn=el('unlockBtn');btn.disabled=true;btn.textContent='Unlocking...';
    render();el('gate').hidden=true;el('output').hidden=false;el('output').scrollIntoView({behavior:'smooth',block:'nearest'});
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'hs_form_submitted',form_source:'buying_power_calculator',marketing_optin:mkt?'yes':'no'});
    try{fetch(HSCALC,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true}).catch(function(){});}catch(e){}
    // Results email (netlify/functions/submit.mjs, source buying_power_calculator). Separate from the
    // HubSpot post above and never added to its payload. Fire and forget: CRM capture does not depend on it.
    if(location.protocol!=='file:'){try{fetch('/api/snapshot-submit',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({source:'buying_power_calculator',contact:{firstName:name,email:email,mobile:phone},consent:true,marketingOptIn:!!mkt,calc:{budget:Math.round(d.budget),maxLoan:Math.round(d.maxLoan),repay:Math.round(d.repay)},page:location.href,cv_hp2:''})}).catch(function(){});}catch(e){}}
  });
})();
</script>`;

/* ---------------- CITY LANDING PAGES ---------------- */
// ---- Full client results, sourced from the CapitalVue tracker (Aug 2026 valuations).
// Suburb + figures only. No client names or street numbers, per APP obligations.
const RESULTS = [
  {sub:'Morningside',    st:'QLD', type:'Investment',            paid:1925000, val:1990000},
  {sub:'Carina Heights', st:'QLD', type:'Investment',            paid:944500,  val:1250000},
  {sub:'Taigum',         st:'QLD', type:'Investment',            paid:865000,  val:1050000},
  {sub:'Chapel Hill',    st:'QLD', type:'Investment',            paid:1642500, val:1840000},
  {sub:'Keperra',        st:'QLD', type:'Owner-occupier',        paid:1160000, val:1260000},
  {sub:'Palmwoods',      st:'QLD', type:'Owner-occupier',        paid:1070000, val:1170000},
  {sub:'Kangaroo Point', st:'QLD', type:'Investment · apartment',paid:850000,  val:1193000},
  {sub:'Huntfield Heights',st:'SA', type:'Investment',           paid:630000,  val:770000},
  {sub:'St Morris',      st:'SA',  type:'Investment',            paid:1507000, val:1720000},
  {sub:'Elizabeth',      st:'SA',  type:'Investment',            paid:525000,  val:626000},
  {sub:'Andrews Farm',   st:'SA',  type:'Investment',            paid:585000,  val:689000},
  {sub:'Andrews Farm',   st:'SA',  type:'Investment',            paid:615000,  val:712800},
  {sub:'Salisbury',      st:'SA',  type:'Investment',            paid:575000,  val:625000},
];
const aud = n => '$' + n.toLocaleString('en-AU');
const growPc = r => ((r.val / r.paid - 1) * 100);
const resultsTable = state => {
  const rows = RESULTS.filter(r => r.st === state).sort((a,b) => growPc(b) - growPc(a));
  const paid = rows.reduce((t,r)=>t+r.paid,0), val = rows.reduce((t,r)=>t+r.val,0);
  return `<div class="res-wrap"><table class="res-table">
  <thead><tr><th>Suburb</th><th>Type</th><th>Purchased</th><th>Current value</th><th>Growth</th></tr></thead>
  <tbody>${rows.map(r=>`<tr><td><strong>${r.sub}</strong></td><td>${r.type}</td><td>${aud(r.paid)}</td><td>${aud(r.val)}</td><td class="g">+${growPc(r).toFixed(2)}%</td></tr>`).join('')}</tbody>
  <tfoot><tr><td colspan="2"><strong>${rows.length} purchases</strong></td><td><strong>${aud(paid)}</strong></td><td><strong>${aud(val)}</strong></td><td class="g"><strong>+${((val/paid-1)*100).toFixed(2)}%</strong></td></tr></tfoot>
  </table></div>`;
};

// Market figures sourced Aug 2026. Refresh quarterly: Cotality HVI (monthly release),
// SQM Research vacancy + asking rents (monthly), RBA cash rate.
const MKT_ASOF = 'December 2026';
const faqHtml = items => `<div class="faq">${items.map(f=>`<div class="fq"><h3>${f.q}</h3><p>${f.a}</p></div>`).join('')}</div>`;
const faqSchema = items => ({"@context":"https://schema.org","@type":"FAQPage","mainEntity":items.map(f=>({"@type":"Question","name":esc(f.q.replace(/<[^>]+>/g,'')),"acceptedAnswer":{"@type":"Answer","text":esc(f.a.replace(/<[^>]+>/g,''))}}))});
// A Service node that points back at the single RealEstateAgent entity (#organisation).
// Deliberately no address duplicated here: repeating it across two entities is a
// rich-results problem, not a bonus. No aggregateRating anywhere: the 27 reviews are
// Google reviews, and marking up reviews collected on another site breaks Google's
// review snippet guidelines (removed 15 Oct 2026).
const svcAreaSchema = (city,state,areas) => ({"@context":"https://schema.org","@type":"Service","@id":BASE+`buyers-agent-${city.toLowerCase()}.html#service`,"name":`Buyers agent services in ${city}`,"serviceType":"Buyers agent","description":`Licensed buyers agency helping property investors search, assess, negotiate and secure property in ${city}, ${state}.`,"url":BASE+`buyers-agent-${city.toLowerCase()}.html`,"provider":{"@id":BASE+"#organisation"},"areaServed":[{"@type":"City","name":city},...areas.filter(a=>a!==city).map(a=>({"@type":"Place","name":a}))],"offers":[{"@type":"Offer","name":"Full buyers agent service (investors)","price":"19500","priceCurrency":"AUD"},{"@type":"Offer","name":"Owner-occupier Evaluate and Negotiate","price":"11500","priceCurrency":"AUD"},{"@type":"Offer","name":"Evaluate Only","price":"7000","priceCurrency":"AUD","url":BASE+"evaluate-only.html"},{"@type":"Offer","name":"Auction bidding only","price":"1650","priceCurrency":"AUD"}]});
const statCard = (ic,col,bg,n,l,nc) => `<div class="hc-stat"><div class="ic" style="background:${bg};color:${col}">${ic}</div><div class="n"${nc?` style="color:${nc}"`:''}>${n}</div><div class="l">${l}</div></div>`;
const buyRow = p => `<div class="prob"><div class="q">${p.loc}</div><p style="margin-bottom:.5rem"><strong>${p.type}</strong></p><p>Purchased ${p.paid} &middot; now valued ${p.value}<br><span style="color:var(--emerald);font-weight:700">${p.grow} since purchase</span></p></div>`;
const dataNote = `<p class="disclaimer" style="margin-top:1.6rem">Market figures are indicative and current as at ${MKT_ASOF}. Dwelling values, quarterly and annual change: Cotality (formerly CoreLogic) Home Value Index, released 1 December 2026, results to 30 November 2026. Vacancy rates: SQM Research, October 2026. Asking rents: SQM Research, September 2026 data, released 13 October 2026. Cash rate: Reserve Bank of Australia, 4.85%, raised on 3 November 2026 and left unchanged at the 8 December 2026 decision. Figures change monthly and are provided as general market context only. Past performance is not a reliable indicator of future performance.</p>
<p class="disclaimer">CapitalVue Pty Ltd is a licensed buyers agency (QLD 4769773, SA 335016). Nothing on this page is personal financial advice, credit assistance or a recommendation to buy a particular property. Consider your own circumstances and obtain independent financial, credit, legal and tax advice before making a property decision.</p>`;

const BNE_FAQ = [
  {q:'How much does a buyers agent cost in Brisbane?', a:'CapitalVue charges fixed fees, not a percentage of the purchase price, so our fee does not rise when the price does. Full buyers agent service for investors is $19,500, owner-occupier Evaluate and Negotiate is $11,500, Evaluate Only is $7,000 if you will run the negotiation yourself, and auction bidding only is $1,650. Fees are published in full on our <a href="services.html">services page</a>, the <a href="evaluate-and-negotiate.html">owner-occupier service is detailed here</a> and <a href="evaluate-only.html">Evaluate Only here</a>.'},
  {q:'Is now a good time to buy an investment property in Brisbane?', a:'Brisbane dwelling values fell 0.6% in July 2026 and 0.6% over the quarter, after rising 14.8% across the year. At the same time vacancy sits near 0.9% and asking rents rose about 9.1% year on year. In plain terms, the capital growth run has paused while rental income has held up, which historically gives buyers more negotiating room. Whether that suits you depends entirely on your borrowing position, timeframe and risk tolerance, which is a conversation, not a blanket answer.'},
  {q:'Which Brisbane suburbs do you buy in?', a:'We focus on four Brisbane submarkets: the inner east (Morningside, Camp Hill, Carina Heights, Cannon Hill, Balmoral), the inner west and north-west (Chapel Hill, Kenmore, Keperra, Mitchelton), the northside corridor (Taigum, Zillmere, Bracken Ridge, Aspley, Chermside) and inner-city apartments (Kangaroo Point, Woolloongabba, South Brisbane, Newstead). We do not buy in a suburb simply because it is trending.'},
  {q:'Do I need to live in Brisbane to use a Brisbane buyers agent?', a:'No. A large share of our clients buy in Brisbane from interstate or overseas without inspecting in person. We inspect, video walk the property, run the due diligence, negotiate and manage settlement. Our office is in Camp Hill, so inspections are local to us rather than a flight away.'},
  {q:'What is the difference between a buyers agent and a real estate agent?', a:'A selling agent is paid by the vendor and is legally obliged to get the highest price for them. A buyers agent is engaged and paid by you, and works to secure the right property at the lowest defensible price. We never accept commissions or referral fees from sellers, developers or project marketers.'},
  {q:'What price range do you buy in around Brisbane?', a:'Most CapitalVue Brisbane purchases sit between roughly $850,000 and $1.6m, which is where the established, well-located stock in our four submarkets trades. Our documented client purchases span $850,000 for an inner-city apartment up to $1,925,000 for an inner-east house.'},
  {q:'How long does it take to buy a property in Brisbane?', a:'Most CapitalVue purchases run six to ten weeks from strategy session to signed contract, then a standard 30 to 45 day settlement. Tighter briefs take longer. We would rather miss a deal than push you into the wrong asset to hit a deadline.'},,
  {q:'Why do so many Brisbane listings have no price?', a:'If the property is going to auction, the selling agent and the auctioneer are not allowed to give you a price guide under the Property Occupations Act 2014 (Qld). On a private sale, a missing price is usually the seller&#39;s choice: testing the market, overpriced, or genuinely hard to price. We explain each one, and what it means for you, in <a href="why-no-price.html">why there is no price on the listing</a>.'}
];

/* ---------------- EVALUATE AND NEGOTIATE (campaign landing page) ----------------
   Matched landing page for the Meta EvalNeg ad set. Owner-occupier service at
   $11,500. Kept out of NAV on purpose: entry is paid traffic and the services
   page. Indexed, because it owns the "no asking price, what do I pay" query.
   Form posts to its own HubSpot form GUID, not the shared form[data-hs] handler,
   because it needs field validation, mobile normalisation and a Lead event. */
const EN_HS = 'https://api-ap1.hsforms.com/submissions/v3/integration/submit/45491120/f543c628-06ef-4c53-98cd-257fb7e6f001';
const enOpt = v => `<option value="${v}">${v}</option>`;
const enSelect = (id,name,label,opts) => `
        <div class="en-f">
          <label for="${id}">${label} <span class="en-req">*</span></label>
          <select id="${id}" name="${name}" required>
            <option value="" disabled selected>Select one</option>
            ${opts.map(enOpt).join('\n            ')}
          </select>
        </div>`;
const enWorth = (h,p) => `<div class="en-card reveal"><span class="hc-tag" style="background:rgba(20,143,143,.12);color:var(--emerald-d)">Not on the portals</span><h3>${h}</h3><p>${p}</p></div>`;
const evalNegBody = `
<section class="en-hero" id="start"><div class="wrap en-hero-grid">
  <div class="en-hero-copy">
    <span class="eyebrow">Evaluate and Negotiate service</span>
    <h1 class="serif">No asking price? Here&#39;s how we work out what to pay.</h1>
    <p>Send us the listings you like. We price each one from the sales data, check the flood and bushfire overlays, and negotiate the one you choose. $11,500 inc GST, published: $8,500 on engagement, $3,000 when your contract goes unconditional.</p>
  </div>
  <div class="en-hero-card">
    <div id="en-step1" class="en-step">
      <h2 class="en-q">When do you want to buy?</h2>
      <button type="button" class="en-tap" data-tf="Ready now">Ready now</button>
      <button type="button" class="en-tap" data-tf="3 to 6 months">3 to 6 months</button>
      <button type="button" class="en-tap" data-tf="6 to 12 months">6 to 12 months</button>
      <button type="button" class="en-tap" data-tf="12 months or more">12 months or more</button>
    </div>
    <div id="cv-evalneg-form" class="en-step" role="group" aria-label="Your details" hidden>
      <p class="en-chosen">Buying: <strong id="en-chosen-tf"></strong> <a href="#start" id="en-change">Change</a></p>
      <div class="en-f">
        <label for="cv-name">First name</label>
        <input type="text" id="cv-name" name="firstname" maxlength="80" autocomplete="given-name" required>
        <p class="en-ferr" hidden></p>
      </div>
      <div class="en-f">
        <label for="cv-mobile">Mobile</label>
        <input type="tel" id="cv-mobile" name="mobilephone" maxlength="24" inputmode="tel" autocomplete="tel" placeholder="04XX XXX XXX" required>
        <p class="en-ferr" hidden></p>
      </div>
      <div class="en-f">
        <label for="cv-email">Email</label>
        <input type="email" id="cv-email" name="email" maxlength="254" autocomplete="email" placeholder="you@example.com" required>
        <p class="en-ferr" hidden></p>
      </div>
      <div class="en-notice"><p><strong>How we use your details.</strong> CapitalVue Pty Ltd (ABN 56 671 085 028) collects the information on this form to assess whether our Evaluate and Negotiate service fits you and to contact you about your enquiry. We may share it with service providers who help us deliver this, including our CRM (HubSpot); some providers may store data overseas. You can access, correct or delete your details, or make a privacy complaint, by emailing <a href="mailto:info@capitalvue.com.au">info@capitalvue.com.au</a>. Full details are in our <a href="privacy-policy.html" target="_blank" rel="noopener">Privacy Policy</a>.</p></div>
      <div class="en-consent">
        <input type="checkbox" id="cv-consent">
        <label for="cv-consent">I agree to CapitalVue contacting me about my enquiry and I&#39;ve read the collection notice above.</label>
      </div>
      <p class="en-ferr" id="cv-consent-err" hidden></p>
      <div class="en-hp"><label for="cv-website">Website</label><input type="text" id="cv-website" name="website" tabindex="-1" autocomplete="off"></div>
      <p class="en-err" id="cv-err" hidden></p>
      <button class="btn btn-primary en-go" type="button">Check if it fits</button>
    </div>
    <div id="en-done" class="en-step" hidden>
      <div class="en-done"><h3 class="serif">Got it.</h3><p>We will come back within one business day with whether the service fits and what happens next.</p></div>
      <div id="cv-enrich">
        <p class="en-opt-h">Optional: tell us a little more so we can come prepared.</p>
        ${enSelect('cv-budget','budget_range','Budget range',['Under $800k','$800k to $1m','$1m to $1.3m','$1.3m to $1.6m','$1.6m to $2m','Over $2m','Not sure yet']).replace(' <span class="en-req">*</span>','').replace(' required>','>')}
        ${enSelect('cv-shortlist','shortlist_status','Found properties to check?',['Not yet','One or two in mind','A shortlist ready to go','Offer or auction coming up']).replace(' <span class="en-req">*</span>','').replace(' required>','>')}
        <div class="en-f">
          <label for="cv-areas">Suburbs or areas you are looking in</label>
          <input type="text" id="cv-areas" name="areas_of_interest" maxlength="200" placeholder="e.g. Camp Hill, Morningside, Adelaide inner east">
        </div>
        <button class="btn btn-primary en-go" type="button">Add these details</button>
      </div>
      <div class="en-alt">
        <a class="btn btn-ghost" href="contact.html#book" style="width:100%;justify-content:center;border-color:var(--navy);color:var(--navy)">Book a free strategy call</a>
        <p class="en-tel">Or call <a href="tel:+61499484727">0499 484 727</a></p>
      </div>
    </div>
    <p class="en-fine2">Licensed buyers agency, QLD 4769773, SA 335016.<br>No obligation. We will tell you if it is not the right fit.</p>
  </div>
</div></section>

<section class="bg-paper"><div class="wrap">
  <div class="en-cov">
    <div class="reveal">
      <h2 class="serif" style="margin-bottom:1.2rem">What $11,500 inc GST covers</h2>
      <p style="margin-bottom:1rem"><strong style="color:var(--ink)">Before you inspect.</strong> You find the homes on realestate.com.au or Domain and send them to us. For each one: a price range from comparable settled sales, flood and bushfire overlay status, zoning and any planning overlays, and a plain read of whether it fits the brief you gave us. You inspect the ones that pass.</p>
      <p style="margin-bottom:1rem"><strong style="color:var(--ink)">When you have chosen one.</strong> We negotiate the purchase: offer strategy, price, terms and conditions, and the back-and-forth with the selling agent, private treaty or auction. If it goes under the hammer we attend and bid for you as part of this fee.</p>
      <p style="margin-bottom:1rem"><strong style="color:var(--ink)">Included.</strong> Pre-contract and post-contract due diligence: we review the contract, the disclosure documents and the building and pest report, and tell you what to look for. We coordinate the building and pest inspection and the conveyancing. We also work with our broker partner so the timing and conditions your finance puts on the contract fit your situation. Each step is set up around you, not run as a standard package.</p>
      <p><strong style="color:var(--ink)">Not included.</strong> Finance advice and the loan itself, which are your broker&#39;s. The inspection, the conveyancing and the finance are carried out and charged by independent professionals, and you pay their fees directly.</p>
      ${AFTER_SETTLEMENT.replace('<p>','<p style="margin-top:1rem">')}
    </div>
    <div class="en-price reveal">
      <span class="eyebrow" style="color:#4fc2c2">Evaluate and Negotiate</span>
      <div class="price">$11,500 <span>inc GST</span></div>
      <p style="color:#c6d2e2;margin:-.4rem 0 1rem;font-size:.95rem">$8,500 on engagement, $3,000 when your contract goes unconditional. No percentage, no settlement fee.</p>
      <ul>
        ${li('Price range from comparable settled sales')}
        ${li('Flood, bushfire, zoning and overlay checks on every shortlisted home')}
        ${li('Review of the building and pest report')}
        ${li('Coordination of building and pest inspection and conveyancing')}
        ${li('Offer strategy, negotiation and the paperwork through to signing')}
        ${li('Auction attendance and bidding if it goes under the hammer, no separate charge')}
      </ul>
      <a class="btn btn-light" href="#start" style="width:100%;justify-content:center">Check if it fits</a>
      <p class="en-fine">Licensed buyers agency, QLD 4769773, SA 335016. General information only, not financial, credit, tax or legal advice.</p>
    </div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">The evidence</span><h2 class="serif">What &quot;worth&quot; means when the listing won&#39;t tell you</h2></div>
  <p class="en-stat reveal">In a November 2025 sample of Brisbane house listings, 63 per cent showed no price or range in the headline.<span class="en-src">Compare the Market, &quot;Buying blind: The Great Australian Scam of 2026&quot;, page dated 5 December 2025. Three and four bedroom houses on realestate.com.au and Domain, sampled November 2025, headlines classified.</span></p>
  <div class="en-worth">
    ${enWorth('Comparable sales, not the guide','A property is worth what similar homes nearby have sold for in the last few months, adjusted for the things that differ: land size, condition, position, aspect. We pull the settled sales, not the asking prices, and build the range from those. &quot;Offers over&quot; is a marketing line; the sales record is evidence.')}
    ${enWorth('The overlays that change the number','Two homes on the same street can be worth different amounts because one sits in a flood overlay, a bushfire zone, or a planning overlay that limits what you can do with it. We check every property on your shortlist against the state and council mapping before you inspect, so the Saturday goes on homes that are still worth what they look like.')}
    ${enWorth('Our experience','We know when a property sells off-market, and what it sold for. A portal only shows what was publicly listed, so that price never reaches realestate.com.au or Domain. On one recent search, we reviewed more than 1,300 properties against the client&#39;s criteria. 19 made the shortlist and the client inspected 3. That depth of evidence is what lets us call a fair price instead of guessing at one.<span class="en-src">CapitalVue search records, one anonymised client engagement.</span>')}
  </div>
</div></section>

<section class="bg-paper"><div class="wrap" style="max-width:820px">
  <div class="sec-head reveal"><span class="eyebrow">Fit</span><h2 class="serif">Who it&#39;s for, and who it isn&#39;t</h2></div>
  <p>For people still in the market and starting to feel it. You know exactly what you want and where. You have put in an offer on a home you had already mentally moved into, maybe more than one, and watched it go to someone else. Not because you wanted it less. Because you did not know what to actually put on the table.</p>
  <p style="margin-top:1rem">Designed for purchases from about $800,000. Below that, <a href="evaluate-only.html">Evaluate Only</a> usually fits better; ask us on the call.</p>
  <p style="margin-top:1rem">Not for investors building a portfolio, which is a <a href="services.html">different service with a different fee</a>, and not for anyone who has not started looking yet. If that is you, the free <a href="property-readiness.html">two-minute readiness check</a> is the better first step.</p>
  <p style="margin-top:1rem">Want to run the negotiation yourself? <a href="evaluate-only.html">Evaluate Only</a> gives you the same price evidence, checks and offer strategy for $7,000, and credits in full if you move to Evaluate and Negotiate within 90 days.</p>
  <p style="margin-top:1.6rem;text-align:center"><a class="btn btn-primary" href="#start">Back to the form</a></p>
</div></section>

<section><div class="wrap" style="max-width:820px">
  <div class="calc-disc" style="margin-top:0">
    <p style="margin-bottom:.8rem"><strong style="color:var(--ink)">General information only.</strong> This page provides general information about residential property and does not take into account your objectives, financial situation or needs. It is not financial product advice, credit assistance, or a recommendation to buy, sell, or finance any property or financial product.</p>
    <p style="margin-bottom:.8rem"><strong style="color:var(--ink)">A price range is not a valuation.</strong> Any range we give you is our opinion, formed from the sales evidence available at the time. It is not a sworn valuation and it is not a forecast of future value. Property values can fall as well as rise.</p>
    <p>Before making any property or borrowing decision, consider seeking independent financial, credit, taxation and legal advice suited to your circumstances. This page is published by <strong style="color:var(--ink)">CapitalVue Pty Ltd</strong> (ABN 56 671 085 028), a licensed buyers agent (QLD 4769773, SA 335016). CapitalVue does not provide financial product or credit advice. See our <a href="privacy-policy.html">Privacy Policy</a>.</p>
  </div>
</div></section>

<style>
.en-hero{background:radial-gradient(900px 400px at 85% -20%,#12457b,var(--navy) 55%,#061a30);color:#fff;padding:28px 0 34px}
.en-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:44px;align-items:center}
.en-hero .eyebrow{color:#4fc2c2}
.en-hero h1{font-size:clamp(1.75rem,4vw,2.9rem);color:#fff;margin-top:.5rem;line-height:1.15}
.en-hero-copy p{color:#c6d2e2;margin-top:.9rem;max-width:52ch;font-size:1rem;line-height:1.55}
.en-hero-card{background:#fff;border-radius:var(--radius);padding:22px;box-shadow:var(--shadow);color:var(--ink)}
.en-q{font-size:1.05rem;margin-bottom:12px;color:var(--ink)}
.en-tap{display:block;width:100%;min-height:52px;margin-bottom:8px;padding:0 18px;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-weight:600;font-size:1rem;color:var(--ink);text-align:left;cursor:pointer;transition:.15s}
.en-tap:hover,.en-tap:focus-visible{border-color:var(--emerald);box-shadow:0 0 0 3px rgba(20,143,143,.15);outline:none}
.en-chosen{font-size:.9rem;margin-bottom:14px;color:var(--muted)}
.en-chosen strong{color:var(--ink)}
.en-chosen a{margin-left:.5rem;color:var(--emerald);font-weight:600}
.en-notice{font-size:.78rem;line-height:1.55;color:var(--muted);background:#f6f8fb;border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-top:4px}
.en-consent{display:flex;gap:10px;align-items:flex-start;margin-top:10px}
.en-consent input{margin-top:3px;width:20px;height:20px;flex:0 0 auto;accent-color:var(--emerald)}
.en-consent label{font-size:.82rem;line-height:1.5}
.en-go{width:100%;justify-content:center;min-height:52px;margin-top:14px}
.en-ferr{color:#c0392b;font-size:.8rem;margin-top:4px;line-height:1.4}
.en-opt-h{font-size:.9rem;margin:6px 0 14px;color:var(--muted)}
.en-stat{font-size:1.1rem;line-height:1.6;max-width:820px;margin:0 auto 1.6rem;color:var(--ink);font-weight:600}
.en-worth{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.en-card{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:26px;box-shadow:var(--shadow-sm)}
.en-card h3{margin:.9rem 0 .6rem}
.en-card p{font-size:.95rem;line-height:1.7}
.en-src{display:block;margin-top:.9rem;font-size:.78rem;font-style:italic;font-weight:400;color:var(--muted)}
.en-cov{display:grid;grid-template-columns:1.15fr .85fr;gap:44px;align-items:start}
.en-price{background:linear-gradient(160deg,var(--navy-2),var(--navy));color:#fff;border-radius:var(--radius);padding:32px;box-shadow:var(--shadow)}
.en-price .price{font-size:2.3rem;font-weight:700;margin:.5rem 0 1.2rem}
.en-price .price span{font-size:.9rem;font-weight:500;color:#8fb3d6}
.en-price ul{list-style:none;margin-bottom:1.6rem}
.en-price li{display:flex;gap:.6rem;align-items:flex-start;color:#c6d2e2;font-size:.94rem;line-height:1.6;margin-bottom:.7rem}
.en-fine{font-size:.76rem;color:#8fb3d6;margin-top:1rem;line-height:1.6}
.en-f{margin-bottom:12px}
.en-f label{display:block;font-size:.84rem;font-weight:600;color:var(--ink);margin-bottom:6px}
.en-req{color:#c0392b}
.en-f input,.en-f select{width:100%;height:48px;padding:13px 16px;border:1px solid var(--line);border-radius:12px;font-size:1rem;font-family:inherit;color:var(--ink);background:#fff}
.en-f select{-webkit-appearance:none;appearance:none;padding-right:42px;cursor:pointer;background-image:url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNCcgaGVpZ2h0PSc5JyB2aWV3Qm94PScwIDAgMTQgOScgZmlsbD0nbm9uZSc+PHBhdGggZD0nTTEgMWw2IDYgNi02JyBzdHJva2U9JyM1NzY4N2YnIHN0cm9rZS13aWR0aD0nMicgc3Ryb2tlLWxpbmVjYXA9J3JvdW5kJyBzdHJva2UtbGluZWpvaW49J3JvdW5kJy8+PC9zdmc+");background-repeat:no-repeat;background-position:right 16px center;background-size:14px 9px}
.en-f input:focus,.en-f select:focus{outline:none;border-color:var(--emerald);box-shadow:0 0 0 3px rgba(20,143,143,.12)}
.en-f input.bad,.en-f select.bad{border-color:#c0392b}
.en-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.en-err{color:#c0392b;font-size:.85rem;margin-top:.8rem;line-height:1.5}
.en-fine2{font-size:.76rem;color:var(--muted);text-align:center;margin-top:14px;line-height:1.5}
.en-alt{margin-top:20px;padding-top:20px;border-top:1px dashed var(--line)}
.en-tel{font-size:.85rem;color:var(--muted);text-align:center;margin-top:12px}
.en-tel a{color:var(--emerald);font-weight:600}
.en-done{text-align:center;padding:.6rem 0 1rem}
.en-done h3{color:var(--ink)}
.en-done p{margin-top:.6rem}
@media(max-width:860px){.en-hero{padding:14px 0 22px}.en-hero-grid{grid-template-columns:1fr;gap:14px}.en-hero h1{font-size:1.6rem;line-height:1.12;margin-top:.35rem}.en-hero-copy p{font-size:.92rem;line-height:1.45;margin-top:.55rem}.en-hero-card{padding:16px}.en-q{margin-bottom:10px}.en-worth{grid-template-columns:1fr}.en-cov{grid-template-columns:1fr;gap:28px}}
</style>

<script>
(function(){
  var f=document.getElementById('cv-evalneg-form'); if(!f) return;
${GUARDS_JS}
  var HS=${JSON.stringify(EN_HS)};
  var s1=document.getElementById('en-step1'), s3=document.getElementById('en-done');
  var tfEl=document.getElementById('en-chosen-tf'), err=document.getElementById('cv-err');
  var tf='', submitted=false, leadFired=false;
  function dl(o){window.dataLayer=window.dataLayer||[];window.dataLayer.push(o);}
  function cookie(n){var p=document.cookie.split(';');for(var i=0;i<p.length;i++){var c=p[i].trim();if(c.indexOf(n+'=')===0)return c.slice(n.length+1);}return '';}
  function mobile(v){
    var d=(v||'').replace(/[^0-9+]/g,'');
    if(d.indexOf('+614')===0&&d.length===12) return d;
    if(d.indexOf('614')===0&&d.length===11) return '+'+d;
    if(d.indexOf('04')===0&&d.length===10) return '+61'+d.slice(1);
    if(d.indexOf('+6104')===0&&d.length===13) return '+61'+d.slice(4);
    if(d.indexOf('6104')===0&&d.length===12) return '+61'+d.slice(3);
    if(d.indexOf('4')===0&&d.length===9) return '+61'+d;
    return '';
  }
  function emailOk(v){
    if(!v||v.length>254||v.indexOf(' ')>=0) return false;
    var p=v.split('@'); if(p.length!==2||!p[0]||p[0].length>64) return false;
    var l=p[0], bad=',;:<>()[]"';
    if(l.charAt(0)==='.'||l.charAt(l.length-1)==='.'||l.indexOf('..')>=0) return false;
    for(var x=0;x<l.length;x++){ if(bad.indexOf(l.charAt(x))>=0) return false; }
    var d=p[1].split('.'); if(d.length<2) return false;
    for(var i=0;i<d.length;i++){
      var s=d[i]; if(!s||s.charAt(0)==='-'||s.charAt(s.length-1)==='-') return false;
      for(var j=0;j<s.length;j++){ var c=s.charAt(j).toLowerCase(); if(!((c>='a'&&c<='z')||(c>='0'&&c<='9')||c==='-')) return false; }
    }
    var t=d[d.length-1]; if(t.length<2) return false;
    for(var k=0;k<t.length;k++){ var u=t.charAt(k).toLowerCase(); if(u<'a'||u>'z') return false; }
    return true;
  }
  function show(step){
    s1.hidden=step!==1; f.hidden=step!==2; s3.hidden=step!==3;
  }
  function ferr(el,msg){
    var p=el.parentNode.querySelector('.en-ferr');
    if(msg){el.classList.add('bad');p.textContent=msg;p.hidden=false;}
    else{el.classList.remove('bad');p.hidden=true;}
  }
  history.replaceState({enStep:1},'');
  var taps=document.querySelectorAll('.en-tap');
  for(var i=0;i<taps.length;i++){taps[i].addEventListener('click',function(){
    tf=this.getAttribute('data-tf'); tfEl.textContent=tf;
    dl({event:'en_step1_complete',timeframe:tf});
    history.pushState({enStep:2},'');
    show(2); document.getElementById('cv-name').focus();
  });}
  document.getElementById('en-change').addEventListener('click',function(e){e.preventDefault();if(history.state&&history.state.enStep===2)history.back();else show(1);});
  window.addEventListener('popstate',function(){
    if(submitted) return;
    show(history.state&&history.state.enStep===2&&tf?2:1);
  });
  var HSCTX=function(){var c={pageUri:location.href,pageName:document.title},h=cookie('hubspotutk');if(h)c.hutk=h;return c;};
  function backup(stage,extra){
    try{
      var o={stage:stage,pageUrl:location.href};
      for(var k in extra){o[k]=extra[k];}
      fetch('/.netlify/functions/evalneg-backup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(function(){});
    }catch(e){}
  }
  var CONSENT={consent:{consentToProcess:true,text:"I agree to CapitalVue contacting me about my enquiry and I've read the collection notice above."}};
  function step2(){
    if(document.getElementById('cv-website').value) return;
    var nm=document.getElementById('cv-name'), mb=document.getElementById('cv-mobile'), em=document.getElementById('cv-email'), cb=document.getElementById('cv-consent'), ce=document.getElementById('cv-consent-err');
    var ok=true, first=null, norm=mobile(mb.value);
    function flag(el,msg){ferr(el,msg);if(msg){ok=false;if(!first)first=el;}}
    flag(nm,nm.value.trim()?(cvValidName(nm.value)?'':'Please enter your first name (letters only).'):'Please enter your first name.');
    flag(mb,mb.value.trim()?((norm&&cvValidMobile(mb.value))?'':'Please enter a real Australian mobile, e.g. 04XX XXX XXX.'):'Please enter your mobile number.');
    flag(em,em.value.trim()?((emailOk(em.value.trim())&&cvValidEmail(em.value))?'':'Please enter the email address you actually use.'):'Please enter your email address.');
    if(!cb.checked){ce.textContent='Please tick to confirm you agree.';ce.hidden=false;ok=false;if(!first)first=cb;}else{ce.hidden=true;}
    if(!ok){first.focus();return;}
    err.hidden=true;
    backup('step2',{firstName:nm.value.trim(),email:em.value.trim(),mobileTyped:mb.value.trim(),mobile:norm,timeframe:tf,consent:true,website:document.getElementById('cv-website').value});
    var body={fields:[
      {name:'email',value:em.value.trim()},
      {name:'firstname',value:nm.value.trim()},
      {name:'mobilephone',value:norm},
      {name:'cv_timeframe_stated',value:tf}
    ],context:HSCTX(),legalConsentOptions:CONSENT};
    var btn=f.querySelector('.en-go'), lbl=btn.textContent;
    btn.disabled=true; btn.textContent='Sending...';
    fetch(HS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    .then(function(r){ if(!r.ok) throw new Error('bad'); return r; })
    .then(function(){
      submitted=true;
      if(!leadFired){leadFired=true;dl({event:'generate_lead',form_source:'evalneg_page'});if(window.fbq) fbq('track','Lead');}
      window.enEmail=em.value.trim(); window.enName=nm.value.trim(); window.enMob=norm;
      show(3);
    })
    .catch(function(){
      btn.disabled=false; btn.textContent=lbl;
      err.textContent='Sorry, something went wrong. Please email info@capitalvue.com.au and we will respond right away.';
      err.hidden=false;
    });
  }
  f.querySelector('.en-go').addEventListener('click',step2);
  ['cv-name','cv-mobile','cv-email'].forEach(function(id){document.getElementById(id).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();step2();}});});
  var ef=document.getElementById('cv-enrich');
  function enrich(){
    var fields=[{name:'email',value:window.enEmail||''},{name:'firstname',value:window.enName||''},{name:'mobilephone',value:window.enMob||''},{name:'cv_timeframe_stated',value:tf}];
    var b=document.getElementById('cv-budget').value, sl=document.getElementById('cv-shortlist').value, ar=document.getElementById('cv-areas').value.trim();
    if(b) fields.push({name:'budget_range',value:b});
    if(sl) fields.push({name:'shortlist_status',value:sl});
    if(ar) fields.push({name:'areas_of_interest',value:ar});
    var btn=ef.querySelector('.en-go');
    if(fields.length<5||!fields[0].value){btn.textContent='Nothing to add';return;}
    backup('details',{firstName:window.enName||'',email:window.enEmail||'',mobile:window.enMob||'',timeframe:tf,budget:b,shortlist:sl,areas:ar,consent:true});
    btn.disabled=true; btn.textContent='Saving...';
    fetch(HS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:fields,context:HSCTX(),legalConsentOptions:CONSENT})})
    .then(function(r){ if(!r.ok) throw new Error('bad'); btn.textContent='Added, thank you'; })
    .catch(function(){ btn.disabled=false; btn.textContent='Could not save, try again'; });
  }
  ef.querySelector('.en-go').addEventListener('click',enrich);
})();
</script>`;

const brisbaneBody = `
${pageHero('Buyers Agent Brisbane','Brisbane &middot; Investor buyers agency','Buyers agent Brisbane: we buy the property, you keep the leverage.','A licensed Brisbane buyers agency for investors, with a Camp Hill office so the inspections are ours, not yours.')}

<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">Brisbane market, ${MKT_ASOF}</span><h2 class="serif">Brisbane is leading the downturn. The rental market is holding.</h2></div>
  <div class="hc-stats" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
    ${statCard('⌂','#6d3bf0','#eef0ff','$980,865','Median dwelling value (Cotality, November 2026)')}
    ${statCard('↘','#b4482f','#fdeeea','-7.5%','Change over the November 2026 quarter')}
    ${statCard('↘','#b4482f','#fdeeea','-5.1%','Annual change to November 2026')}
    ${statCard('◈','#148f8f','#e3f4f4','1.0%','Rental vacancy rate (SQM, October 2026)','#148f8f')}
  </div>
  <div class="mkt-copy" style="max-width:820px;margin:2.4rem auto 0">
    <p>For two years Brisbane was the capital everyone pointed at. It is now leading the fall. Cotality's November 2026 index has Brisbane dwelling values down 3.0% for the month and 7.5% across the quarter, the largest falls of any capital on both measures. Values are 5.1% lower than a year ago and 11.7% below their May 2026 peak, so the past year's gain has been given back and more.</p>
    <p>The income side of the ledger tells a different story. Brisbane's vacancy rate was 1.0% in October, asking rents average roughly $754 a week, and rents rose about 7.2% over the year to mid-October. Median house values are around $1,072,369 and units around $776,624. Over the year houses are down 5.6% and units 2.8%.</p>
    <p>Put together, that is a market where the price side has fallen while the income side has held. Vendors who listed expecting last year's result are meeting buyers who have read this year's data. That gap is where a buyers agent earns their fee, and it is why we are having more honest conversations with sellers now than at any point in the last two years.</p>
    <p>The other number that matters is the cost of money. The RBA cash rate is 4.85%. The Board left it unchanged on 8 December 2026 after five increases this year, and it remains the highest setting since 2008. Higher rates compress borrowing capacity, which is precisely why knowing your genuine buying position before you start looking is worth more than another weekend of open homes. Our <a href="buying-power.html">buying power calculator</a> gives you an indicative figure in about a minute.</p>
    <p>For the full read on where values and rents moved, see our <a href="post-adelaide-property-market-update-november-2026.html">November 2026 market update</a>, which covers Brisbane and Adelaide, and for timing, <a href="post-wait-or-buy-brisbane-2026.html">wait or buy</a>.</p>
  </div>
  ${dataNote}
</div></section>

<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Where we buy</span><h2 class="serif">Four Brisbane submarkets, chosen deliberately.</h2><p>We do not cover every postcode in South East Queensland. We cover the pockets we know well enough to price a property without guessing.</p></div>
  <div class="prob-grid" style="grid-template-columns:1fr 1fr">
    <div class="prob"><div class="q">Inner east</div><p>Morningside, Camp Hill, Carina Heights, Cannon Hill, Balmoral. Established, tightly held, close to the city and the Gabba precinct. Three of our documented client purchases sit here, including Carina Heights at +32.35% since acquisition. This is our home ground, our office is in Camp Hill.</p></div>
    <div class="prob"><div class="q">Inner west and north-west</div><p>Chapel Hill, Kenmore, Keperra, Mitchelton, Everton Park. Larger blocks, strong school catchments and a family-buyer floor under prices. Suits investors who want a lower-volatility hold with genuine owner-occupier demand underneath.</p></div>
    <div class="prob"><div class="q">Northside corridor</div><p>Taigum, Zillmere, Bracken Ridge, Aspley, Chermside. Better entry prices and stronger gross yields than the inner ring, with infrastructure and retail investment continuing. Our Taigum purchase is up 21.39% since acquisition.</p></div>
    <div class="prob"><div class="q">Inner-city apartments</div><p>Kangaroo Point, Woolloongabba, South Brisbane, Newstead. The most misunderstood segment in Brisbane, and the one where stock selection matters most. Our Kangaroo Point apartment is our strongest single result at +40.35%. It is also the segment where buying the wrong building costs you years.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Proof, not promises</span><h2 class="serif">Brisbane purchases we have actually made.</h2><p>Every figure below is a real client purchase with the price paid and the current market value. Nothing here is a case study we wrote about someone else's deal.</p></div>
  ${resultsTable('QLD')}
  <p class="disclaimer" style="margin-top:1.4rem">Every row is a settled CapitalVue client purchase. Current values are indicative market estimates as at August 2026, not formal valuations or sale prices, and growth is measured from the purchase price at acquisition. Client names and street addresses are withheld. Individual results vary and past performance is not a reliable indicator of future performance.</p>
</div></section>

<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">How it works</span><h2 class="serif">Four stages, fixed fee, no surprises.</h2><p>Fixed fee, percentage or hybrid? How each model works, and what it rewards: <a href="post-buyers-agent-fees-australia.html">buyers agent fees in Australia</a>.</p></div>
  <div class="steps">
    <div class="step"><div class="num">1</div><h3>Strategy</h3><p>We establish your borrowing position, timeframe, risk tolerance and what the property actually needs to do. If the honest answer is that you are not ready, we say so.</p></div>
    <div class="step"><div class="num">2</div><h3>Search</h3><p>We work our agent relationships across the four submarkets, including stock that never reaches portals, and shortlist against your brief rather than what is available this weekend.</p></div>
    <div class="step"><div class="num">3</div><h3>Due diligence</h3><p>Comparable sales, building and pest, <a href="post-brisbane-flood-risk-flood-maps.html">flood and overlay checks</a>, body corporate records where relevant, and a defensible price ceiling we will not exceed on your behalf.</p></div>
    <div class="step"><div class="num">4</div><h3>Negotiate and settle</h3><p>We negotiate or bid, manage the contract through to settlement, then load the asset into CapitalVue Portfolio so you can see how it performs from day one.</p></div>
  </div>
  <div style="margin-top:26px"><div class="cta reveal" style="padding:44px 26px"><h2 class="serif" style="font-size:1.7rem">Find out what you can actually buy in Brisbane.</h2><p style="margin-top:.8rem">A free strategy call on what your brief can buy in Brisbane, and where.</p><div class="hero-actions" style="margin-top:1.3rem"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="tel:+61499484727">Call 0499 484 727</a></div></div></div>
</div></section>

<section><div class="wrap" style="max-width:860px">
  <div class="sec-head reveal"><span class="eyebrow">Common questions</span><h2 class="serif">Buyers agents in Brisbane, answered plainly.</h2></div>
  ${faqHtml(BNE_FAQ)}
  <p style="margin-top:1.8rem">Also buying in South Australia? See our <a href="buyers-agent-adelaide.html">Adelaide buyers agent</a> page, or read the full <a href="services.html">services and pricing</a> breakdown.</p>
</div></section>
${ctaBand}`;

const ADL_FAQ = [
  {q:'How much does a buyers agent cost in Adelaide?', a:'The same fixed fees apply regardless of the city: $19,500 for the full investor buyers agent service, $11,500 for owner-occupier Evaluate and Negotiate, $7,000 for Evaluate Only if you will run the negotiation yourself, and $1,650 for auction bidding only. Evaluate Only in Adelaide is for purchases from $700,000. We do not charge a percentage of the purchase price, and we do not accept commissions from sellers or developers. The <a href="evaluate-and-negotiate.html">owner-occupier service is detailed here</a> and <a href="evaluate-only.html">Evaluate Only here</a>.'},
  {q:'Are you licensed to buy property in South Australia?', a:'Yes. CapitalVue holds South Australian land agent licence 335016, alongside Queensland licence 4769773. Anyone acting as a buyers agent in South Australia must hold a current SA licence, so it is worth asking any agency you speak with to show you theirs.'},
  {q:'Is Adelaide still a good investment market in 2026?', a:'Adelaide dwelling values eased 0.2% in July 2026 after an annual rise of 10.5%, so like Brisbane the growth run has flattened rather than collapsed. The distinguishing feature is the rental market: vacancy sits at roughly 0.7%, the tightest of the mainland capitals. Adelaide has also become expensive relative to its own history, with median house values now above $1m, so the affordability argument that drove the last cycle is largely spent.'},
  {q:'Should I buy a house or a unit in Adelaide?', a:'It depends on whether you are buying for income or growth. On current Cotality figures Adelaide units yield around 4.3% gross against roughly 3.4% for houses, a meaningful gap, and units carry a median around $692,861 against roughly $1,007,684 for houses. Houses typically carry the land component that drives long-run growth. Neither is automatically right, which is exactly the trade-off we work through on a strategy call.'},
  {q:'What is your minimum purchase price in Adelaide?', a:'We buy from $700,000 upwards in South Australia. We have bought below that for clients previously and those results are published on this page, but in a flattening market the sub-$700,000 end is where build quality, tenant profile and resale depth get tested hardest. Above $700,000 we can be selective on the things that actually drive a fifteen-year hold.'},
  {q:'Which Adelaide suburbs do you buy in?', a:'Four clusters: the inner east (St Morris, Norwood, Payneham, Kensington, Marden), the northern corridor (Salisbury, Elizabeth, Parafield Gardens, Mawson Lakes), the western suburbs (Woodville, Findon, Seaton, Fulham Gardens) and the southern suburbs (Marion, Morphett Vale, Christies Beach, Hallett Cove). Each serves a different brief, from yield-led entry to established inner-ring holds.'},
  {q:'Can I buy in Adelaide from interstate?', a:'Yes, and most of our SA clients do. We handle inspections, due diligence, negotiation and settlement remotely, and we will tell you when a property genuinely warrants you getting on a plane. Buying interstate without representation is where most avoidable mistakes happen, because you cannot read a street from a listing photo.'},,
  {q:'What does a price range on an Adelaide listing mean?', a:'Under South Australian law the bottom of a quoted range cannot be lower than the agent&#39;s estimate or the vendor&#39;s price in the sales agency agreement, whichever is higher, and the top cannot exceed 110 per cent of the bottom. It describes the seller&#39;s floor, not what the property will sell for. We set out the rules in full in <a href="why-no-price.html">why there is no price on the listing</a>.'}
];

const adelaideBody = `
${pageHero('Buyers Agent Adelaide','Adelaide &middot; Investor buyers agency','Buyers agent Adelaide: licensed in SA, and honest about the cycle.','A licensed South Australian buyers agency for investors buying from $700,000 upwards, with a clear view of a market that has just come off the boil.')}

<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">Adelaide market, ${MKT_ASOF}</span><h2 class="serif">Australia's most resilient capital has turned, more gently than Brisbane.</h2></div>
  <div class="hc-stats" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
    ${statCard('⌂','#6d3bf0','#eef0ff','$902,994','Median dwelling value (Cotality, November 2026)')}
    ${statCard('↘','#b4482f','#fdeeea','-4.6%','Change over the November 2026 quarter')}
    ${statCard('↗','#148f8f','#e3f4f4','+0.6%','Annual change to November 2026','#148f8f')}
    ${statCard('◈','#148f8f','#e3f4f4','0.6%','Rental vacancy rate (SQM, October 2026)','#148f8f')}
  </div>
  <div class="mkt-copy" style="max-width:820px;margin:2.4rem auto 0">
    <p>Adelaide spent two years outperforming while larger capitals stalled. That phase has ended. Cotality's November 2026 index shows Adelaide dwelling values down 1.6% for the month and 4.6% across the quarter, with annual growth down to 0.6%. Values sit about 6.2% below their May 2026 peak, a smaller fall than Brisbane's 11.7%.</p>
    <p>Two numbers explain why. First, price: even after this year's falls, the median Adelaide house is around $962,292. Adelaide is no longer the affordable capital, and the affordability gap that powered the last cycle has largely closed. Second, rates: with the RBA cash rate at 4.85% after five increases in 2026 and a hold on 8 December, borrowing capacity has tightened for exactly the buyer cohort that drove Adelaide's run.</p>
    <p>What has not softened is the rental market. Adelaide's vacancy rate of 0.6% in October is level with Perth's as the tightest of the mainland capitals, with asking rents averaging around $648 a week. Rental growth of about 4.5% over the year is slower than Brisbane's, so Adelaide currently offers scarcity without the same rent momentum.</p>
    <p>The most actionable detail in Cotality's mid-2026 data was the yield gap. Adelaide units were returning roughly 4.3% gross against roughly 3.4% for houses in the July 2026 figures. That is a wide spread by historical standards, and it means the house-versus-unit decision in Adelaide right now is a genuine strategic choice rather than a default. We work through the numbers in <a href="post-adelaide-house-vs-unit-yield-gap.html">Adelaide's house vs unit yield gap</a>. Get your borrowing position clear first with our <a href="buying-power.html">buying power calculator</a>, then the choice gets easier.</p>
    <p><strong>Where we buy now.</strong> Our South Australian mandate starts at $700,000. We have bought well below that historically and the results table further down this page shows it, but in a market where values have stopped rising, the cheapest stock is where quality problems get exposed first. Above $700,000 we can be genuinely selective on land, position and tenant appeal instead of buying whatever the budget reaches.</p>
    <p>For the full read on where values and rents moved, see our <a href="post-adelaide-property-market-update-november-2026.html">Adelaide property market update, November 2026</a>.</p>
  </div>
  ${dataNote}
</div></section>

<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Where we buy</span><h2 class="serif">Four Adelaide clusters, four different jobs.</h2><p>Adelaide is a small enough market that suburb selection genuinely changes the outcome. These are the areas we buy in and why.</p></div>
  <div class="prob-grid" style="grid-template-columns:1fr 1fr">
    <div class="prob"><div class="q">Inner east</div><p>St Morris, Norwood, Payneham, Kensington, Marden. Established, land-constrained and the closest Adelaide has to blue chip. Our St Morris purchase at $1,507,000 is up 14.13% since acquisition. Lower yields, stronger long-run land value, and the cluster our $700,000-plus mandate points at most often.</p></div>
    <div class="prob"><div class="q">Northern corridor</div><p>Salisbury, Elizabeth, Andrews Farm, Parafield Gardens, Mawson Lakes. Where gross yields are strongest and where four of the six purchases shown below sit, including Elizabeth at +19.24% and Andrews Farm at +17.78%. We are now selective here and buy above $700,000, because quality varies sharply within a single postcode and the cheapest stock is where the avoidable mistakes live.</p></div>
    <div class="prob"><div class="q">Western suburbs</div><p>Woodville, Findon, Seaton, Fulham Gardens. Genuinely between the city and the coast, with ongoing gentrification and redevelopment. Often the best balance of yield and growth potential in the current market.</p></div>
    <div class="prob"><div class="q">Southern suburbs</div><p>Marion, Morphett Vale, Christies Beach, Hallett Cove, Huntfield Heights. Coastal appeal at a discount to the inner ring, supported by owner-occupier demand. Our Huntfield Heights purchase is our strongest South Australian result at +22.22%. Suits a longer hold where you want lifestyle demand underpinning the asset.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Credentials</span><h2 class="serif">What we bring to a South Australian purchase.</h2></div>
  <div class="hc-stats" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
    ${statCard('⚖','#6d3bf0','#eef0ff','SA 335016','Current South Australian land agent licence')}
    ${statCard('◈','#6d3bf0','#eef0ff','23','Client properties secured and settled')}
    ${statCard('⌂','#6d3bf0','#eef0ff','$21.31M','Total purchase value across clients')}
    ${statCard('★','#c9a24b','#faf3e2','5.0','From 28 Google reviews','#c9a24b')}
  </div>
  <div class="mkt-copy" style="max-width:820px;margin:2.2rem auto 0">
    <p>We are a Queensland-headquartered agency licensed to act in South Australia, and we are direct about what that means. You get a team that buys across multiple markets and can tell you honestly when Adelaide is not the right answer for your brief, which is not something a single-city agency has any incentive to say.</p>
    <p>South Australian purchases also carry their own disclosure regime. Every SA sale requires a Form 1 vendor statement under section 7 of the Land and Business (Sale and Conveyancing) Act 1994, and the detail buried in it routinely changes what a property is worth. We read them properly rather than forwarding them to you with a note saying "looks fine".</p>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">Proof, not promises</span><h2 class="serif">Our recent Adelaide purchases.</h2><p>Real client purchases with the price paid and the current market value. Five of these six sit below our current $700,000 minimum, and several are among our strongest results anywhere. We show them anyway, because the minimum moved for reasons that have nothing to do with how they performed.</p></div>
  ${resultsTable('SA')}
  <p class="disclaimer" style="margin-top:1.4rem">Every row is a settled CapitalVue client purchase. Current values are indicative market estimates as at August 2026, not formal valuations or sale prices, and growth is measured from the purchase price at acquisition. Client names and street addresses are withheld. Individual results vary and past performance is not a reliable indicator of future performance.</p>
  <div class="mkt-copy" style="max-width:820px;margin:1.8rem auto 0">
    <p><strong>Why the minimum moved, given those results.</strong> The honest answer is not that cheap Adelaide stock performed badly, because it plainly did not. It is that a fixed fee is a much larger share of a $525,000 purchase than a $900,000 one, and that the sub-$700,000 end of a flattening market is where build quality, tenant profile and resale depth get tested hardest. We would rather be selective on the things that drive a fifteen-year hold than buy whatever a tight budget reaches. If entry-price stock is genuinely the right answer for your brief, we will say so on the call, even though it is not where our mandate sits.</p>
    <p>Buying across both states? Our full track record spans 23 settled client purchases worth $21.31M, with combined capital growth of +16.44% since acquisition. The Queensland results are on the <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> page.</p>
  </div>
</div></section>

<section class="bg-paper"><div class="wrap">
  <div class="sec-head center reveal"><span class="eyebrow">How it works</span><h2 class="serif">The same four stages, wherever we buy.</h2><p>Fixed fee, percentage or hybrid? How each model works, and what it rewards: <a href="post-buyers-agent-fees-australia.html">buyers agent fees in Australia</a>.</p></div>
  <div class="steps">
    <div class="step"><div class="num">1</div><h3>Strategy</h3><p>Borrowing position, timeframe and objective first. This is also where we test whether Adelaide, Brisbane or neither is the right market for you right now.</p></div>
    <div class="step"><div class="num">2</div><h3>Search</h3><p>Agent relationships across the four clusters, including off-market and pre-market stock, shortlisted against your brief rather than against what is listed.</p></div>
    <div class="step"><div class="num">3</div><h3>Due diligence</h3><p>Comparable sales, building and pest, <a href="post-property-due-diligence-checklist.html">the Form 1 read in full</a>, strata records where relevant, and a price ceiling we will not exceed on your behalf.</p></div>
    <div class="step"><div class="num">4</div><h3>Negotiate and settle</h3><p>We negotiate or bid, run the contract through to settlement, then load the property into CapitalVue Portfolio so performance is visible from day one.</p></div>
  </div>
  <div style="margin-top:26px"><div class="cta reveal" style="padding:44px 26px"><h2 class="serif" style="font-size:1.7rem">Is Adelaide right for your next purchase?</h2><p style="margin-top:.8rem">A free strategy call. We will give you our read on the market, including when the answer is to wait.</p><div class="hero-actions" style="margin-top:1.3rem"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="tel:+61499484727">Call 0499 484 727</a></div></div></div>
</div></section>

<section><div class="wrap" style="max-width:860px">
  <div class="sec-head reveal"><span class="eyebrow">Common questions</span><h2 class="serif">Buyers agents in Adelaide, answered plainly.</h2></div>
  ${faqHtml(ADL_FAQ)}
  <p style="margin-top:1.8rem">Also looking at South East Queensland? See our <a href="buyers-agent-brisbane.html">Brisbane buyers agent</a> page, or read the full <a href="services.html">services and pricing</a> breakdown.</p>
</div></section>
${ctaBand}`;

const CALC_SCHEMA = [
  {"@context":"https://schema.org","@type":"WebApplication","name":"CapitalVue Property Buying Power Calculator","url":BASE+"buying-power.html","applicationCategory":"FinanceApplication","operatingSystem":"Web","browserRequirements":"Requires JavaScript","offers":{"@type":"Offer","price":"0","priceCurrency":"AUD"},"provider":{"@id":BASE+"#organisation"},"description":"Free calculator estimating your indicative property borrowing power, purchase budget, monthly repayments and illustrative growth, including equity release for existing owners."},
  {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
    {"@type":"Question","name":"How much can I borrow for a property?","acceptedAnswer":{"@type":"Answer","text":"Your borrowing power depends mainly on your income, living expenses, existing debts and the interest rate. This calculator gives an indicative estimate using a 3% serviceability buffer, the way lenders stress-test repayments. A lender will assess your full circumstances and may lend more or less."}},
    {"@type":"Question","name":"How is my property buying budget calculated?","acceptedAnswer":{"@type":"Answer","text":"Your estimated purchase budget is your indicative loan plus your available deposit or usable equity, before buying costs such as stamp duty and legal fees, which typically come out of your deposit."}},
    {"@type":"Question","name":"Can I use my existing property's equity to buy another?","acceptedAnswer":{"@type":"Answer","text":"Yes. Tick \"I already own property\" to estimate your usable equity (roughly 80% of the property's value less your current loans) and factor in rental income, so you can see your indicative next-purchase capacity."}},
    {"@type":"Question","name":"Is this financial or credit advice?","acceptedAnswer":{"@type":"Answer","text":"No. It is an indicative estimate only and not credit assistance or personal financial advice. Speak to a licensed mortgage broker or lender for a borrowing assessment, and obtain independent advice before making an investment decision."}}
  ]}
];

/* ---------------- WRITE ---------------- */
const EVALNEG_SCHEMA = {"@context":"https://schema.org","@type":"Service","name":"Evaluate and Negotiate","serviceType":"Buyers agent evaluation and negotiation","provider":{"@id":BASE+"#organisation"},"areaServed":AREA_SERVED,"description":"Owner-occupier service: price range from comparable settled sales, flood, bushfire, zoning and planning overlay checks on every shortlisted property, then negotiation or auction bidding through to signing.","offers":{"@type":"Offer","price":"11500","priceCurrency":"AUD","description":"$11,500 inc GST, fixed fee: $8,500 on engagement, $3,000 when the contract goes unconditional. Auction attendance and bidding included."}};

/* ---------------- EVALUATE ONLY (new 2 Nov 2026 per pricing brief) ----------------
   $7,000 price-and-strategy tier for home buyers who negotiate themselves.
   Kept out of NAV like E&N; linked from the services page and both city
   pages. Piecemeal cost figures verified 2 Nov 2026 against the two guides
   named in the source block; neither is a buyers agency. */
const EO_FAQ = [
  {q:'Is this a valuation?', a:'No. CapitalVue is a licensed buyers agency, not a registered valuer. Every price range is reasoned from settled sales data with the source and date shown.'},
  {q:'Do you inspect the property?', a:'Not under Evaluate Only. The reviews are desktop, from the listing, the sales data and the planning and hazard layers. You inspect.'},
  {q:'Can investors use it?', a:'Evaluate Only is built for home buyers. Investors are better served by the <a href="services.html">Full Buyers Agent Service</a>.'},
  {q:'Is there a minimum purchase price?', a:'Adelaide purchases from $700,000. No minimum in South East Queensland.'},
  {q:'Who is it not for?', a:'Anyone who has not started looking, anyone outside South East Queensland or Adelaide, and anyone who wants us at the table with the agent. If that is you, <a href="evaluate-and-negotiate.html">Evaluate and Negotiate</a> is the service.'}
];
const EO_SCHEMA = {"@context":"https://schema.org","@type":"Service","@id":BASE+"evaluate-only.html#service","name":"Evaluate Only","serviceType":"Buyers agent property evaluation and offer strategy","provider":{"@id":BASE+"#organisation"},"areaServed":AREA_SERVED,"url":BASE+"evaluate-only.html","description":"For home buyers who negotiate themselves: up to four property reviews a week for 12 weeks, priced from settled sales with planning and hazard checks, three full offer packs with disclosure review, and a written offer strategy. Desktop reviews; the buyer inspects, offers and negotiates.","offers":{"@type":"Offer","price":"7000","priceCurrency":"AUD","description":"$7,000 inc GST, paid on engagement. Credits in full against Evaluate and Negotiate within 90 days."}};
const eoItem = (h,p) => `<div class="prob reveal"><h3>${h}</h3><p>${p}</p></div>`;
const evaluateOnlyBody = `
<section class="page-hero"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> / <a href="services.html">Services &amp; pricing</a> / Evaluate Only</div>
  <span class="eyebrow">Evaluate Only · $7,000 inc GST</span>
  <h1 class="serif">You negotiate. We make sure you know what it is worth first.</h1>
  <p>Most properties in Brisbane and Adelaide are listed without a price. You inspect, you like it, and the agent gives nothing away. Evaluate Only is for the buyer who is happy to make the offer and run the negotiation themselves, but wants the price evidence, the risk checks and an offer strategy before putting a number on the table. $7,000 inc GST, flat.</p>
  <div class="hero-actions" style="margin-top:1.6rem"><a class="btn btn-primary" href="contact.html#book">Book a free strategy call</a><a class="btn btn-outline-l" href="property-readiness.html">Take the Property Readiness Snapshot</a></div>
</div></section>
<section class="bg-paper"><div class="wrap"><div class="article">
  <span class="eyebrow">Who it is for</span>
  <h2 class="serif" style="margin-top:.6rem">Already searching, finance underway, happy to negotiate</h2>
  <p>Home buyers in South East Queensland or Adelaide who are already searching and inspecting, have finance underway with a broker or in place, and have the confidence to negotiate but not the data. If you want us to deal with the selling agent and run the negotiation, that is <a href="evaluate-and-negotiate.html">Evaluate and Negotiate</a>. Either way you are working with a licensed <a href="buyers-agent-brisbane.html">buyers agent in Brisbane</a> or a <a href="buyers-agent-adelaide.html">buyers agent in Adelaide</a>, and you can see <a href="services.html">all our fees</a> on one page.</p>
</div></div></section>
<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">What you get</span><h2 class="serif">Up to 48 reviews across your search, and three full offer packs</h2></div>
  <div class="prob-grid two">
    ${eoItem('Your brief and walk-away rules','A 45-minute session, then a written brief: budget (your figure or your broker&#39;s, labelled as such), non-negotiables, compromises, and the price you walk away at.')}
    ${eoItem('Up to four property reviews a week','Send us the listings. For each one, within one business day: a price range from settled sales (Cotality), zoning, overlays and hazards (Stash), the automated estimate with its confidence band, how it fits your brief, and a verdict: inspect, inspect with questions, or pass.')}
    ${eoItem('Three offer packs','On any property you intend to offer on: a full written review (comparable sales with source and date, position, planning, risks and what to verify, price reasoning and the negotiation zone, questions for the agent), your offer strategy (opening number, ceiling, conditions, settlement terms, what to do when the agent counters), and the disclosure review (Queensland Form 2 and prescribed certificates, or South Australian Form 1, cooling-off and planning checks). Issued before you offer.')}
    ${eoItem('Building and pest read','We read the report you commission and tell you what to price, what to walk on, and what to put to the agent.')}
    ${eoItem('Your client portal for the 12-week term','Every review, offer pack and document in one place, with identity checks completed inside it.')}
    ${eoItem('What you do','You find the listings, attend inspections, submit the offer and negotiate with the agent. We do not contact the selling agent, submit offers, or attend auctions under this service.')}
  </div>
</div></section>
<section class="bg-paper"><div class="wrap"><div class="article">
  <span class="eyebrow">The fee</span>
  <h2 class="serif" style="margin-top:.6rem">$7,000 inc GST, paid on engagement</h2>
  <p>Your 12 weeks start when the fee is paid. Need a fourth offer pack? $1,000 each. The 12 weeks extend at no charge if your brief and your funding have not changed.</p>
  <h3>If you change your mind</h3>
  <p>Move to <a href="evaluate-and-negotiate.html">Evaluate and Negotiate</a> within 90 days and the full $7,000 credits against the $11,500 fee. You pay $1,500 to upgrade and $3,000 when your contract goes unconditional.</p>
  <h3>What it costs bought piecemeal</h3>
  <p>Published guides put a single property report at $500 to $950 and a shortlist-and-inspect service with no negotiation at $5,000 to $9,000. Three single reports at those rates would run $1,500 to $2,850 and stop at a price view, with no offer strategy and no disclosure review. Forty-eight of them, one for every listing we would review across a 12-week term, would run $24,000 at the bottom of the range.</p>
  <p class="disc">Sources: What&#39;s The Damage, &ldquo;Buyers Agent Cost Brisbane&rdquo;, prices verified November 2026, due diligence or inspection only $500 to $950 per property. Your Property Guide, &ldquo;Buyers agent cost Australia&rdquo;, updated 16 October 2026, shortlist and inspect with no negotiation $5,000 to $9,000. Both are cost guides, not buyers agencies. Ranges are theirs, not ours, and will move.</p>
  <p><strong>The published fee is the whole fee.</strong> No percentage of the purchase price, no success fee, no settlement fee. We do not take commission from sellers.</p>
</div></div></section>
<section><div class="wrap">
  <div class="sec-head reveal"><span class="eyebrow">Questions</span><h2 class="serif">Before you book</h2></div>
  ${faqHtml(EO_FAQ)}
</div></section>
<section class="bg-paper"><div class="wrap" style="max-width:820px">
  <div class="calc-disc" style="margin-top:0">
    <p>Licensed buyers agency. QLD 4769773, SA 335016. General information only, not financial product advice, credit assistance or legal advice. Finance is a matter for your broker, contracts for your conveyancer or solicitor. Any price range we give you is our opinion formed from the sales evidence available at the time; it is not a valuation and CapitalVue is not a registered valuer.</p>
  </div>
</div></section>
${ctaBand}`;

const pages = {
  'index.html':   page('Property Buyers Agency for Investors | CapitalVue','Licensed buyers agency for Brisbane and Adelaide. We find, negotiate and secure the right investment property or home. Rated 5.0 from 28 Google reviews.', indexBody,'index.html','index.html',[{"@context":"https://schema.org","@type":"WebSite","name":"CapitalVue","url":BASE},faqSchema(HOME_FAQ)]),
  'about.html':   page('About CapitalVue | Licensed Buyers Agency (QLD, SA)','CapitalVue pairs a licensed buyers agency with real-time portfolio technology to make buying an investment property or a home simple, transparent and provable.', aboutBody,'about.html','about.html'),
  'services.html':page('Buyers Agent Fees, Published | CapitalVue','Buyers agent fees, published. $19,500 full service, $11,500 if you search yourself. Adelaide and SEQ. No seller commission, same agent to settlement.', servicesBody,'services.html','services.html',[SVC_SCHEMA, faqSchema(SVC_FAQ)]),
  'why-no-price.html':page('Why There&#39;s No Price on the Listing | CapitalVue','No price, offers over, contact agent. Four reasons a listing hides its price in Queensland and South Australia, and what each one means for a buyer.', whyNoPriceBody,'services.html','why-no-price.html',faqSchema(WNP_FAQ)),
  'tracker.html': page('CapitalVue Portfolio | Client Property Tracking','CapitalVue Portfolio puts loans, expenses, insurance, equity and EOFY reporting for every property in one login, set up for clients at settlement.', trackerBody,'tracker.html','tracker.html'),
  'team.html':    page('Our Team | CapitalVue Buyers Agents','Meet the CapitalVue team: buyers agents for investors and home buyers, backed by decades of real estate, finance and construction experience.', teamBody,'team.html','team.html',Object.values(PEOPLE)),
  'blog.html':    page('The Vue | Property Investment Blog | CapitalVue','The Vue: market updates, strategy and buying frameworks for Australian property investors and home buyers, from CapitalVue.', blogBody,'blog.html','blog.html'),
  'contact.html': page('Book a Strategy Call | Contact CapitalVue','Book a free, no-obligation property strategy call with CapitalVue, buyers agents for investors and home buyers in Brisbane and Adelaide.', contactBody,'contact.html','contact.html'),
  'buyers-agent-brisbane.html': page('Buyers Agent Brisbane for Investors | CapitalVue','Licensed Brisbane buyers agent for property investors. Fixed fees from $1,650, a Camp Hill office, current market data and client purchase results.', brisbaneBody,'','buyers-agent-brisbane.html',[svcAreaSchema('Brisbane','QLD',['Brisbane','Morningside','Camp Hill','Carina Heights','Chapel Hill','Keperra','Taigum','Kangaroo Point','Woolloongabba','Chermside']), faqSchema(BNE_FAQ)],{ogTitle:'Buyers Agent Brisbane | CapitalVue',ogDesc:'Licensed Brisbane buyers agency for investors, with current market data on where Brisbane actually sits.'}),
  'buyers-agent-adelaide.html': page('Buyers Agent Adelaide for Investors | CapitalVue','Licensed South Australian buyers agent (SA 335016) for property investors. Fixed fees, client purchase results and current Adelaide market data.', adelaideBody,'','buyers-agent-adelaide.html',[svcAreaSchema('Adelaide','SA',['Adelaide','St Morris','Norwood','Payneham','Salisbury','Mawson Lakes','Woodville','Findon','Marion','Hallett Cove']), faqSchema(ADL_FAQ)],{ogTitle:'Buyers Agent Adelaide | CapitalVue',ogDesc:'Licensed SA buyers agency for investors buying from $700,000, with current data on a market that has just come off the boil.'}),
  'evaluate-only.html': page('Evaluate Only Buyers Agent, $7,000 Flat | CapitalVue','You negotiate. We price every property from the sales data, check it, and set your offer strategy. $7,000 flat, 4 reviews a week, Brisbane and Adelaide.', evaluateOnlyBody,'services.html','evaluate-only.html',[EO_SCHEMA, faqSchema(EO_FAQ)],{ogImage:'assets/og-evaluate-only.jpg',ogTitle:'You negotiate. We make sure you know what it is worth first.',ogDesc:'Price evidence, risk checks and an offer strategy before you put a number on the table. $7,000 inc GST, flat. Brisbane and Adelaide.'}),
  'evaluate-and-negotiate.html': page('Evaluate &amp; Negotiate | $11,500 Fixed Fee | CapitalVue','No asking price on the listing? We price it from settled sales, check the overlays and negotiate. Fixed $11,500 inc GST. Licensed QLD and SA.', evalNegBody,'services.html','evaluate-and-negotiate.html', EVALNEG_SCHEMA, {ogTitle:'No asking price? Here is how we work out what to pay.',ogDesc:'You find the home. We price it from the settled sales, check the flood and planning overlays, and negotiate. $11,500 inc GST, published.'}),
  'buying-power.html': page('Borrowing Power Calculator | CapitalVue','Free borrowing power calculator for Australian buyers and investors. Estimate what you can borrow, your purchase budget and repayments in 60 seconds.', calcBody,'buying-power.html','buying-power.html', CALC_SCHEMA, {ogTitle:'What can you buy, and what could it be worth?', ogDesc:'A free 60-second estimate of your property borrowing power, buying budget and illustrative growth. From CapitalVue, licensed Australian buyers agents.', ogImage:'assets/og-calculator.jpg'}),
};
for (const a of ARTICLES) {
  const clean = a.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'");
  const desc = a.desc || (clean + '. Property insight from CapitalVue for Australian investors and home buyers.');
  pages['post-'+a.slug+'.html'] = page((a.seo||clean)+' | CapitalVue', desc, articleBody(a), 'blog.html', 'post-'+a.slug+'.html', a.faq?[articleSchema(a),faqSchema(a.faq)]:articleSchema(a), a.og?{ogImage:a.og}:null);
}
pages['terms-and-conditions.html'] = page('Terms &amp; Conditions | CapitalVue','Terms and conditions of use for the CapitalVue website. CapitalVue is a licensed buyers agency in Queensland and South Australia.', legalBody('Terms &amp; Conditions','terms.html'),'','terms-and-conditions.html',null,{bare:true});
pages['privacy-policy.html'] = page('Privacy Policy | CapitalVue Buyers Agency','How CapitalVue collects, holds and manages your personal information under the Australian Privacy Principles.', legalBody('Privacy Policy','privacy.html'),'','privacy-policy.html',null,{bare:true});
pages['aml-ctf-statement.html'] = page('AML/CTF Compliance Statement | CapitalVue','How CapitalVue meets its obligations under the AML/CTF Act 2006, what identification we ask for and how we handle it.', legalBody('AML/CTF Compliance Statement','aml-ctf.html'),'','aml-ctf-statement.html',null,{bare:true});

/* ---------------- "Noted" pages: Second Snapshot nurture, Email 1 ---------------- */
// Landing pages for three of the four tap answers in Email 1. Reached only from the
// email (utm_campaign=second-snapshot, utm_content=e1-*; HubSpot segments key on those
// values, so do not rename the files). noindex, nofollow, left out of the sitemap
// (HIDDEN_PAGES), and never linked from the nav, footer or any other page.
// No form, no call button, no CTA band, no related posts: these visitors have just said
// they are not buying. Nothing on them fires Lead or generate_lead.
const NOTED_DISC = 'General information only. It is not financial, credit, legal or tax advice. Speak to your own broker, conveyancer or accountant about your circumstances.';
const notedTip = (t, i) => `<div class="noted-tip"><div class="num">${i+1}</div><div><h2>${t.h}</h2><p>${t.p}</p>${t.link?`<a href="${t.link[0]}">${t.link[1]}</a>`:''}</div></div>`;
// Page-local CSS on purpose. The site CSS is inlined into every page, so adding these
// rules to CSS would change every page's hash, move every sitemap lastmod and make the
// IndexNow function resubmit the whole site.
const NOTED_CSS = `<style>
/* "Noted" acknowledgement pages (Second Snapshot nurture). One 640px column, no promo blocks. */
.noted-col{max-width:684px}
.noted{display:flex;flex-direction:column;gap:44px}
.noted-tip{display:flex;gap:24px;align-items:flex-start}
.noted-tip .num{flex:0 0 40px;font-family:'Fraunces','Fraunces Fallback',serif;font-weight:600;font-size:2.75rem;color:var(--emerald);line-height:1}
.noted-tip h2{font-size:1.25rem;line-height:1.3;letter-spacing:-.01em;color:var(--navy);margin-bottom:.5rem}
.noted-tip p,.noted-sign p{color:#33465f;font-size:1.02rem;line-height:1.75}
.noted-tip a{display:inline-block;margin-top:.5rem;padding:.25rem 0;color:var(--emerald);font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px}
.noted-sign .nm{color:var(--ink);font-weight:600;margin-top:.35rem}
.noted-disc{font-size:.8rem;color:var(--muted);border-top:1px solid var(--line);padding-top:1.1rem;font-style:italic}
@media(max-width:640px){
  .noted{gap:40px}
  .noted-tip{flex-direction:column;gap:8px}
  .noted-tip .num{flex:none;font-size:2.2rem}
  .noted-tip h2{font-size:1.15rem}
}
</style>`;
// `more` is an optional paragraph (may carry one inline link) shown above the sign-off.
const notedBody = (h1, intro, tips, sign, more) => `
${NOTED_CSS}
<section class="page-hero"><div class="wrap noted-col">
  <h1 class="serif">${h1}</h1>
  <p>${intro}</p>
</div></section>
<section><div class="wrap noted-col noted">
${tips.map(notedTip).join('\n')}
<div class="noted-sign">${more?`<p style="margin-bottom:1rem">${more}</p>`:''}<p>${sign}</p><p class="nm">Brad</p></div>
<p class="noted-disc">${NOTED_DISC}</p>
</div></section>`;
const NOTED_OPTS = {noindex:true, nofollow:true, noCta:true};
const HIDDEN_PAGES = new Set(['noted-bought.html','noted-on-hold.html','noted-plans-changed.html','noted-still-looking.html','noted-still-figuring.html','when-the-headlines-turn.html']);

pages['noted-bought.html'] = page('You bought. Two things worth doing now | CapitalVue','Two things worth doing now that you have bought.', notedBody(
  'Good on you.',
  "Thanks for telling me. I've taken you off the buying emails. Two things worth doing now that you've bought.",
  [
    {h:'Go back through the building and pest report.', p:'Anything it flagged as deteriorated gets a trade booked now, seals in showers and wet areas especially. A reseal is a small job. The water damage behind a failed seal is not.'},
    {h:'Put a rate review in your calendar, six months from settlement.', p:"Ask your broker or bank whether the rate you're on is still the best they can do for you. Not every broker or lender checks unprompted. They're the ones to ask; we're not brokers."},
  ],
  'If a question comes up, reply to any email from me.'),'','noted-bought.html',null,NOTED_OPTS);

pages['noted-on-hold.html'] = page('On hold. Three things that keep you ready | CapitalVue','Three things that keep you ready while your plans are on hold.', notedBody(
  'No worries.',
  "Thanks for telling me. You'll get a short market note from me once a month and nothing else. Three things that keep you ready without much effort.",
  [
    {h:'Know the date your pre-approval runs out.', p:'If you have one, the date on the letter is the one that counts. A change in income, debts or rates can reset it sooner. Ask your broker what a refresh would need.', link:['post-home-loan-pre-approval-explained.html','Pre-approval, explained']},
    {h:"Write down why the ones you saw didn't work.", p:'Do it while you still remember. The criteria you set at your desk hold up better than the ones you make standing in an open home.', link:['post-why-you-lost-the-last-one.html','Why you lost the last one']},
    {h:"Watch what sells, not what's listed.", p:"Pick one suburb and look at the sold prices once a month. Ten minutes keeps your number current, so you're not starting from scratch when you come back.", link:['why-no-price.html','Why there is no price on the listing']},
  ],
  "When things change, reply to any email from me and we'll pick it up from there."),'','noted-on-hold.html',null,NOTED_OPTS);

pages['noted-plans-changed.html'] = page('Plans changed. What still applies | CapitalVue','Whichever way your plans went, one of these probably still applies.', notedBody(
  'Fair enough.',
  'Thanks for telling me. Plans change. Whichever way yours went, one of these probably still applies.',
  [
    {h:'Buying somewhere else, or something different?', p:'The checks are the same wherever you buy: flood and overlays, the title, the contract, then the building. Run them in that order.', link:['post-property-due-diligence-checklist.html','The due diligence checklist']},
    {h:'Selling instead of buying?', p:'Work out the order before you list. Whether you sell first or buy first changes what you can offer and what it costs you to wait.', link:['post-sell-first-or-buy-first.html','Sell first or buy first']},
    {h:'Staying where you are?', p:'Put a rate review in your calendar every six months. Ask your broker or bank whether your rate is still the best they can do. Not every broker or lender checks unprompted.'},
  ],
  'If it changes back, reply to any email from me.'),'','noted-plans-changed.html',null,NOTED_OPTS);

pages['noted-still-looking.html'] = page('Still looking. Three things worth doing now | CapitalVue','Three things worth doing while you are still looking.', notedBody(
  'Good to know. Thanks for telling me.',
  "I'll keep the emails short and useful. Three things worth doing while you're still looking.",
  [
    {h:'Have your borrowing capacity re-run before your next offer.', p:"Rates have risen several times in 2026. Pre-approvals usually last three to six months, and many lender certificates run 90 days. If yours is older than that, it has probably expired, and a new one will be assessed at today's rates. Better to hear the number from your broker this week than after an offer has been accepted. They're the ones to ask; we're not brokers.", link:['post-home-loan-pre-approval-explained.html','How pre-approval works']},
    {h:'Price it off what has settled in the last three months.', p:'The asking price is what the seller hopes for. Sales from a year ago can be from a different market. Settled sales nearby from the last three months are the closest thing to evidence you will get.', link:['why-no-price.html','Why there is no price on the listing']},
    {h:'Keep your conditions.', p:'When fewer buyers are competing, there is less reason to drop finance or building and pest to win. Ask for them. A seller can say no, and then it is your decision. Your conveyancer or solicitor can tell you what each condition does for you.'},
  ],
  'If a question comes up, reply to any email from me.',
  'If you have already missed out on one, this is usually where it went wrong: <a href="post-why-you-lost-the-last-one.html">Why you lost the last one</a>.'),'','noted-still-looking.html',null,NOTED_OPTS);

pages['noted-still-figuring.html'] = page('Still figuring it out. Where to start | CapitalVue','Where to start when you are still working out where to buy.', notedBody(
  "Fair enough. There's a lot to work out.",
  'Finance, deposit, which suburb, and a news cycle telling you something different every week. Most people try to do all of it at once. It goes easier in this order.',
  [
    {h:'Your number first.', p:'What a lender will give you and what your deposit covers. Everything else depends on it.', link:['buying-power.html','Work out your buying power']},
    {h:'Then the suburbs.', p:'Your number cuts the map down for you. Pick two or three areas you can afford and learn what has sold there in the last three months.', link:['why-no-price.html','Why there is no price on the listing']},
    {h:'Then the noise, in proportion.', p:"A rate change moves your repayment, so it matters to you. A headline about national prices is an average of markets you aren't buying in. Check your own number when rates move; the rest can wait."},
  ],
  'If a question comes up, reply to any email from me.'),'','noted-still-figuring.html',null,NOTED_OPTS);

/* ---------------- "Headlines" page: Second Snapshot nurture, Email 3 ---------------- */
// Reached only from Email 3 (utm_campaign=second-snapshot, utm_content=e3-headlines; do
// not rename the file). Same rules as the noted pages: noindex, nofollow, out of the
// sitemap (HIDDEN_PAGES), not in llms.txt, not linked from the nav, footer, blog index or
// any other page. No form, no call button in the header, no CTA band, no related posts.
// Page view only: nothing here fires Lead or generate_lead. The one booking link is a
// plain relative link and sends one GA4 event, headlines_book_click, through the same
// gtag() that page() defines for the page view (absent off the production host, so the
// click handler is a no-op there).
// Figures in the first paragraph and the disclaimer are dated: RBA decision 8 December
// 2026, Cotality HVI released 1 December 2026. The RP Data estimates are dated 23
// November 2026 by decision and are not refreshed.
// Page-local CSS on purpose, for the reason given at NOTED_CSS.
const HEADLINES_CSS = `<style>
/* Headlines page (Second Snapshot nurture, Email 3). One 640px column of article text. */
.noted-col{max-width:684px}
.hl p,.hl li{color:#33465f;font-size:1.02rem;line-height:1.75}
.hl p{margin:0 0 1.15rem}
.hl h2{font-family:'Fraunces','Fraunces Fallback',Georgia,serif;font-weight:600;font-size:1.5rem;line-height:1.25;color:var(--ink);margin:2.2rem 0 .8rem;letter-spacing:-.01em}
.hl ul{margin:0 0 1.2rem 1.15rem;padding:0}
.hl li{margin:.4rem 0}
.hl .hl-sign{margin-top:2.2rem}
.hl .hl-sign p{margin:0}
.hl .hl-sign .nm{color:var(--ink);font-weight:600}
.hl .hl-disc{font-size:.8rem;line-height:1.6;color:var(--muted);border-top:1px solid var(--line);margin:2.2rem 0 0;padding-top:1.1rem;font-style:italic}
</style>`;
const headlinesBody = `
${HEADLINES_CSS}
<section class="page-hero"><div class="wrap noted-col">
  <h1 class="serif">The news has you second-guessing. Here is what I did the last two times.</h1>
  <p>You told me the news is making you think twice. It should. Here is what is in it.</p>
</div></section>
<section><div class="wrap noted-col hl">
<p>The Reserve Bank held the cash rate at 4.85 per cent on 8 December, after five rises in 2026 took it to the highest level since 2008 (RBA, 8 December 2026). National home values fell 1.7 per cent in November and sit 8.5 per cent below their April 2026 peak (Cotality Home Value Index, released 1 December 2026). Brisbane fell 3.0 per cent in November and 7.5 per cent over the quarter (Cotality Home Value Index, released 1 December 2026). Adelaide fell 1.6 per cent in November and 4.6 per cent over the quarter (Cotality Home Value Index, released 1 December 2026).</p>
<p>I am not going to tell you what happens next. I do not know, and nobody writing the headlines does either. What I can give you is what I did the last two times it felt like this, including the part I got wrong.</p>

<h2>2008</h2>
<p>I held investment property through the global financial crisis on interest-only loans, at a time when the standard variable home loan rate reached 9.6 per cent (ABS, Key Interest Rates, July 2008). I kept the property.</p>
<p>I also had money in managed funds. I held those through the worst of it and then sold in 2011, because I had decided the market was not going to recover. Within a few years, by my own reckoning, I would have been ahead if I had done nothing.</p>
<p>That sale is the most expensive decision I have made as an investor, and I made it after the worst was over.</p>

<h2>2020</h2>
<p>In July 2020 I signed a contract on an investment property in Queensland, about eleven weeks after the Commonwealth Bank published a worst-case scenario in which house prices fell 32 per cent, against a base case of an 11 per cent fall (CBA, reported by ABC News, 13 May 2020). The commentary then was not encouraging either.</p>
<p>Take away everything that property gained in the past year and an automated estimate still has it at about 1.8 times what I paid. It touched roughly twice the price in September and has come back about 5 per cent since (RP Data automated estimates to 23 November 2026; estimates, not valuations). That is not skill. Most of Queensland rose over those years. It is one property, and what one property did in the past says nothing reliable about what any property will do next.</p>

<h2>What I took from it</h2>
<p>Markets change, and so do the things that changed them. A global crisis, a government policy, a tax rule. Each of those drove a fall at some point, and a change in any of them can drive it the other way. In 2011 I assumed the conditions in front of me were permanent. They were not. The cash rate was 4.75 per cent when I sold. By August 2016 it was 1.50 per cent (RBA, cash rate target).</p>
<p>That is my opinion, from my own experience. It is not advice, and it will not suit everyone.</p>

<h2>Where this time is different</h2>
<p>Both of my examples ended with interest rates being cut. The Reserve Bank lowered the cash rate by 3 percentage points in the second half of 2008 (RBA, Statement on Monetary Policy, February 2009). In 2020 it cut the cash rate to 0.25 per cent in March and to 0.10 per cent in November, the month after I settled (RBA, cash rate target).</p>
<p>Right now rates are not being cut. The Reserve Bank raised five times in 2026 and held in December. I cannot tell you this one ends the same way, and you should be wary of anyone who says they can.</p>

<h2>Who should wait</h2>
<ul>
<li>If one more rate rise would make the repayments a strain, wait. Your broker can tell you where that line is for you.</li>
<li>If you might need the money back within a few years, wait.</li>
<li>If a fall in value on paper would push you to sell, wait. That is the lesson I paid for in 2011.</li>
</ul>
<p>If none of those is you, the headlines on their own are not a reason. The property, the price and your own position are.</p>
<p>We only buy in Adelaide and South East Queensland. If you would rather talk this through with someone who has held through one, <a id="hl-book" href="contact.html#book">book some time</a> and I will talk to you about it wherever you are buying.</p>

<div class="hl-sign"><p class="nm">Brad Reece</p><p>CapitalVue. Licensed buyers agency, QLD 4769773, SA 335016.</p></div>
<p class="hl-disc">General information and personal opinion only, not financial product advice, credit assistance, or a recommendation to buy any particular property. Figures are current as at December 2026. Sources: Reserve Bank of Australia, Statement by the Monetary Policy Board: Monetary Policy Decision, 8 December 2026 (cash rate target held at 4.85 per cent), and the cash rate target series as published at 8 December 2026; Cotality (formerly CoreLogic) Home Value Index, released 1 December 2026, index results as at 30 November 2026; Reserve Bank of Australia, Statement on Monetary Policy, February 2009; Australian Bureau of Statistics, Key Interest Rates, July 2008; Commonwealth Bank of Australia scenarios as reported by ABC News, 13 May 2020; RP Data automated property estimates to 23 November 2026, which are estimates and not valuations. Past performance is not a reliable indicator of future performance. Property values can fall. Consider your own circumstances and obtain independent financial, credit, legal and tax advice before making a property decision.</p>
</div></section>
<script>(function(){var a=document.getElementById('hl-book');if(a)a.addEventListener('click',function(){if(typeof window.gtag==='function')window.gtag('event','headlines_book_click',{transport_type:'beacon'});});})();</script>`;
pages['when-the-headlines-turn.html'] = page('When the headlines turn: what I did last time | CapitalVue','What I did in 2008 and in 2020 when the property headlines turned, including the part I got wrong.', headlinesBody,'','when-the-headlines-turn.html',null,NOTED_OPTS);

pages['404.html'] = page('Page not found | CapitalVue','That page has moved or no longer exists. Find CapitalVue services, the buying power calculator, CapitalVue Portfolio and contact details here.', notFoundBody,'','404.html',null,{noindex:true,baseHref:true});

// ---- Property Readiness Snapshot landing page ----
// Self-contained quiz funnel with its own CSS/JS, so it deliberately does NOT go
// through page(): the site stylesheet would collide on .wrap/.btn/.card/.cta/.nav.
// We inject only the head essentials (meta, canonical, OG, schema, tag loader).
{
  const FUNNEL_PATH = 'property-readiness.html';
  const FUNNEL_TITLE = 'Property Readiness Snapshot | CapitalVue';
  const FUNNEL_DESC = 'Answer a few quick questions and get a free, personalised property readiness snapshot in about two minutes, from licensed buyers agency CapitalVue.';
  const url = BASE + FUNNEL_PATH;
  const ld = [ORG_SCHEMA, {"@context":"https://schema.org","@type":"WebPage","name":"Property Readiness Snapshot","description":FUNNEL_DESC,"url":url,"isPartOf":{"@id":BASE+"#organisation"},"publisher":{"@id":BASE+"#organisation"}}, bcList([{name:'Home',url:BASE},{name:'Property Readiness Snapshot',url}])];
  const head = `<meta name="description" content="${esc(FUNNEL_DESC)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CapitalVue">
<meta property="og:title" content="Where are you really at with property?">
<meta property="og:description" content="A free 90-second property readiness snapshot from CapitalVue, licensed Australian buyers agents.">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Where are you really at with property?">
<meta name="twitter:description" content="A free 90-second property readiness snapshot from CapitalVue.">
<meta name="twitter:image" content="${BASE}assets/og.jpg">
<link rel="icon" type="image/png" href="${FAVICON}">
<meta name="theme-color" content="#092a4b">
<meta name="color-scheme" content="only light"><!-- Opts out of browser auto-dark. Without it some phone browsers invert the palette: white header to black, navy hero to pale blue. -->
<meta name="facebook-domain-verification" content="17ylvcghlmyioj9ehbiswnt20svyf2">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>window.cvLate=(function(){var q=[],done=0,ev=['pointerdown','keydown','touchstart','scroll','mousemove'],i;function go(){if(done)return;done=1;for(var k=0;k<ev.length;k++)removeEventListener(ev[k],go,true);for(var j=0;j<q.length;j++){try{q[j]()}catch(e){}}}for(i=0;i<ev.length;i++)addEventListener(ev[i],go,{capture:true,passive:true});addEventListener('load',function(){setTimeout(go,5000)});return function(f){done?f():q.push(f)}})();(function(){var d=document;window.dataLayer=window.dataLayer||[];if(!/(^|\\.)capitalvue\\.com\\.au$/i.test(location.hostname))return;(function(w,s,l,i){w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,'script','dataLayer','GTM-WFV2RRJZ');function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','G-MB36F9MP7P');!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,d,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','440670218340973');fbq('track','PageView');(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};cvLate(function(){t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);});})(window,d,"clarity","script","zb95vo2j4f");})();</script>
</head>`;
  let f = readContent('readiness-funnel.src.html');
  f = f.replace(/<title>[^<]*<\/title>/, `<title>${FUNNEL_TITLE}</title>`);
  f = f.replace('</head>', head);
  pages[FUNNEL_PATH] = f;
}

// ---- snapshot email add-on (served at /snapshot-email.js) ----
fs.writeFileSync(path.join(DIR,'snapshot-email.js'), fs.readFileSync(path.join(DIR,'snapshot-email.src.js'),'utf8'));

// ---- external stylesheet (cached across pages) ----
fs.writeFileSync(path.join(DIR,'style.css'), CSS.trim());

// ---- sitemap.xml ----
// lastmod for non-post pages comes from a content-hash manifest, so it only moves
// when the page's HTML actually changes. Stamping the build date on every page on
// every deploy teaches Bing and Google to ignore lastmod, and the IndexNow ping in
// netlify/functions/deploy-succeeded.mjs submits exactly the URLs whose lastmod
// moved. The manifest lives in content/ (already 404'd and robots-disallowed) and
// is committed: run node build.js locally before every commit, as always. A page
// changed in GitHub's web editor without a local build gets today's date on each
// Netlify build until the next local build commits the manifest; that is the safe
// direction. Posts keep their own iso / updated dates.
const LASTMOD_FILE = path.join(DIR, 'content', 'lastmod.json');
let LASTMOD = {};
try { LASTMOD = JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')); } catch (e) { LASTMOD = {}; }
const NEW_LASTMOD = {};
const pageLastmod = f => {
  // Script blocks are excluded, so a tag change (analytics, pixels) does not count
  // as a content change and does not trigger an IndexNow resubmission.
  const h = require('crypto').createHash('sha256').update(pages[f].replace(/<script[\s\S]*?<\/script>/gi, '')).digest('hex').slice(0, 16);
  const prev = LASTMOD[f];
  const lm = (prev && prev.hash === h) ? prev.lastmod : TODAY_BNE;
  NEW_LASTMOD[f] = { hash: h, lastmod: lm };
  return lm;
};
const sm = Object.keys(pages).filter(f=>f!=='404.html' && !HIDDEN_PAGES.has(f)).map(f=>{
  const loc = BASE + (f==='index.html'?'':f);
  const pr = f==='index.html'?'1.0':(f.indexOf('post-')===0?'0.70':(/terms|privacy|aml-ctf/.test(f)?'0.30':'0.80'));
  const art = f.indexOf('post-')===0 ? ARTICLES.find(a=>'post-'+a.slug+'.html'===f) : null;
  const lm = art ? (art.updated||art.iso) : pageLastmod(f);
  return `  <url><loc>${loc}</loc><lastmod>${lm}</lastmod><changefreq>weekly</changefreq><priority>${pr}</priority></url>`;
}).join('\n');
fs.writeFileSync(path.join(DIR,'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sm}\n</urlset>\n`);
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.keys(NEW_LASTMOD).sort().map(k => [k, NEW_LASTMOD[k]])), null, 1) + '\n');

// ---- IndexNow key file ----
// Public by design: IndexNow verifies ownership by fetching /<key>.txt from the
// site. Not a secret, so it is NOT in the publish-root exclusion list. The same
// key is hardcoded in netlify/functions/deploy-succeeded.mjs. Change both together.
const INDEXNOW_KEY = '5aaf1e370a6b217927b613a9a8aad79c';
fs.writeFileSync(path.join(DIR, INDEXNOW_KEY + '.txt'), INDEXNOW_KEY);

// ---- robots.txt ----
// /content/ holds unstyled article fragments that build.js injects into the
// real post pages. They are duplicate content with no canonical tag. The
// forced 404 rules in _redirects are the real defence; this is belt and braces
// for crawlers that read robots.txt before requesting.
fs.writeFileSync(path.join(DIR,'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /content/\n\nSitemap: ${BASE}sitemap.xml\n`);

// ---- ai.txt (AI crawler guidance) ----
fs.writeFileSync(path.join(DIR,'ai.txt'), `# ai.txt — AI crawler guidance for capitalvue.com.au\nUser-agent: *\nAllow: /\n\n# CapitalVue permits AI assistants and answer engines to read and cite public pages with attribution and a link back.\nContact: info@capitalvue.com.au\nSitemap: ${BASE}sitemap.xml\nLLM-Content: ${BASE}llms.txt\n`);

// ---- llms.txt (structured summary for LLMs) ----
{
const postLines = ARTICLES.map(x=>`- [${x.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'")}](${BASE}post-${x.slug}.html): ${x.cat}, ${x.date}${x.author?`, by ${x.author}`:''}.`).join('\n');
fs.writeFileSync(path.join(DIR,'llms.txt'), `# CapitalVue

> Licensed Australian buyers agency (QLD licence 4769773, SA licence 335016) buying residential property for investors and owner-occupiers in Adelaide and South East Queensland. Fixed published fees, no commission from sellers.

## Key facts
- Service area: Adelaide (SA) and South East Queensland (QLD) only. CapitalVue is licensed in Queensland and South Australia and does not buy outside these two markets.
- Fees, inc GST, fixed (not a percentage of the price): full buyers agent service $19,500 ($11,500 on engagement, $8,000 when the contract goes unconditional); Owner-Occupier Evaluate and Negotiate $11,500 ($8,500 on engagement, $3,000 when unconditional); Evaluate Only $7,000 (on engagement, you negotiate); auction bidding only $1,650 per auction.
- The full service includes choosing the market and suburbs, on and off-market search, inspections, valuation against comparable sales, due diligence, negotiation or auction bidding, and contract and settlement management.
- The $11,500 service is for buyers who find the listings themselves: CapitalVue assesses every listing sent, values it against comparable sales, runs due diligence and negotiates or bids.
- Each agent takes on three clients at a time, and the same agent runs the engagement from first call to settlement.
- Track record: $21.31M secured across 23 settled client purchases, as at July 2026.
- Google rating: 5.0 from 28 reviews, as at November 2026.

## Key pages
- [Services & Pricing](${BASE}services.html): published fees, what each service includes, and when a buyer does not need one.
- [Buyers agent Brisbane](${BASE}buyers-agent-brisbane.html): South East Queensland submarkets, client purchases and current market data.
- [Buyers agent Adelaide](${BASE}buyers-agent-adelaide.html): Adelaide market, client purchases and the $700,000 minimum.
- [Evaluate & Negotiate](${BASE}evaluate-and-negotiate.html): the $11,500 owner-occupier service in detail.
- [Evaluate Only](${BASE}evaluate-only.html): the $7,000 price-and-strategy service for buyers who negotiate themselves.
- [Why there is no price on the listing](${BASE}why-no-price.html): why listings hide their price in QLD and SA, the QLD auction rule and what an SA price range means.
- [Buying power calculator](${BASE}buying-power.html): free indicative borrowing and budget estimate.
- [Property readiness snapshot](${BASE}property-readiness.html): free 90-second readiness check.
- [CapitalVue Portfolio](${BASE}tracker.html): client-only portfolio platform (loans and rate alerts, equity, expenses, insurance, documents, EOFY reporting) set up at settlement, powered by PortfolioLogic.
- [Team](${BASE}team.html): Brad Reece (founder, investment purchases), Dr Rebecca Cox (owner-occupier purchases), Tony Eaton (buyers agent, relocations to Brisbane).
- [About](${BASE}about.html): story, mission and values.
- [Contact](${BASE}contact.html): book a free strategy call.

## Articles
${postLines}

## Contact
- Phone: 0499 484 727
- Email: info@capitalvue.com.au
- Office: 28 Bovelles St, Camp Hill QLD 4152
- Licensed: QLD 4769773 | SA 335016

General information only. Nothing on capitalvue.com.au is financial, credit, legal or tax advice.
`);
}

// ---- _redirects (301s from old WordPress URLs, applied at domain cutover) ----
// Old URLs sourced from the live Yoast sitemaps (page / post / category).
const REDIRECTS = [
  // Pages
  ['/our-team/', '/team.html'],
  ['/your-investment-team/', '/team.html'],
  ['/capitalvue-property-investment-experts/', '/about.html'],
  ['/capitalvue-investment-property-buyers-agent/', '/services.html'],
  ['/services-pricing/', '/services.html'],
  ['/property-portfolio-performance-tracker/', '/tracker.html'],
  ['/property-portfolio-tracker/', '/tracker.html'],
  // Old team member profile pages -> matching bio anchor on /team.html
  ['/team/brad/', '/team.html#brad'],
  ['/team/brad-reece/', '/team.html#brad'],
  ['/team/andrew/', '/team.html#andrew'],
  ['/team/tony/', '/team.html#tony'],
  ['/team/bec/', '/team.html#dr-rebecca-cox'],
  ['/team/rebecca/', '/team.html#dr-rebecca-cox'],
  ['/team/dr-rebecca-cox/', '/team.html#dr-rebecca-cox'],
  ['/team/chris/', '/team.html#chris'],
  ['/team/nolan/', '/team.html#nolan'],
  ['/property-investment-blog-australia/', '/blog.html'],
  ['/contact/', '/contact.html'],
  ['/legal/', '/terms-and-conditions.html'],
  ['/terms-and-conditions/', '/terms-and-conditions.html'],
  ['/privacy-policy/', '/privacy-policy.html'],
  // Posts with a direct equivalent on the new site
  ['/property-due-diligence-checklist-adelaide-seq-investors/', '/post-property-due-diligence-checklist.html'],
  ['/wait-or-buy-a-decision-framework-for-brisbane-investors-in-june-2026/', '/post-wait-or-buy-brisbane-2026.html'],
  ['/australian-property-investment-structures/', '/post-australian-property-investment-structures.html'],
  ['/navigating-australias-rental-crisis-cgt-change/', '/post-rental-crisis-cgt-investors.html'],
  ['/australias-capital-gains-tax-cgt-discount-is-under-formal-government-review/', '/post-cgt-discount-review.html'],
  ['/capital-gains-tax/', '/post-cgt-discount-review.html'],
  ['/the-benefits-of-rentvesting-explained/', '/post-benefits-of-rentvesting.html'],
  // Posts with no exact equivalent -> nearest topical article (NOT the blog index:
  // article -> index redirects get treated as soft 404s and drop the equity)
  ['/median-house-price-month-on-month-price-change/', '/post-wait-or-buy-brisbane-2026.html'],
  ['/cpi-data-analysis/', '/post-wait-or-buy-brisbane-2026.html'],
  ['/australian-housing/', '/post-rental-crisis-cgt-investors.html'],
  ['/real-estate-investment/', '/post-australian-property-investment-structures.html'],
  // Categories -> blog index
  ['/category/uncategorized/', '/blog.html'],
  ['/category/market-update/', '/blog.html'],
  ['/category/videos-and-podcasts/', '/blog.html'],
  ['/category/investment-strategies/', '/blog.html'],
  ['/category/capital-gains-tax-cgt/', '/blog.html'],
  // Old Yoast sitemaps + RSS feed that Google/Search Console still point at
  ['/sitemap_index.xml', '/sitemap.xml'],
  ['/page-sitemap.xml', '/sitemap.xml'],
  ['/post-sitemap.xml', '/sitemap.xml'],
  ['/category-sitemap.xml', '/sitemap.xml'],
  ['/local-sitemap.xml', '/sitemap.xml'],
  ['/feed/', '/blog.html'],
  ['/comments/feed/', '/blog.html'],
];
const redirectLines = [];
for (const [from,to] of REDIRECTS) {
  redirectLines.push(`${from.padEnd(74)} ${to.padEnd(46)} 301`);
  const noSlash = from.replace(/\/$/, '');
  if (noSlash && noSlash !== from) redirectLines.push(`${noSlash.padEnd(74)} ${to.padEnd(46)} 301`);
}
// Catch-all for any other old blog category / author / feed noise
redirectLines.push(`${'/category/*'.padEnd(74)} ${'/blog.html'.padEnd(46)} 301`);
redirectLines.push(`${'/author/*'.padEnd(74)} ${'/blog.html'.padEnd(46)} 301`);
// Any other old team profile slug we haven't mapped by name
redirectLines.push(`${'/team/*'.padEnd(74)} ${'/team.html'.padEnd(46)} 301`);
redirectLines.push(`${'/our-team/*'.padEnd(74)} ${'/team.html'.padEnd(46)} 301`);
// NOTE: deliberately NO catch-all for the injected spam URLs (/shower/*, /rather/*,
// /transit/*, /explore/*, /?ja/product/*). Those must keep returning 404 so Google
// drops them. Redirecting them would pass their spam signals into the real site.
// Everything else unmatched falls through to the branded 404.html.
// Trailing-slash canonicalisation, PREPENDED so it wins first-match. Netlify serves
// /blog/ from blog.html with a 200, but the page's links are relative, so the browser
// resolves them against /blog/ and every one 404s. Force a 301 to the .html file.
// Forced (301!) because a matching static file otherwise shadows an ordinary rule.
{
  const slashRules = [];
  for (const f of Object.keys(pages)) {
    if (f === 'index.html' || f === '404.html') continue;
    const slug = '/' + f.replace(/\.html$/, '') + '/';
    slashRules.push(`${slug.padEnd(74)} ${('/' + f).padEnd(46)} 301!`);
  }
  redirectLines.unshift(...slashRules, '# --- legacy WordPress URLs below ---');
}

/* Publish-root exclusions.
   netlify.toml sets publish = "." so every tracked file is served. These are
   repo files that must never be reachable over HTTP. The trailing ! forces the
   rule to win over the static file that actually exists at that path.
   This is the same failure that made _private/ readable for five weeks; do not
   add a doc, a config or a source fragment to the root without adding it here. */
{
  const blocked = [
    '/HANDOVER.md',
    '/DEPLOY.md',
    '/README.md',
    '/route53-cutover.json',
    '/package.json',
    '/package-lock.json',
    '/build.js',
    '/snapshot-email.src.js',
    '/content/*',
    '/netlify/functions/*',
    '/services.png',
    '/team.png',
    '/tracker.png',
    '/portal-demo.patch',
  ];
  redirectLines.unshift(
    '# --- publish-root exclusions: repo files that must not be served ---',
    ...blocked.map(p => `${p.padEnd(74)} ${'/404.html'.padEnd(46)} 404!`),
    ''
  );
}

fs.writeFileSync(path.join(DIR,'_redirects'),
  `# CapitalVue 301 redirects — old WordPress URLs to new site\n# Generated by build.js. Active the moment the domain points at Netlify.\n\n${redirectLines.join('\n')}\n`);

// ---- _headers (security + long cache for immutable assets) ----
fs.writeFileSync(path.join(DIR,'_headers'),
`/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.clarity.ms https://*.clarity.ms https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://googleads.g.doubleclick.net https://www.google.com https://www.google.com.au https://connect.facebook.net https://js.hsforms.net https://js-ap1.hsforms.net https://js.hs-scripts.com https://js-ap1.hs-scripts.com https://static.hsappstatic.net https://static-ap1.hsappstatic.net https://js.hs-analytics.net https://js-ap1.hs-analytics.net https://js.hsadspixel.net https://js-ap1.hsadspixel.net https://js.usemessages.com https://js-ap1.usemessages.com; style-src 'self' 'unsafe-inline' https://static.hsappstatic.net https://static-ap1.hsappstatic.net https://js.hsforms.net https://js-ap1.hsforms.net; font-src 'self' data: https://fonts.gstatic.com https://static.hsappstatic.net; img-src 'self' data: https://*.clarity.ms https://c.bing.com https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://www.google.com.au https://googleads.g.doubleclick.net https://*.doubleclick.net https://www.facebook.com https://connect.facebook.net https://*.hubspot.com https://*.hsforms.com https://track.hubspot.com https://forms.hsforms.com https://*.hs-analytics.net; connect-src 'self' https://*.clarity.ms https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.google.com https://www.google.com.au https://connect.facebook.net https://www.facebook.com https://*.hubspot.com https://*.hubapi.com https://*.hsforms.com https://*.hscollectedforms.net https://*.hs-analytics.net https://*.hsadspixel.net; frame-src 'self' https://*.hubspot.com https://*.hsforms.com https://*.hsforms.net https://td.doubleclick.net https://www.googletagmanager.com https://www.facebook.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://*.hsforms.com; object-src 'none'

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/assets/*.woff2
  Cache-Control: public, max-age=31536000, immutable

/assets/*.jpg
  Cache-Control: public, max-age=2592000

/assets/*.png
  Cache-Control: public, max-age=2592000
`);

for (const [f,html] of Object.entries(pages)) fs.writeFileSync(path.join(DIR,f),html);

// ---- Licensure guard ----------------------------------------------------
// CapitalVue holds QLD 4769773 and SA 335016 only. There is no WA licence and
// no WA purchase history, so WA is out of remit. Representing a licence you do
// not hold is a different order of problem from an out-of-date market list, so
// this fails the build rather than warning. If a WA licence is ever obtained,
// add the number and remove this block deliberately.
{
  const BANNED = [
    /Western Australia/i,
    /\bWA\s*[·|,]\s*QLD/i,
    /QLD[^.]{0,24}SA[,\s]+(and\s+)?WA\b/i,
    /,\s*WA\)/,
    /WA·/,
  ];
  const hits = [];
  const scan = (name, text) => BANNED.forEach(re => {
    const m = text.match(re);
    if (m) hits.push(`${name}: "${text.slice(Math.max(0, m.index - 45), m.index + m[0].length + 35).replace(/\s+/g, ' ')}"`);
  });
  for (const [f, html] of Object.entries(pages)) scan(f, html);
  ['llms.txt','ai.txt','robots.txt'].forEach(f => {
    const fp = path.join(DIR, f);
    if (fs.existsSync(fp)) scan(f, fs.readFileSync(fp, 'utf8'));
  });
  if (hits.length) {
    console.error('\nBUILD FAILED — WA licence/market claim found in output:');
    hits.forEach(h => console.error('  ' + h));
    console.error('\nCapitalVue is licensed in QLD and SA only. Remove the claim, then rebuild.\n');
    process.exit(1);
  }
  console.log('Licensure guard: clean (QLD + SA only across ' + Object.keys(pages).length + ' pages)');
}

console.log('Wrote:', Object.keys(pages).length, 'pages + style.css, sitemap.xml, robots.txt, ai.txt, llms.txt, _redirects');
