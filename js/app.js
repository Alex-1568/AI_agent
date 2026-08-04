(function () {
"use strict";


/* =========================================================
   UTILITIES
========================================================= */
const Util = {
  fmtPrice(n){ return "$" + n.toFixed(2); },
  fmtNum(n){
    if(n>=1000000) return (n/1000000).toFixed(1)+"M";
    if(n>=1000) return (n/1000).toFixed(1)+"k";
    return String(n);
  },
  initials(name){ return name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase(); },
  hueFromString(str){ let h=0; for(let i=0;i<str.length;i++){ h = str.charCodeAt(i) + ((h<<5)-h); } return Math.abs(h)%360; },
  el(tag, attrs={}, children=[]){
    const node = document.createElement(tag);
    for(const k in attrs){
      if(k==="class") node.className = attrs[k];
      else if(k.startsWith("on") && typeof attrs[k]==="function") node.addEventListener(k.slice(2), attrs[k]);
      else if(k==="html") node.innerHTML = attrs[k];
      else node.setAttribute(k, attrs[k]);
    }
    (Array.isArray(children)?children:[children]).forEach(c=>{
      if(c==null) return;
      node.appendChild(typeof c==="string"?document.createTextNode(c):c);
    });
    return node;
  },
  qs(sel, root=document){ return root.querySelector(sel); },
  qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); },
  debounce(fn, ms){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms); }; },
  escapeHtml(str){ return String(str).replace(/[&<>"']/g, s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s])); },
  timeAgo(daysAgo){ if(daysAgo<1) return "today"; if(daysAgo<30) return daysAgo+"d ago"; if(daysAgo<365) return Math.round(daysAgo/30)+"mo ago"; return Math.round(daysAgo/365)+"y ago"; },
  seedRand(seed){ let s = seed; return ()=>{ s = (s*9301+49297)%233280; return s/233280; }; }
};

/* Small inline icon set (SVG strings), reused everywhere */
const Icon = {
  search:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`,
  heart:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6z"/></svg>`,
  cart:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>`,
  bell:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
  sun:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  moon:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>`,
  chevDown:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
  chevRight:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
  star:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 18.3 5.6 21.7 7 14.5l-5.3-5 7.2-.9z"/></svg>`,
  check:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  x:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  alert:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01"/><circle cx="12" cy="12" r="10"/></svg>`,
  info:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`,
  menu:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  box:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8l9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`,
  layers:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
  bot:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 8V4M8 4h8"/><circle cx="8.5" cy="14" r="1.2"/><circle cx="15.5" cy="14" r="1.2"/></svg>`,
  puzzle:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.4 14.7A2 2 0 0 0 17 13h-1v-2a2 2 0 1 0-4 0v2H9a2 2 0 0 0-2 2v1H5a2 2 0 1 0 0 4h2v1a2 2 0 0 0 2 2h1v-1a2 2 0 1 1 4 0v1h1a2 2 0 0 0 2-2v-1h1a2 2 0 1 0 0-4h-1v-1z"/></svg>`,
  workflow:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M9 10v4a2 2 0 0 0 2 2h3"/></svg>`,
  book:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  chart:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/></svg>`,
  users:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  msg:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  settings:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09c0 .69.4 1.3 1 1.51.63.24 1.36.12 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06c-.45.46-.57 1.19-.33 1.82.21.6.82 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.69 0-1.3.4-1.51 1z"/></svg>`,
  help:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.82 1c0 2-3 2-3 4"/><path d="M12 17h.01"/></svg>`,
  download:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></svg>`,
  eye:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>`,
  arrowRight:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  filter:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 3H2l8 9.5V19l4 2v-8.5z"/></svg>`,
  grid:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  list:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  mail:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>`,
  twitter:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 5.9c-.7.3-1.5.6-2.3.7.8-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7A11.6 11.6 0 0 1 3.4 4.6a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1c0 2 1.4 3.6 3.3 4a4.2 4.2 0 0 1-1.8.1 4.1 4.1 0 0 0 3.8 2.9A8.3 8.3 0 0 1 2 18.4a11.6 11.6 0 0 0 6.3 1.8c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1z"/></svg>`,
  github:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1-1.5-1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.2-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.9-.3 2.9 1a10 10 0 0 1 5.2 0c2-1.3 2.9-1 2.9-1 .6 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.8-4.6 5 .3.3.6.9.6 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>`,
  linkedin:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.9 8.4H3.6V20h3.3zM5.2 3.4a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9zM20.4 20v-6.4c0-3.4-1.8-5-4.3-5-2 0-2.8 1.1-3.3 1.9V8.4H9.5c0 .9 0 11.6 0 11.6h3.3v-6.5c0-.3 0-.7.1-.9.3-.7.9-1.5 2-1.5 1.4 0 2 1.1 2 2.7V20z"/></svg>`,
  shield:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5z"/></svg>`,
  flag:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4a1 1 0 0 1 1-1h13l-2 5 2 5H6a1 1 0 0 0-1 1v8"/></svg>`,
  wallet:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h3v-4z"/></svg>`,
  logout:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>`
};
function svgIcon(name, cls=""){ const d=Icon[name]||""; return d.replace("<svg ", `<svg class="${cls}" `); }

/* =========================================================
   DUMMY DATA GENERATION
========================================================= */
const Data = (function(){
  const categories = [
    {id:"prompt-eng", name:"Prompt Engineering", icon:"box", desc:"High-signal prompts tuned for specific outcomes"},
    {id:"prompt-bundle", name:"Prompt Bundles", icon:"layers", desc:"Curated collections for entire workflows"},
    {id:"agents", name:"AI Agents", icon:"bot", desc:"Autonomous agents with defined tools and goals"},
    {id:"templates", name:"Templates", icon:"grid", desc:"Ready-made structures for docs and pages"},
    {id:"notion", name:"Notion Templates", icon:"book", desc:"Systems for notes, planning and databases"},
    {id:"workflow", name:"Workflow Kits", icon:"workflow", desc:"Multi-step operational playbooks"},
    {id:"plugins", name:"Plugins", icon:"puzzle", desc:"Drop-in extensions for popular tools"},
    {id:"extensions", name:"Extensions", icon:"puzzle", desc:"Browser and editor extensions"},
    {id:"knowledge", name:"Knowledge Packs", icon:"book", desc:"Structured reference material for agents"},
    {id:"automation", name:"Automation Blueprints", icon:"workflow", desc:"Step-by-step automations for no-code tools"},
    {id:"datasets", name:"Datasets", icon:"chart", desc:"Cleaned, labeled data for training and eval"},
    {id:"dev-resources", name:"Developer Resources", icon:"box", desc:"Boilerplates, SD28s helpers and snippets"}
  ];

  const firstNames = ["Maya","Elin","Kofi","Renata","Diego","Priya","Soren","Yuki","Amara","Lucas","Nadia","Theo","Ines","Kwame","Freya","Omar","Sasha","Noor","Jonas","Leila","Mateo","Anya","Rafael","Cleo","Idris"];
  const lastNames = ["Voss","Okafor","Lindqvist","Bianchi","Moreau","Kapoor","Hale","Tanaka","Reyes","Whitfield","Petrov","Adeyemi","Solberg","Marchetti","Duval","Nakamura","Ferreira","Costa","Berg","Iqbal"];
  const creatorRoles = ["Prompt Engineer","AI Systems Designer","Automation Consultant","Workflow Architect","Applied ML Engineer","Productivity Systems Builder","No-Code Specialist","AI Agent Developer","Research Engineer","Solo Founder / Builder"];
  const creators = [];
  const rnd0 = Util.seedRand(42);
  for(let i=0;i<15;i++){
    const name = firstNames[i % firstNames.length] + " " + lastNames[(i*3+1) % lastNames.length];
    creators.push({
      id:"c"+(i+1),
      name,
      handle:"@"+name.split(" ")[0].toLowerCase()+(i+10),
      role: creatorRoles[i % creatorRoles.length],
      bio: `${name.split(" ")[0]} builds ${["reliable","practical","battle-tested","precision-tuned","production-grade"][i%5]} AI tooling for teams who ship. Focused on ${["prompt reliability","agent orchestration","operational workflows","developer tooling","data-driven systems"][i%5]}.`,
      followers: Math.round(400 + rnd0()*18000),
      following: Math.round(20 + rnd0()*300),
      sales: Math.round(200 + rnd0()*9000),
      rating: (4.3 + rnd0()*0.7).toFixed(1),
      hue: Util.hueFromString(name),
      badges: i%3===0 ? ["Top Rated","Verified"] : (i%3===1 ? ["Rising Talent"] : ["Verified"]),
      joined: Math.round(60 + rnd0()*900)
    });
  }

  const adjectives = ["Precision","Rapid","Modular","Adaptive","Structured","Signal","Deep","Clarity","Momentum","Northstar","Compass","Forge","Lucid","Vantage","Keystone","Origin","Atlas","Beacon","Anchor","Prime"];
  const nouns = {
    "prompt-eng":["Copywriting Prompt Pack","Code Review Prompt","SEO Brief Generator","Interview Question Set","Debugging Assistant Prompt","Cold Email Prompt Kit","Research Summarizer Prompt","Persona Prompt Framework"],
    "prompt-bundle":["Content Ops Bundle","Founder Toolkit Bundle","Support Macro Bundle","Growth Marketing Bundle","Legal Drafting Bundle","Sales Outreach Bundle"],
    "agents":["Research Agent","Customer Support Agent","Inbox Triage Agent","Data Entry Agent","QA Testing Agent","Meeting Notes Agent","Competitor Watch Agent","Recruiting Screener Agent"],
    "templates":["Landing Page Template","Pitch Deck Template","Resume Template","Dashboard UI Kit","Report Template","Onboarding Flow Template"],
    "notion":["Life OS Template","Startup Wiki Template","Content Calendar Template","CRM Notion System","Habit Tracker Template","Project Hub Template"],
    "workflow":["Client Onboarding Kit","Product Launch Playbook","Hiring Pipeline Kit","Content Publishing Workflow","Bug Triage Workflow"],
    "plugins":["Figma Prompt Plugin","VS Code Snippet Plugin","Notion AI Plugin","Slack Digest Plugin","Chrome Summarizer Plugin"],
    "extensions":["Tab Manager Extension","Writing Assistant Extension","Price Tracker Extension","Focus Mode Extension"],
    "knowledge":["Legal Terms Knowledge Pack","Medical Glossary Pack","Finance Fundamentals Pack","API Reference Pack","Compliance Knowledge Pack"],
    "automation":["Zapier Invoice Blueprint","Make.com CRM Blueprint","Airtable Sync Blueprint","n8n Support Blueprint"],
    "datasets":["Customer Sentiment Dataset","Product Review Dataset","Support Ticket Dataset","Code Snippet Dataset"],
    "dev-resources":["REST API Boilerplate","Auth Starter Kit","CLI Tool Starter","Webhook Handler Snippet"]
  };
  const licenses = ["Personal Use","Commercial Use","Extended Commercial","Team License","Enterprise License"];
  const compat = ["ChatGPT","Claude","Gemini","Notion AI","Zapier","Make.com","VS Code","Figma","Slack","Airtable"];

  const products = [];
  const rnd = Util.seedRand(1337);
  let pid = 1;
  categories.forEach(cat=>{
    const list = nouns[cat.id];
    list.forEach((base,idx)=>{
      const adj = adjectives[Math.floor(rnd()*adjectives.length)];
      const title = `${adj} ${base}`;
      const price = Math.round((rnd()*68+7)*100)/100;
      const hasDiscount = rnd()>0.6;
      const original = hasDiscount ? Math.round(price*(1.25+rnd()*0.5)*100)/100 : null;
      const creator = creators[Math.floor(rnd()*creators.length)];
      const rating = Math.round((3.9+rnd()*1.1)*10)/10;
      const reviews = Math.round(3+rnd()*180);
      const sales = Math.round(reviews*(1.4+rnd()*3));
      const tagPool = ["automation","beginner-friendly","advanced","team","solo","fast-setup","customizable","battle-tested","new","editor's pick"];
      const tags = [cat.id, ...Array.from({length:2+Math.floor(rnd()*2)},()=>tagPool[Math.floor(rnd()*tagPool.length)])];
      products.push({
        id:"p"+(pid++),
        title, category:cat.id, categoryName:cat.name,
        description:`A ${adj.toLowerCase()} ${base.toLowerCase()} built for teams who need consistent, production-ready output without reinventing the setup every time.`,
        price, originalPrice:original,
        rating, reviewCount:reviews, sales,
        creatorId:creator.id,
        license: licenses[Math.floor(rnd()*licenses.length)],
        compatibility: Array.from({length:2+Math.floor(rnd()*3)}, ()=>compat[Math.floor(rnd()*compat.length)]).filter((v,i,a)=>a.indexOf(v)===i),
        tags: [...new Set(tags)],
        hue: Util.hueFromString(title),
        createdDaysAgo: Math.round(rnd()*400),
        version: `${1+Math.floor(rnd()*3)}.${Math.floor(rnd()*9)}`,
        files: [`${base.replace(/\s+/g,"_")}_Main.pdf`, `${base.replace(/\s+/g,"_")}_Assets.zip`, "Setup_Guide.md"],
        features: [
          "Step-by-step setup instructions included",
          "Editable source files, no lock-in",
          "Regular updates based on model changes",
          "Works across the listed compatible tools",
          "Lifetime access to future minor versions"
        ].slice(0, 3+Math.floor(rnd()*3))
      });
    });
  });
  // pad up to 60 products by remixing to guarantee "minimum 50 products"
  while(products.length < 60){
    const base = products[Math.floor(rnd()*products.length)];
    const cat = categories.find(c=>c.id===base.category);
    const adj = adjectives[Math.floor(rnd()*adjectives.length)];
    const price = Math.round((rnd()*68+7)*100)/100;
    const creator = creators[Math.floor(rnd()*creators.length)];
    products.push({
      ...base,
      id:"p"+(pid++),
      title:`${adj} ${base.title.split(" ").slice(1).join(" ")}`,
      price, originalPrice: rnd()>0.6 ? Math.round(price*1.3*100)/100 : null,
      rating: Math.round((3.9+rnd()*1.1)*10)/10,
      reviewCount: Math.round(3+rnd()*160),
      sales: Math.round(20+rnd()*500),
      creatorId: creator.id,
      hue: Util.hueFromString(adj+base.title),
      createdDaysAgo: Math.round(rnd()*400)
    });
  }

  const reviewers = ["J. Marsh","A. Cole","T. Ibrahim","R. Novak","S. Chen","P. Guerra","L. Fontaine","D. Osei","M. Lindgren","K. Abara","V. Rossi","H. Sato"];
  const reviewLines = [
    "Saved me a full afternoon of trial and error. Worked on the first try.",
    "Solid structure, needed a couple tweaks for our use case but overall great value.",
    "Exactly what was described. Setup guide was clear and easy to follow.",
    "Good starting point, though I upgraded a few sections to fit my niche.",
    "Support from the creator was fast when I had a compatibility question.",
    "Clean, well-organized files. No fluff, just the working system.",
    "Better than a couple paid courses I've taken on the same topic.",
    "Simple to adapt. Already recommended it to two teammates.",
    "Took about fifteen minutes to get running end to end.",
    "Does exactly what it says, nothing more to add."
  ];
  const reviews = [];
  let rid=1;
  const rnd2 = Util.seedRand(77);
  products.forEach(p=>{
    const count = Math.min(6, 2+Math.floor(rnd2()*4));
    for(let i=0;i<count;i++){
      reviews.push({
        id:"r"+(rid++),
        productId:p.id,
        author: reviewers[Math.floor(rnd2()*reviewers.length)],
        rating: Math.max(2, Math.min(5, Math.round(p.rating + (rnd2()-0.5)*2))),
        text: reviewLines[Math.floor(rnd2()*reviewLines.length)],
        daysAgo: Math.round(rnd2()*200)
      });
    }
  });

  const testimonials = [
    {name:"Renata Bianchi", role:"Head of Ops, Fieldstack", text:"We replaced three internal docs with one workflow kit from Blend. Onboarding new hires takes half the time now."},
    {name:"Jonas Berg", role:"Indie Developer", text:"The agent templates here are the first ones I've bought that actually worked without hours of prompt surgery."},
    {name:"Amara Adeyemi", role:"Marketing Lead, Loop", text:"Blend is now the first place I check before building a workflow from scratch. The quality bar is consistently high."},
    {name:"Theo Solberg", role:"Freelance Consultant", text:"I've resold three of these kits to clients with light customization. Paid for my subscription in the first week."}
  ];

  const faqs = [
    {q:"What happens after I purchase a product?", a:"You get instant access to the download page with all included files, plus lifetime access to minor version updates for that product."},
    {q:"Can I use these commercially?", a:"It depends on the license attached to each product. Personal, Commercial, Extended Commercial, Team and Enterprise licenses are all clearly listed on every product page."},
    {q:"Do creators offer support?", a:"Most creators respond to buyer questions through Messages. Response times and satisfaction are reflected in each creator's rating."},
    {q:"Is there a refund policy?", a:"Digital products are generally final sale once downloaded, though creators may offer goodwill exceptions — reach out through Messages first."},
    {q:"How do I become a seller?", a:"Open the Seller Dashboard and complete your creator profile. Once approved, you can list products directly from that dashboard."},
    {q:"Are updates included?", a:"Yes. Minor version updates are included for the lifetime of your purchase; major relaunches may be priced separately."}
  ];

  return {categories, creators, products, reviews, testimonials, faqs};
})();

function getCreator(id){ return Data.creators.find(c=>c.id===id); }
function getProduct(id){ return Data.products.find(p=>p.id===id); }
function getCategory(id){ return Data.categories.find(c=>c.id===id); }
function productReviews(id){ return Data.reviews.filter(r=>r.productId===id); }

function thumbGradient(hue){
  return `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue+40)%360} 75% 38%))`;
}

/* =========================================================
   STORE — global state + persistence
========================================================= */
const Store = (function(){
  const KEY_THEME = "forge_theme";
  const KEY_CART = "forge_cart";
  const KEY_WISH = "forge_wishlist";
  const KEY_NOTIFS = "forge_notifs_read";

  let cart = JSON.parse(localStorage.getItem(KEY_CART) || "[]");
  let wishlist = JSON.parse(localStorage.getItem(KEY_WISH) || "[]");
  let notifReadIds = JSON.parse(localStorage.getItem(KEY_NOTIFS) || "[]");

  const notifications = [
    {id:"n1", title:"Your download is ready", body:"Precision Research Agent files are ready to download.", daysAgo:0, type:"success"},
    {id:"n2", title:"New review on your listing", body:"J. Marsh left a 5-star review on Modular Prompt Bundle.", daysAgo:1, type:"info"},
    {id:"n3", title:"Payout sent", body:"Your payout of $412.30 has been sent to your linked account.", daysAgo:2, type:"success"},
    {id:"n4", title:"Price drop on your wishlist", body:"An item on your wishlist is now 20% off.", daysAgo:3, type:"warning"},
    {id:"n5", title:"New message", body:"You have a new message from Priya Kapoor about licensing.", daysAgo:4, type:"info"},
    {id:"n6", title:"Weekly summary", body:"Your storefront had 214 views and 12 sales this week.", daysAgo:6, type:"info"}
  ];

  function persist(){
    localStorage.setItem(KEY_CART, JSON.stringify(cart));
    localStorage.setItem(KEY_WISH, JSON.stringify(wishlist));
    localStorage.setItem(KEY_NOTIFS, JSON.stringify(notifReadIds));
  }

  return {
    getCart(){ return cart; },
    addToCart(productId){
      if(cart.includes(productId)){ return false; }
      cart.push(productId); persist(); return true;
    },
    removeFromCart(productId){ cart = cart.filter(id=>id!==productId); persist(); },
    clearCart(){ cart = []; persist(); },
    inCart(id){ return cart.includes(id); },

    getWishlist(){ return wishlist; },
    toggleWishlist(id){
      if(wishlist.includes(id)){ wishlist = wishlist.filter(x=>x!==id); persist(); return false; }
      wishlist.push(id); persist(); return true;
    },
    inWishlist(id){ return wishlist.includes(id); },

    getNotifications(){ return notifications.map(n=>({...n, read: notifReadIds.includes(n.id)})); },
    markRead(id){ if(!notifReadIds.includes(id)) notifReadIds.push(id); persist(); },
    markAllRead(){ notifReadIds = notifications.map(n=>n.id); persist(); },
    deleteNotif(id){ /* simulated */ persist(); },
    unreadCount(){ return notifications.filter(n=>!notifReadIds.includes(n.id)).length; }
  };
})();

/* =========================================================
   THEME MANAGER
========================================================= */
const ThemeManager = (function(){
  const KEY = "forge_theme";
  function apply(theme){
    document.documentElement.classList.toggle("dark", theme==="dark");
    document.documentElement.classList.add("theme-anim");
  }
  function init(){
    const saved = localStorage.getItem(KEY);
    const theme = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark":"light");
    apply(theme);
  }
  function toggle(){
    const isDark = document.documentElement.classList.contains("dark");
    const next = isDark ? "light":"dark";
    apply(next);
    localStorage.setItem(KEY, next);
    Router.rerenderChrome();
  }
  function current(){ return document.documentElement.classList.contains("dark") ? "dark":"light"; }
  return {init, toggle, current};
})();

/* =========================================================
   TOAST
========================================================= */
const Toast = (function(){
  const region = document.getElementById("toast-region");
  function show(msg, type="info"){
    const iconName = type==="success" ? "check" : type==="error" ? "x" : "info";
    const t = Util.el("div", {class:`toast ${type}`, role:"status"}, [
      Util.el("span", {html: svgIcon(iconName)}),
      Util.el("span", {}, msg)
    ]);
    region.appendChild(t);
    setTimeout(()=>{
      t.classList.add("leaving");
      setTimeout(()=>t.remove(), 260);
    }, 2600);
  }
  return {show};
})();

/* =========================================================
   RIPPLE microinteraction
========================================================= */
document.addEventListener("click", (e)=>{
  const btn = e.target.closest(".btn");
  if(!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size+"px";
  ripple.style.left = (e.clientX-rect.left-size/2)+"px";
  ripple.style.top = (e.clientY-rect.top-size/2)+"px";
  btn.appendChild(ripple);
  setTimeout(()=>ripple.remove(), 520);
});

/* =========================================================
   SHARED UI BUILDERS
========================================================= */
function starRow(rating){
  return `<span class="stars">${svgIcon("star")} ${rating}</span>`;
}

function productCardHTML(p){
  const creator = getCreator(p.creatorId);
  return `
  <article class="card product-card" data-pid="${p.id}">
    <a href="#/product/${p.id}" class="product-thumb" style="background:${thumbGradient(p.hue)}" aria-label="View ${Util.escapeHtml(p.title)}">
      <span class="tag-pill">${Util.escapeHtml(p.categoryName)}</span>
      <span aria-hidden="true">${Util.escapeHtml(p.title.split(" ").map(w=>w[0]).slice(0,2).join(""))}</span>
    </a>
    <button class="wishlist-btn ${Store.inWishlist(p.id)?'active':''}" data-wish="${p.id}" aria-pressed="${Store.inWishlist(p.id)}" aria-label="Toggle wishlist for ${Util.escapeHtml(p.title)}">${svgIcon("heart")}</button>
    <div class="product-body">
      <span class="product-cat">${Util.escapeHtml(p.categoryName)}</span>
      <h3 class="product-title"><a href="#/product/${p.id}">${Util.escapeHtml(p.title)}</a></h3>
      <p class="product-desc">${Util.escapeHtml(p.description)}</p>
      <div class="product-meta">
        ${starRow(p.rating)}
        <span>${p.reviewCount} reviews</span>
        <span>&middot;</span>
        <span>${p.sales} sales</span>
      </div>
      <div class="by-creator">
        <span class="avatar" style="width:18px;height:18px;font-size:.6rem;background:hsl(${creator.hue} 60% 45%)">${Util.initials(creator.name)}</span>
        <a href="#/creator/${creator.id}">${Util.escapeHtml(creator.name)}</a>
      </div>
      <div class="product-foot">
        <span>
          ${p.originalPrice ? `<span class="price-old">${Util.fmtPrice(p.originalPrice)}</span>`:""}
          <span class="price">${Util.fmtPrice(p.price)}</span>
        </span>
        <button class="btn btn-primary btn-sm" data-addcart="${p.id}">${svgIcon("cart")} ${Store.inCart(p.id)?'Added':'Add'}</button>
      </div>
    </div>
  </article>`;
}

function bindProductCardEvents(root){
  Util.qsa("[data-wish]", root).forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      e.preventDefault();
      const id = btn.getAttribute("data-wish");
      const now = Store.toggleWishlist(id);
      btn.classList.toggle("active", now);
      btn.setAttribute("aria-pressed", now);
      Toast.show(now ? "Added to wishlist" : "Removed from wishlist", now?"success":"info");
      Chrome.updateBadges();
    });
  });
  Util.qsa("[data-addcart]", root).forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      e.preventDefault();
      const id = btn.getAttribute("data-addcart");
      if(Store.inCart(id)){ Toast.show("Already in your cart", "info"); return; }
      Store.addToCart(id);
      btn.textContent = "";
      btn.innerHTML = `${svgIcon("check")} Added`;
      Toast.show("Added to cart", "success");
      Chrome.updateBadges();
    });
  });
}

function emptyState(title, body, iconName="box"){
  return `<div class="empty-state">${svgIcon(iconName)}<h3>${Util.escapeHtml(title)}</h3><p>${Util.escapeHtml(body)}</p></div>`;
}

function skeletonGrid(n=8){
  return `<div class="grid grid-products">${Array.from({length:n}).map(()=>`
    <div class="card" style="overflow:hidden;">
      <div class="skel" style="aspect-ratio:16/10;border-radius:0;"></div>
      <div style="padding:16px;display:flex;flex-direction:column;gap:8px;">
        <div class="skel" style="height:12px;width:60%;"></div>
        <div class="skel" style="height:16px;width:85%;"></div>
        <div class="skel" style="height:12px;width:95%;"></div>
        <div class="skel" style="height:12px;width:40%;"></div>
      </div>
    </div>`).join("")}</div>`;
}

/* =========================================================
   CHROME — navbar + footer (persistent shell)
========================================================= */
const Chrome = (function(){
  const navMount = document.getElementById("navbar-mount");
  const footMount = document.getElementById("footer-mount");
  const overlayMount = document.getElementById("overlay-mount");
  let mobileOpen = false;

  function navHTML(activePath){
    const links = [
      ["#/marketplace","Marketplace"],
      ["#/categories","Categories"],
      ["#/wishlist","Wishlist"],
      ["#/dashboard","Dashboard"],
      ["#/help","Help"]
    ];
    return `
    <div class="navbar theme-anim">
      <div class="navbar-inner">
        <a href="#/" class="brand"><span class="mark">B</span> Blend</a>
        <button class="icon-btn mobile-toggle" id="mobile-menu-btn" aria-label="Open menu" aria-expanded="${mobileOpen}">${svgIcon("menu")}</button>
        <nav class="nav-links" aria-label="Primary">
          ${links.map(([href,label])=>`<a href="${href}" class="${activePath===href?'active':''}">${label}</a>`).join("")}
        </nav>
        <div class="nav-search" role="search">
          ${svgIcon("search")}
          <input type="search" id="global-search-input" placeholder="Search prompts, agents, templates…" aria-label="Search marketplace">
        </div>
        <div class="nav-actions">
          <button class="icon-btn" id="theme-toggle-btn" aria-label="Toggle dark mode">${svgIcon(ThemeManager.current()==="dark"?"sun":"moon")}</button>
          <a class="icon-btn" href="#/wishlist" aria-label="Wishlist">${svgIcon("heart")}${Store.getWishlist().length?`<span class="badge-count">${Store.getWishlist().length}</span>`:""}</a>
          <a class="icon-btn" href="#/cart" aria-label="Cart">${svgIcon("cart")}${Store.getCart().length?`<span class="badge-count">${Store.getCart().length}</span>`:""}</a>
          <a class="icon-btn" href="#/notifications" aria-label="Notifications">${svgIcon("bell")}${Store.unreadCount()?`<span class="badge-count">${Store.unreadCount()}</span>`:""}</a>
          <a class="icon-btn" href="#/settings" aria-label="Account settings" style="margin-left:2px;">
            <span class="avatar" style="width:28px;height:28px;font-size:.7rem;background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;">YOU</span>
          </a>
        </div>
      </div>
      <div id="mobile-panel" style="display:${mobileOpen?'block':'none'};border-top:1px solid var(--border);padding:10px 16px 16px;">
        <div class="nav-search" style="max-width:none;margin-bottom:10px;display:flex;">${svgIcon("search")}<input type="search" id="mobile-search-input" placeholder="Search…" aria-label="Search marketplace"></div>
        ${links.map(([href,label])=>`<a href="${href}" style="display:block;padding:11px 6px;font-weight:600;border-bottom:1px solid var(--border);">${label}</a>`).join("")}
      </div>
    </div>`;
  }

  function footerHTML(){
    const cols = [
      {h:"Marketplace",links:[["#/marketplace","Browse all"],["#/categories","Categories"],["#/marketplace","Trending"],["#/marketplace","New arrivals"]]},
      {h:"Sellers",links:[["#/seller","Seller dashboard"],["#/seller","Start selling"],["#/help","Seller guidelines"],["#/faq","Payout FAQ"]]},
      {h:"Company",links:[["#/about","About Blend"],["#/contact","Contact"],["#/faq","FAQ"],["#/help","Help center"]]},
      {h:"Legal",links:[["#/terms","Terms of service"],["#/privacy","Privacy policy"],["#/terms","Licensing"],["#/privacy","Cookie policy"]]}
    ];
    return `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="#/" class="brand"><span class="mark">B</span> Blend</a>
          <p style="margin-top:14px;max-width:32ch;font-size:.87rem;">A marketplace for prompts, agents and workflow kits built by practitioners, for practitioners.</p>
          <div class="social-row" style="margin-top:18px;">
            <a href="#/about" aria-label="Twitter">${svgIcon("twitter")}</a>
            <a href="#/about" aria-label="GitHub">${svgIcon("github")}</a>
            <a href="#/about" aria-label="LinkedIn">${svgIcon("linkedin")}</a>
          </div>
        </div>
        ${cols.map(c=>`<div><h4>${c.h}</h4><ul>${c.links.map(([href,label])=>`<li><a href="${href}">${label}</a></li>`).join("")}</ul></div>`).join("")}
      </div>
      <div class="footer-bottom">
        <span>© 2026 Blend Marketplace. All products simulated for demonstration.</span>
        <span class="mono">Prototype build — no real transactions occur</span>
      </div>
    </div>`;
  }

  function bind(){
    Util.qs("#theme-toggle-btn").addEventListener("click", ThemeManager.toggle);
    Util.qs("#mobile-menu-btn").addEventListener("click", ()=>{ mobileOpen = !mobileOpen; render(location.hash||"#/"); });
    const searchHandler = Util.debounce((val)=>{
      if(val.trim().length){ location.hash = "#/search?q="+encodeURIComponent(val.trim()); }
    }, 500);
    ["global-search-input","mobile-search-input"].forEach(id=>{
      const input = document.getElementById(id);
      if(!input) return;
      input.addEventListener("keydown", (e)=>{
        if(e.key==="Enter" && input.value.trim()){ location.hash = "#/search?q="+encodeURIComponent(input.value.trim()); }
      });
    });
  }

  function render(hashPath){
    const base = "#/" + (hashPath.replace(/^#\//,"").split("/")[0].split("?")[0]);
    navMount.innerHTML = navHTML(base==="#/"?"#/":base);
    footMount.innerHTML = footerHTML();
    bind();
  }

  function updateBadges(){ render(location.hash||"#/"); }

  return {render, updateBadges, rerenderChrome:()=>render(location.hash||"#/")};
})();

/* =========================================================
   PAGE RENDERERS
========================================================= */
const main = document.getElementById("main-content");

function setPage(html){
  main.innerHTML = `<div class="page">${html}</div>`;
  main.focus({preventScroll:true});
  window.scrollTo({top:0, behavior:"instant" in window ? "instant":"auto"});
}

function breadcrumb(items){
  return `<nav class="breadcrumb" aria-label="Breadcrumb">${items.map((it,i)=>{
    const isLast = i===items.length-1;
    return (i>0?`${svgIcon("chevRight")}`:"") + (isLast ? `<span aria-current="page">${it.label}</span>` : `<a href="${it.href}">${it.label}</a>`);
  }).join("")}</nav>`;
}

/* ---------- Landing ---------- */
function pageLanding(){
  const featured = Data.products.slice().sort((a,b)=>b.sales-a.sales).slice(0,8);
  const trending = Data.products.slice().sort((a,b)=>b.reviewCount-a.reviewCount).slice(8,16);
  const topCreators = Data.creators.slice().sort((a,b)=>b.sales-a.sales).slice(0,6);
  const totalSales = Data.products.reduce((s,p)=>s+p.sales,0);

  setPage(`
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">AI Digital Marketplace</span>
          <h1>Buy and sell working AI systems, not just ideas.</h1>
          <p class="lead">Blend is where prompt engineers, agent builders and workflow designers list tools that already work — so you skip the trial-and-error and start from something proven.</p>
          <form class="hero-search" id="hero-search-form" role="search">
            ${svgIcon("search")}
            <input type="search" id="hero-search-input" placeholder="Try 'customer support agent' or 'notion crm'" aria-label="Search the marketplace">
            <button class="btn btn-primary" type="submit">Search</button>
          </form>
          <div class="chip-row mt-16">
            ${["AI Agents","Notion Templates","Automation Blueprints","Datasets","Prompt Bundles"].map(t=>`<a class="chip" href="#/marketplace?tag=${encodeURIComponent(t.toLowerCase())}">${t}</a>`).join("")}
          </div>
          <div class="stat-strip">
            <div class="stat"><b>${Util.fmtNum(Data.products.length)}+</b><span>Products listed</span></div>
            <div class="stat"><b>${Util.fmtNum(Data.creators.length)}</b><span>Verified creators</span></div>
            <div class="stat"><b>${Util.fmtNum(totalSales)}</b><span>Total downloads</span></div>
            <div class="stat"><b>4.7</b><span>Average rating</span></div>
          </div>
        </div>
        <div class="hero-terminal" aria-hidden="true">
          <div class="terminal-bar"><span></span><span></span><span></span></div>
          <div class="terminal-body">
            <div class="prompt-line"><b>&gt;</b> search "onboarding workflow for new clients"</div>
            <div class="out">Found 6 matches in Workflow Kits</div>
            <div class="out">01. Client Onboarding Kit — 4.8★ (212 sales)</div>
            <div class="out">02. Structured Onboarding Flow Template</div>
            <div class="prompt-line mt-16"><b>&gt;</b> filter license:"Commercial Use"<span class="terminal-caret"></span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head">
        <div><h2>Featured products</h2><p>Hand-picked systems with the strongest track record this month.</p></div>
        <a href="#/marketplace" class="btn btn-secondary">Browse all ${svgIcon("arrowRight")}</a>
      </div>
      <div class="grid grid-products" id="featured-grid">${featured.map(productCardHTML).join("")}</div>
    </section>

    <section class="section container" style="padding-top:0;">
      <div class="section-head">
        <div><h2>Trending this week</h2><p>Rising in review volume and repeat purchases.</p></div>
      </div>
      <div class="grid grid-products" id="trending-grid">${trending.map(productCardHTML).join("")}</div>
    </section>

    <section class="section" style="background:var(--surface-2);">
      <div class="container">
        <div class="section-head"><div><h2>Popular categories</h2><p>Twelve categories covering the full AI toolkit.</p></div></div>
        <div class="grid grid-4" id="cat-grid">
          ${Data.categories.map(c=>`
          <a class="cat-tile" href="#/category/${c.id}">
            <span class="cat-icon">${svgIcon(c.icon)}</span>
            <b>${c.name}</b>
            <span>${Data.products.filter(p=>p.category===c.id).length} products</span>
          </a>`).join("")}
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head"><div><h2>Featured creators</h2><p>Builders with the highest buyer satisfaction on Blend.</p></div></div>
      <div class="grid grid-4" id="creator-grid">
        ${topCreators.map(c=>`
        <a class="card creator-card" href="#/creator/${c.id}">
          <span class="avatar" style="width:64px;height:64px;font-size:1.3rem;background:hsl(${c.hue} 60% 45%)">${Util.initials(c.name)}</span>
          <b>${c.name}</b>
          <span class="role">${c.role}</span>
          <div class="creator-stats">
            <div><b>${Util.fmtNum(c.sales)}</b>Sales</div>
            <div><b>${c.rating}</b>Rating</div>
            <div><b>${Util.fmtNum(c.followers)}</b>Followers</div>
          </div>
        </a>`).join("")}
      </div>
    </section>

    <section class="section" style="background:var(--surface-2);">
      <div class="container">
        <div class="section-head"><div><h2>What builders say</h2><p>Real workflows, real time saved.</p></div></div>
        <div class="grid grid-4">
          ${Data.testimonials.map(t=>`
          <div class="card testimonial">
            <span class="stars">${svgIcon("star")}${svgIcon("star")}${svgIcon("star")}${svgIcon("star")}${svgIcon("star")}</span>
            <p>"${Util.escapeHtml(t.text)}"</p>
            <div class="who">
              <span class="avatar" style="width:36px;height:36px;background:hsl(${Util.hueFromString(t.name)} 60% 45%)">${Util.initials(t.name)}</span>
              <div><b>${t.name}</b><span>${t.role}</span></div>
            </div>
          </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head"><div><h2>Frequently asked questions</h2><p>Everything you need to know before your first purchase.</p></div></div>
      <div class="card" style="padding:8px 20px;" id="landing-faq">
        ${Data.faqs.map((f,i)=>`
        <div class="accordion-item ${i===0?'open':''}">
          <button class="accordion-btn" aria-expanded="${i===0}">${f.q} ${svgIcon("chevDown")}</button>
          <div class="accordion-panel"><p>${f.a}</p></div>
        </div>`).join("")}
      </div>
    </section>

    <section class="section container" style="padding-top:0;">
      <div class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;background:var(--primary-soft);border-color:transparent;">
        <div>
          <h2>Get new listings in your inbox</h2>
          <p>One email a week. New agents, templates and workflow kits worth knowing about.</p>
        </div>
        <form id="newsletter-form" class="flex gap-8" style="flex-wrap:wrap;">
          <input type="email" required placeholder="you@company.com" aria-label="Email address" style="padding:12px 16px;border-radius:10px;border:1px solid var(--border-strong);min-width:240px;background:var(--surface);">
          <button class="btn btn-primary" type="submit">Subscribe</button>
        </form>
      </div>
    </section>
  `);

  bindProductCardEvents(main);
  bindAccordion(main);
  Util.qs("#hero-search-form").addEventListener("submit", (e)=>{
    e.preventDefault();
    const v = Util.qs("#hero-search-input").value.trim();
    if(v) location.hash = "#/search?q="+encodeURIComponent(v);
  });
  Util.qs("#newsletter-form").addEventListener("submit", (e)=>{
    e.preventDefault();
    e.target.reset();
    Toast.show("Subscribed! Check your inbox to confirm.", "success");
  });
}

function bindAccordion(root){
  Util.qsa(".accordion-btn", root).forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const item = btn.closest(".accordion-item");
      const wasOpen = item.classList.contains("open");
      item.parentElement.querySelectorAll(".accordion-item").forEach(i=>{ i.classList.remove("open"); i.querySelector(".accordion-btn").setAttribute("aria-expanded","false"); });
      if(!wasOpen){ item.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
    });
  });
}

/* ---------- Marketplace / Category / Search (shared list engine) ---------- */
function parseQuery(hash){
  const qIndex = hash.indexOf("?");
  const params = {};
  if(qIndex>-1){
    new URLSearchParams(hash.slice(qIndex+1)).forEach((v,k)=>params[k]=v);
  }
  return params;
}

function pageProductList(mode, routeParam, queryParams){
  let baseProducts = Data.products.slice();
  let title = "Marketplace";
  let subtitle = "Every product on Blend, in one place.";
  let crumbs = [{label:"Home",href:"#/"},{label:"Marketplace",href:"#/marketplace"}];

  if(mode==="category"){
    const cat = getCategory(routeParam);
    if(!cat){ return pageNotFound(); }
    baseProducts = baseProducts.filter(p=>p.category===routeParam);
    title = cat.name; subtitle = cat.desc;
    crumbs = [{label:"Home",href:"#/"},{label:"Categories",href:"#/categories"},{label:cat.name,href:"#/category/"+cat.id}];
  } else if(mode==="search"){
    const q = (queryParams.q||"").toLowerCase().trim();
    title = q ? `Results for "${q}"` : "Search";
    subtitle = "";
    crumbs = [{label:"Home",href:"#/"},{label:"Search",href:"#/search"}];
    if(q){
      const terms = q.split(/\s+/).filter(Boolean);
      baseProducts = baseProducts.filter(p=>{
        const hay = (p.title+" "+p.description+" "+p.categoryName+" "+p.tags.join(" ")+" "+getCreator(p.creatorId).name).toLowerCase();
        return terms.some(t=>hay.includes(t));
      });
    } else { baseProducts = []; }
  }

  const state = {
    products: baseProducts,
    category: queryParams.cat || "",
    tag: queryParams.tag || "",
    license: "",
    minRating: 0,
    sort: "newest",
    view: "grid",
    page: 1,
    perPage: 12
  };

  function applyFilters(){
    let list = baseProducts.slice();
    if(state.category) list = list.filter(p=>p.category===state.category);
    if(state.tag) list = list.filter(p=>p.tags.includes(state.tag));
    if(state.license) list = list.filter(p=>p.license===state.license);
    if(state.minRating) list = list.filter(p=>p.rating>=state.minRating);
    switch(state.sort){
      case "newest": list.sort((a,b)=>a.createdDaysAgo-b.createdDaysAgo); break;
      case "trending": list.sort((a,b)=>b.reviewCount-a.reviewCount); break;
      case "popular": list.sort((a,b)=>b.sales-a.sales); break;
      case "bestselling": list.sort((a,b)=>b.sales-a.sales); break;
      case "rating": list.sort((a,b)=>b.rating-a.rating); break;
      case "price-asc": list.sort((a,b)=>a.price-b.price); break;
      case "price-desc": list.sort((a,b)=>b.price-a.price); break;
    }
    return list;
  }

  const allLicenses = [...new Set(Data.products.map(p=>p.license))];
  const allTags = [...new Set(Data.products.flatMap(p=>p.tags))].filter(t=>!Data.categories.find(c=>c.id===t)).slice(0,10);

  setPage(`
    <div class="container mt-24">
      ${breadcrumb(crumbs)}
      <div class="section-head">
        <div><h1>${Util.escapeHtml(title)}</h1>${subtitle?`<p>${Util.escapeHtml(subtitle)}</p>`:""}</div>
      </div>

      <div class="flex gap-12" style="align-items:flex-start;flex-wrap:wrap;margin-bottom:20px;">
        <div class="chip-row" id="filter-chips" style="flex:1;min-width:260px;">
          <button class="chip ${!state.category?'active':''}" data-filter="category" data-value="">All categories</button>
          ${Data.categories.map(c=>`<button class="chip ${state.category===c.id?'active':''}" data-filter="category" data-value="${c.id}">${c.name}</button>`).join("")}
        </div>
      </div>

      <div class="flex gap-12" style="align-items:center;flex-wrap:wrap;margin-bottom:8px;">
        <span class="text-muted" id="result-count" style="font-size:.85rem;"></span>
        <div class="flex gap-8" style="margin-left:auto;flex-wrap:wrap;">
          <select id="license-select" aria-label="Filter by license" style="padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--surface);font-size:.85rem;">
            <option value="">All licenses</option>
            ${allLicenses.map(l=>`<option value="${l}">${l}</option>`).join("")}
          </select>
          <select id="rating-select" aria-label="Filter by rating" style="padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--surface);font-size:.85rem;">
            <option value="0">Any rating</option>
            <option value="4.5">4.5+ stars</option>
            <option value="4">4+ stars</option>
            <option value="3.5">3.5+ stars</option>
          </select>
          <select id="sort-select" aria-label="Sort products" style="padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--surface);font-size:.85rem;">
            <option value="newest">Newest</option>
            <option value="trending">Trending</option>
            <option value="popular">Popular</option>
            <option value="bestselling">Best selling</option>
            <option value="rating">Highest rated</option>
            <option value="price-asc">Lowest price</option>
            <option value="price-desc">Highest price</option>
          </select>
          <div class="flex" style="border:1px solid var(--border);border-radius:9px;overflow:hidden;">
            <button class="icon-btn" id="view-grid-btn" aria-label="Grid view" style="border-radius:0;background:var(--surface-2);">${svgIcon("grid")}</button>
            <button class="icon-btn" id="view-list-btn" aria-label="List view" style="border-radius:0;">${svgIcon("list")}</button>
          </div>
        </div>
      </div>

      ${allTags.length?`<div class="chip-row mb-16">${allTags.map(t=>`<button class="chip ${state.tag===t?'active':''}" data-filter="tag" data-value="${t}">#${t}</button>`).join("")}</div>`:""}

      <div id="list-region"></div>
      <div id="pagination-region"></div>
    </div>
  `);

  const listRegion = Util.qs("#list-region");
  const pagRegion = Util.qs("#pagination-region");
  const resultCount = Util.qs("#result-count");

  function renderList(){
    listRegion.innerHTML = skeletonGrid(6);
    setTimeout(()=>{
      const filtered = applyFilters();
      resultCount.textContent = `${filtered.length} product${filtered.length===1?'':'s'} found`;
      const start = (state.page-1)*state.perPage;
      const pageItems = filtered.slice(start, start+state.perPage);

      if(!filtered.length){
        listRegion.innerHTML = emptyState(
          mode==="search" && !queryParams.q ? "Start typing to search" : "No products match your filters",
          mode==="search" && !queryParams.q ? "Search by product name, category, tag or creator." : "Try clearing a filter or choosing a different category.",
          "search"
        );
        pagRegion.innerHTML = "";
        return;
      }

      listRegion.innerHTML = state.view==="grid"
        ? `<div class="grid grid-products">${pageItems.map(productCardHTML).join("")}</div>`
        : `<div style="display:flex;flex-direction:column;gap:12px;">${pageItems.map(p=>listRowHTML(p)).join("")}</div>`;
      bindProductCardEvents(listRegion);

      const totalPages = Math.ceil(filtered.length/state.perPage);
      if(totalPages>1){
        let btns = "";
        for(let i=1;i<=totalPages;i++){
          btns += `<button class="page-btn ${state.page===i?'active':''}" data-page="${i}">${i}</button>`;
        }
        pagRegion.innerHTML = `<div class="pagination">${btns}</div>`;
        Util.qsa("[data-page]", pagRegion).forEach(b=>b.addEventListener("click", ()=>{ state.page=parseInt(b.dataset.page); renderList(); window.scrollTo({top:280,behavior:"smooth"}); }));
      } else { pagRegion.innerHTML = ""; }
    }, 260);
  }

  function listRowHTML(p){
    const creator = getCreator(p.creatorId);
    return `<div class="card" style="display:flex;gap:16px;padding:14px;align-items:center;">
      <a href="#/product/${p.id}" style="width:110px;height:74px;border-radius:10px;flex-shrink:0;background:${thumbGradient(p.hue)};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;">${Util.initials(p.title)}</a>
      <div style="flex:1;min-width:0;">
        <div class="product-cat">${p.categoryName}</div>
        <h3 class="product-title"><a href="#/product/${p.id}">${Util.escapeHtml(p.title)}</a></h3>
        <div class="product-meta">${starRow(p.rating)}<span>${p.reviewCount} reviews</span><span>&middot;</span><span>by ${creator.name}</span></div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div class="price">${Util.fmtPrice(p.price)}</div>
        <button class="btn btn-secondary btn-sm mt-8" data-addcart="${p.id}">${Store.inCart(p.id)?'Added':'Add to cart'}</button>
      </div>
    </div>`;
  }

  Util.qsa("[data-filter]", main).forEach(chip=>{
    chip.addEventListener("click", ()=>{
      const key = chip.dataset.filter, val = chip.dataset.value;
      state[key] = state[key]===val ? "" : val;
      Util.qsa(`[data-filter="${key}"]`, main).forEach(c=>c.classList.toggle("active", c.dataset.value===state[key]));
      state.page = 1;
      renderList();
    });
  });
  Util.qs("#license-select").addEventListener("change", e=>{ state.license = e.target.value; state.page=1; renderList(); });
  Util.qs("#rating-select").addEventListener("change", e=>{ state.minRating = parseFloat(e.target.value); state.page=1; renderList(); });
  Util.qs("#sort-select").addEventListener("change", e=>{ state.sort = e.target.value; state.page=1; renderList(); });
  Util.qs("#view-grid-btn").addEventListener("click", ()=>{ state.view="grid"; Util.qs("#view-grid-btn").style.background="var(--surface-2)"; Util.qs("#view-list-btn").style.background=""; renderList(); });
  Util.qs("#view-list-btn").addEventListener("click", ()=>{ state.view="list"; Util.qs("#view-list-btn").style.background="var(--surface-2)"; Util.qs("#view-grid-btn").style.background=""; renderList(); });

  if(state.tag) Util.qsa(`[data-filter="tag"]`, main).forEach(c=>c.classList.toggle("active", c.dataset.value===state.tag));
  renderList();
}

/* ---------- Categories index ---------- */
function pageCategories(){
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Categories",href:"#/categories"}])}
      <h1>Browse by category</h1>
      <p class="mb-16">Twelve categories spanning the full AI product stack.</p>
      <div class="grid grid-3 mt-24">
        ${Data.categories.map(c=>`
        <a class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px;" href="#/category/${c.id}">
          <span class="cat-icon">${svgIcon(c.icon)}</span>
          <h3>${c.name}</h3>
          <p style="font-size:.86rem;">${c.desc}</p>
          <span class="text-muted" style="font-size:.8rem;">${Data.products.filter(p=>p.category===c.id).length} products ${svgIcon("arrowRight")}</span>
        </a>`).join("")}
      </div>
    </div>
  `);
}

/* ---------- Product detail ---------- */
function pageProductDetail(id){
  const p = getProduct(id);
  if(!p) return pageNotFound();
  const creator = getCreator(p.creatorId);
  const reviews = productReviews(id);
  const related = Data.products.filter(x=>x.category===p.category && x.id!==p.id).slice(0,4);
  const discountPct = p.originalPrice ? Math.round((1-p.price/p.originalPrice)*100) : 0;

  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:p.categoryName,href:"#/category/"+p.category},{label:p.title,href:"#/product/"+p.id}])}
      <div class="grid grid-2" style="grid-template-columns:1.15fr .85fr;align-items:start;gap:36px;">
        <div>
          <div style="aspect-ratio:16/9;border-radius:var(--radius-lg);background:${thumbGradient(p.hue)};display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.4rem;font-weight:800;box-shadow:var(--shadow-md);">${Util.initials(p.title)}</div>
          <div class="tabs mt-24" id="pd-tabs">
            ${["Overview","Features","Included Files","Compatibility","Reviews (${n})".replace("${n}",reviews.length),"FAQ"].map((t,i)=>`<button class="tab-btn ${i===0?'active':''}" data-tab="${i}">${t}</button>`).join("")}
          </div>
          <div id="pd-tab-panels" class="mt-16">
            <div data-panel="0">
              <h3>Overview</h3>
              <p class="mt-8">${p.description} This listing is maintained by ${creator.name} and updated in step with upstream model changes so the workflow keeps working as tools evolve.</p>
              <div class="flex gap-12 mt-24" style="flex-wrap:wrap;">
                <div class="card" style="padding:14px 18px;"><span class="text-muted" style="font-size:.75rem;">Version</span><div class="mono" style="font-weight:700;">${p.version}</div></div>
                <div class="card" style="padding:14px 18px;"><span class="text-muted" style="font-size:.75rem;">License</span><div style="font-weight:700;">${p.license}</div></div>
                <div class="card" style="padding:14px 18px;"><span class="text-muted" style="font-size:.75rem;">Last updated</span><div style="font-weight:700;">${Util.timeAgo(Math.max(1,Math.round(p.createdDaysAgo/3)))}</div></div>
              </div>
              <h4 class="mt-24 mb-16">Version history</h4>
              <div class="table-wrap"><table>
                <thead><tr><th>Version</th><th>Date</th><th>Notes</th></tr></thead>
                <tbody>
                  <tr><td class="mono">${p.version}</td><td>${Util.timeAgo(Math.round(p.createdDaysAgo/3))}</td><td>Compatibility refresh and minor copy edits</td></tr>
                  <tr><td class="mono">${(parseFloat(p.version)-0.2).toFixed(1)}</td><td>${Util.timeAgo(Math.round(p.createdDaysAgo/1.5))}</td><td>Added support for additional tooling</td></tr>
                  <tr><td class="mono">1.0</td><td>${Util.timeAgo(p.createdDaysAgo)}</td><td>Initial release</td></tr>
                </tbody>
              </table></div>
            </div>
            <div data-panel="1" style="display:none;">
              <h3>Features</h3>
              <ul style="margin-top:12px;display:flex;flex-direction:column;gap:10px;">
                ${p.features.map(f=>`<li class="flex gap-8" style="align-items:flex-start;"><span style="color:var(--success);flex-shrink:0;margin-top:2px;">${svgIcon("check")}</span><span>${f}</span></li>`).join("")}
              </ul>
            </div>
            <div data-panel="2" style="display:none;">
              <h3>Included files</h3>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
                ${p.files.map(f=>`<div class="card flex-between" style="padding:12px 16px;"><span class="mono" style="font-size:.85rem;">${f}</span><span class="text-muted" style="font-size:.78rem;">${(Math.random()*4+0.2).toFixed(1)} MB</span></div>`).join("")}
              </div>
              <h4 class="mt-24 mb-16">Requirements</h4>
              <p>An account with at least one of the compatible tools listed below. No coding experience required for setup.</p>
            </div>
            <div data-panel="3" style="display:none;">
              <h3>Compatibility</h3>
              <div class="chip-row mt-16">${p.compatibility.map(c=>`<span class="chip">${c}</span>`).join("")}</div>
            </div>
            <div data-panel="4" style="display:none;">
              <div class="flex-between mb-16"><h3>Reviews</h3><div>${starRow(p.rating)} <span class="text-muted">(${reviews.length})</span></div></div>
              <div style="display:flex;flex-direction:column;gap:14px;">
                ${reviews.length?reviews.map(r=>`
                <div class="card" style="padding:16px;">
                  <div class="flex-between">
                    <div class="flex gap-8" style="align-items:center;"><span class="avatar" style="width:30px;height:30px;font-size:.7rem;background:hsl(${Util.hueFromString(r.author)} 60% 45%)">${Util.initials(r.author)}</span><b style="font-size:.87rem;">${r.author}</b></div>
                    <span class="text-muted" style="font-size:.78rem;">${Util.timeAgo(r.daysAgo)}</span>
                  </div>
                  <div class="mt-8">${starRow(r.rating)}</div>
                  <p class="mt-8" style="font-size:.87rem;">${r.text}</p>
                </div>`).join("") : emptyState("No reviews yet","Be the first to review this product after purchase.","box")}
              </div>
            </div>
            <div data-panel="5" style="display:none;">
              <div id="pd-faq">
                ${Data.faqs.slice(0,4).map((f,i)=>`
                <div class="accordion-item ${i===0?'open':''}"><button class="accordion-btn" aria-expanded="${i===0}">${f.q}${svgIcon("chevDown")}</button><div class="accordion-panel"><p>${f.a}</p></div></div>`).join("")}
              </div>
            </div>
          </div>
        </div>

        <aside>
          <div class="panel">
            <h2>${Util.escapeHtml(p.title)}</h2>
            <div class="flex gap-12 mt-8" style="align-items:center;">${starRow(p.rating)}<span class="text-muted" style="font-size:.85rem;">${p.reviewCount} reviews &middot; ${p.sales} sales</span></div>
            <div class="mt-16 flex gap-12" style="align-items:baseline;">
              ${p.originalPrice?`<span class="price-old" style="font-size:1rem;">${Util.fmtPrice(p.originalPrice)}</span>`:""}
              <span class="price" style="font-size:1.8rem;">${Util.fmtPrice(p.price)}</span>
              ${discountPct?`<span class="status success">${discountPct}% off</span>`:""}
            </div>
            <div class="mt-16" style="display:flex;flex-direction:column;gap:10px;">
              <button class="btn btn-primary btn-lg btn-block" id="pd-add-cart">${svgIcon("cart")} ${Store.inCart(p.id)?'Added to cart':'Add to cart'}</button>
              <button class="btn btn-secondary btn-block" id="pd-buy-now">Buy now</button>
              <button class="btn btn-ghost btn-block" id="pd-wishlist-btn">${svgIcon("heart")} ${Store.inWishlist(p.id)?'Saved to wishlist':'Save to wishlist'}</button>
            </div>
            <div class="divider"></div>
            <div style="font-size:.85rem;display:flex;flex-direction:column;gap:8px;">
              <div class="flex-between"><span class="text-muted">Category</span><a href="#/category/${p.category}">${p.categoryName}</a></div>
              <div class="flex-between"><span class="text-muted">License</span><span>${p.license}</span></div>
              <div class="flex-between"><span class="text-muted">Version</span><span class="mono">${p.version}</span></div>
            </div>
            <div class="chip-row mt-16">${p.tags.filter(t=>t!==p.category).map(t=>`<a class="chip" href="#/marketplace?tag=${t}">#${t}</a>`).join("")}</div>
          </div>
          <a class="card mt-16" href="#/creator/${creator.id}" style="padding:18px;display:flex;gap:12px;align-items:center;">
            <span class="avatar" style="width:48px;height:48px;background:hsl(${creator.hue} 60% 45%)">${Util.initials(creator.name)}</span>
            <div><b style="display:block;font-size:.92rem;">${creator.name}</b><span class="text-muted" style="font-size:.78rem;">${creator.role}</span></div>
            <span style="margin-left:auto;color:var(--muted);">${svgIcon("chevRight")}</span>
          </a>
        </aside>
      </div>

      <section class="mt-24" style="margin-top:56px;">
        <div class="section-head"><div><h2>Related products</h2></div></div>
        <div class="grid grid-products">${related.map(productCardHTML).join("")}</div>
      </section>
    </div>
  `);

  Util.qsa("[data-tab]", main).forEach(tab=>{
    tab.addEventListener("click", ()=>{
      Util.qsa("[data-tab]", main).forEach(t=>t.classList.remove("active"));
      tab.classList.add("active");
      Util.qsa("[data-panel]", main).forEach(pn=>pn.style.display = pn.dataset.panel===tab.dataset.tab ? "":"none");
    });
  });
  bindAccordion(main);
  bindProductCardEvents(main);

  Util.qs("#pd-add-cart").addEventListener("click", ()=>{
    if(!Store.inCart(p.id)){ Store.addToCart(p.id); Toast.show("Added to cart","success"); }
    Util.qs("#pd-add-cart").innerHTML = `${svgIcon("check")} Added to cart`;
    Chrome.updateBadges();
  });
  Util.qs("#pd-buy-now").addEventListener("click", ()=>{
    if(!Store.inCart(p.id)) Store.addToCart(p.id);
    location.hash = "#/checkout";
  });
  Util.qs("#pd-wishlist-btn").addEventListener("click", (e)=>{
    const now = Store.toggleWishlist(p.id);
    e.target.closest("button").innerHTML = `${svgIcon("heart")} ${now?'Saved to wishlist':'Save to wishlist'}`;
    Toast.show(now?"Added to wishlist":"Removed from wishlist", "info");
    Chrome.updateBadges();
  });
}

/* ---------- Creator profile ---------- */
function pageCreatorProfile(id){
  const c = getCreator(id);
  if(!c) return pageNotFound();
  const products = Data.products.filter(p=>p.creatorId===id);
  setPage(`
    <div style="height:150px;background:linear-gradient(120deg, hsl(${c.hue} 65% 40%), hsl(${(c.hue+50)%360} 65% 30%));"></div>
    <div class="container">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Creators",href:"#/categories"},{label:c.name,href:"#/creator/"+c.id}])}
      <div class="flex gap-24" style="align-items:flex-end;margin-top:-56px;flex-wrap:wrap;">
        <span class="avatar" style="width:104px;height:104px;font-size:2rem;border:4px solid var(--bg);background:hsl(${c.hue} 60% 45%);">${Util.initials(c.name)}</span>
        <div style="flex:1;padding-bottom:6px;">
          <h1>${c.name}</h1>
          <p>${c.role} &middot; ${c.handle}</p>
        </div>
        <div class="flex gap-8" style="padding-bottom:6px;">
          <button class="btn btn-primary" id="follow-btn">Follow</button>
          <a class="btn btn-secondary" href="#/messages">${svgIcon("msg")} Message</a>
        </div>
      </div>

      <div class="grid grid-4 mt-24">
        <div class="card" style="padding:16px;"><span class="text-muted" style="font-size:.78rem;">Followers</span><b style="display:block;font-family:var(--font-mono);font-size:1.3rem;">${Util.fmtNum(c.followers)}</b></div>
        <div class="card" style="padding:16px;"><span class="text-muted" style="font-size:.78rem;">Sales</span><b style="display:block;font-family:var(--font-mono);font-size:1.3rem;">${Util.fmtNum(c.sales)}</b></div>
        <div class="card" style="padding:16px;"><span class="text-muted" style="font-size:.78rem;">Rating</span><b style="display:block;font-family:var(--font-mono);font-size:1.3rem;">${c.rating} / 5</b></div>
        <div class="card" style="padding:16px;"><span class="text-muted" style="font-size:.78rem;">Joined</span><b style="display:block;font-size:1.05rem;">${Util.timeAgo(c.joined)}</b></div>
      </div>

      <div class="grid grid-2" style="grid-template-columns:2fr 1fr;gap:28px;margin-top:36px;align-items:start;">
        <div>
          <h3>About</h3>
          <p class="mt-8">${c.bio}</p>
          <div class="section-head mt-24"><div><h2>Products by ${c.name.split(" ")[0]}</h2></div></div>
          <div class="grid grid-products">${products.map(productCardHTML).join("")}</div>
        </div>
        <div>
          <div class="card panel">
            <h4>Badges</h4>
            <div class="chip-row mt-16">${c.badges.map(b=>`<span class="chip active">${svgIcon("shield")} ${b}</span>`).join("")}</div>
            <div class="divider"></div>
            <h4>Timeline</h4>
            <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px;">
              ${[["Listed a new product","6d ago"],["Reached "+Util.fmtNum(c.sales)+" total sales","3w ago"],["Earned Top Rated badge","2mo ago"]].map(t=>`
              <div class="flex gap-8"><span style="width:8px;height:8px;border-radius:50%;background:var(--primary);margin-top:6px;flex-shrink:0;"></span><div><div style="font-size:.85rem;">${t[0]}</div><div class="text-muted" style="font-size:.75rem;">${t[1]}</div></div></div>`).join("")}
            </div>
          </div>
        </div>
      </div>
    </div>
  `);
  bindProductCardEvents(main);
  const followBtn = Util.qs("#follow-btn");
  let following = false;
  followBtn.addEventListener("click", ()=>{
    following = !following;
    followBtn.textContent = following ? "Following":"Follow";
    followBtn.className = following ? "btn btn-secondary":"btn btn-primary";
    Toast.show(following?`Following ${c.name}`:`Unfollowed ${c.name}`, "success");
  });
}

/* ---------- Wishlist ---------- */
function pageWishlist(){
  const items = Store.getWishlist().map(getProduct).filter(Boolean);
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Wishlist",href:"#/wishlist"}])}
      <div class="section-head"><div><h1>Your wishlist</h1><p>${items.length} saved product${items.length===1?'':'s'}</p></div></div>
      ${items.length ? `<div class="grid grid-products">${items.map(productCardHTML).join("")}</div>` : emptyState("Your wishlist is empty","Save products you're considering so you can find them later.","heart")}
    </div>
  `);
  bindProductCardEvents(main);
}

/* ---------- Cart ---------- */
function pageCart(){
  const items = Store.getCart().map(getProduct).filter(Boolean);
  const subtotal = items.reduce((s,p)=>s+p.price,0);
  const tax = subtotal*0.08;
  const total = subtotal+tax;
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Cart",href:"#/cart"}])}
      <h1>Your cart</h1>
      ${items.length===0 ? `<div class="mt-24">${emptyState("Your cart is empty","Browse the marketplace to find your next AI tool.","cart")}<div class="center"><a class="btn btn-primary" href="#/marketplace">Browse marketplace</a></div></div>` : `
      <div class="grid grid-2" style="grid-template-columns:2fr 1fr;gap:28px;align-items:start;margin-top:24px;">
        <div id="cart-items" style="display:flex;flex-direction:column;gap:12px;">
          ${items.map(p=>`
          <div class="card" style="display:flex;gap:14px;padding:14px;align-items:center;" data-cartrow="${p.id}">
            <div style="width:76px;height:56px;border-radius:8px;flex-shrink:0;background:${thumbGradient(p.hue)};"></div>
            <div style="flex:1;min-width:0;">
              <a href="#/product/${p.id}" style="font-weight:700;font-size:.92rem;">${p.title}</a>
              <div class="text-muted" style="font-size:.78rem;">${p.categoryName} &middot; ${p.license}</div>
            </div>
            <div class="price">${Util.fmtPrice(p.price)}</div>
            <button class="icon-btn" data-removecart="${p.id}" aria-label="Remove ${p.title} from cart">${svgIcon("trash")}</button>
          </div>`).join("")}
        </div>
        <div class="panel">
          <h3>Order summary</h3>
          <div class="mt-16" style="display:flex;flex-direction:column;gap:10px;font-size:.9rem;">
            <div class="flex-between"><span class="text-muted">Subtotal</span><span>${Util.fmtPrice(subtotal)}</span></div>
            <div class="flex-between"><span class="text-muted">Estimated tax</span><span>${Util.fmtPrice(tax)}</span></div>
            <div class="divider" style="margin:6px 0;"></div>
            <div class="flex-between" style="font-weight:700;font-size:1.05rem;"><span>Total</span><span class="mono">${Util.fmtPrice(total)}</span></div>
          </div>
          <a href="#/checkout" class="btn btn-primary btn-block mt-16">Proceed to checkout</a>
        </div>
      </div>`}
    </div>
  `);
  Util.qsa("[data-removecart]", main).forEach(btn=>{
    btn.addEventListener("click", ()=>{
      Store.removeFromCart(btn.dataset.removecart);
      Toast.show("Removed from cart","info");
      Chrome.updateBadges();
      pageCart();
    });
  });
}

/* ---------- Checkout ---------- */
function pageCheckout(){
  const items = Store.getCart().map(getProduct).filter(Boolean);
  if(items.length===0){
    setPage(`<div class="container mt-24">${emptyState("Nothing to check out","Add a product to your cart before checking out.","cart")}<div class="center"><a class="btn btn-primary" href="#/marketplace">Browse marketplace</a></div></div>`);
    return;
  }
  let couponApplied = false;
  const subtotal = items.reduce((s,p)=>s+p.price,0);

  function totals(){
    const discount = couponApplied ? subtotal*0.1 : 0;
    const tax = (subtotal-discount)*0.08;
    return {discount, tax, total: subtotal-discount+tax};
  }

  function render(){
    const t = totals();
    setPage(`
      <div class="container mt-24">
        ${breadcrumb([{label:"Home",href:"#/"},{label:"Cart",href:"#/cart"},{label:"Checkout",href:"#/checkout"}])}
        <h1>Checkout</h1>
        <div class="grid grid-2" style="grid-template-columns:1.4fr 1fr;gap:28px;align-items:start;margin-top:24px;">
          <div>
            <div class="panel">
              <h3>Contact & billing</h3>
              <div class="field-row mt-16">
                <div class="field"><label for="ck-name">Full name</label><input id="ck-name" value="Jordan Avery" required></div>
                <div class="field"><label for="ck-email">Email</label><input id="ck-email" type="email" value="jordan@studio.dev" required></div>
              </div>
              <div class="field"><label for="ck-country">Country</label>
                <select id="ck-country"><option>United States</option><option>Indonesia</option><option>United Kingdom</option><option>Germany</option><option>Singapore</option></select>
              </div>
            </div>
            <div class="panel mt-16">
              <h3>Payment method</h3>
              <div class="field-row mt-16">
                <div class="field"><label for="ck-card">Card number</label><input id="ck-card" placeholder="4242 4242 4242 4242" required></div>
                <div class="field"><label for="ck-exp">Expiry</label><input id="ck-exp" placeholder="MM/YY" required></div>
              </div>
              <div class="field"><label for="ck-cvc">CVC</label><input id="ck-cvc" placeholder="123" style="max-width:140px;" required></div>
              <p class="field-hint">This is a simulated form — no real payment data is transmitted or stored.</p>
            </div>
          </div>
          <div class="panel">
            <h3>Order summary</h3>
            <div style="display:flex;flex-direction:column;gap:10px;margin:16px 0;">
              ${items.map(p=>`<div class="flex-between" style="font-size:.85rem;"><span>${p.title}</span><span class="mono">${Util.fmtPrice(p.price)}</span></div>`).join("")}
            </div>
            <div class="flex gap-8">
              <input id="ck-coupon" placeholder="Coupon code" style="flex:1;padding:9px 12px;border:1px solid var(--border-strong);border-radius:9px;background:var(--surface);" ${couponApplied?'disabled':''} value="${couponApplied?'BLEND10':''}">
              <button class="btn btn-secondary btn-sm" id="ck-apply-coupon" ${couponApplied?'disabled':''}>${couponApplied?'Applied':'Apply'}</button>
            </div>
            <div class="divider"></div>
            <div style="display:flex;flex-direction:column;gap:9px;font-size:.9rem;">
              <div class="flex-between"><span class="text-muted">Subtotal</span><span>${Util.fmtPrice(subtotal)}</span></div>
              ${couponApplied?`<div class="flex-between" style="color:var(--success);"><span>Coupon BLEND10</span><span>&minus;${Util.fmtPrice(t.discount)}</span></div>`:""}
              <div class="flex-between"><span class="text-muted">Estimated tax</span><span>${Util.fmtPrice(t.tax)}</span></div>
              <div class="divider" style="margin:4px 0;"></div>
              <div class="flex-between" style="font-weight:700;font-size:1.1rem;"><span>Total</span><span class="mono">${Util.fmtPrice(t.total)}</span></div>
            </div>
            <button class="btn btn-primary btn-block btn-lg mt-16" id="ck-place-order">Place order</button>
          </div>
        </div>
      </div>
    `);
    Util.qs("#ck-apply-coupon").addEventListener("click", ()=>{
      const val = Util.qs("#ck-coupon").value.trim().toUpperCase();
      if(val==="BLEND10"){ couponApplied=true; Toast.show("Coupon applied: 10% off","success"); render(); }
      else Toast.show("Invalid coupon code","error");
    });
    Util.qs("#ck-place-order").addEventListener("click", ()=>{
      const required = ["ck-name","ck-email","ck-card","ck-exp","ck-cvc"];
      const missing = required.some(id=>!Util.qs("#"+id).value.trim());
      if(missing){ Toast.show("Please fill in all required fields","error"); return; }
      Store.clearCart();
      Chrome.updateBadges();
      location.hash = "#/success";
    });
  }
  render();
}

/* ---------- Success ---------- */
function pageSuccess(){
  const orderId = "FRG-"+Math.floor(100000+Math.random()*900000);
  setPage(`
    <div class="container center" style="padding:90px 20px;">
      <div style="width:76px;height:76px;border-radius:50%;background:var(--success-soft);color:var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 20px;">${svgIcon("check")}</div>
      <h1>Order confirmed</h1>
      <p class="mt-8">Thank you — your order <span class="mono">${orderId}</span> is ready. Download links have been sent to your account.</p>
      <div class="flex gap-12" style="justify-content:center;margin-top:28px;flex-wrap:wrap;">
        <a class="btn btn-primary" href="#/dashboard">Go to downloads</a>
        <a class="btn btn-secondary" href="#/marketplace">Continue shopping</a>
      </div>
    </div>
  `);
}

/* ---------- Dashboard (buyer) ---------- */
function dashSidebar(active){
  const items = [
    ["#/dashboard","chart","Overview"],
    ["#/dashboard/purchases","box","Purchases"],
    ["#/wishlist","heart","Wishlist"],
    ["#/messages","msg","Messages"],
    ["#/notifications","bell","Notifications"],
    ["#/settings","settings","Settings"]
  ];
  return `<nav class="dash-side" aria-label="Dashboard navigation">${items.map(([href,icon,label])=>`<a href="${href}" class="${active===href?'active':''}">${svgIcon(icon)} ${label}</a>`).join("")}</nav>`;
}

function pageDashboard(sub){
  const purchases = Data.products.slice(0,6);
  const active = sub==="purchases" ? "#/dashboard/purchases" : "#/dashboard";
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Dashboard",href:"#/dashboard"}])}
      <h1>Welcome back, Jordan</h1>
      <div class="dash-layout mt-24 card" style="overflow:hidden;">
        ${dashSidebar(active)}
        <div class="dash-main">
          ${sub==="purchases" ? `
            <h2>Your purchases</h2>
            <div class="table-wrap mt-16"><table>
              <thead><tr><th>Product</th><th>Date</th><th>Price</th><th>License</th><th></th></tr></thead>
              <tbody>
                ${purchases.map(p=>`<tr><td>${p.title}</td><td>${Util.timeAgo(Math.round(Math.random()*90))}</td><td class="mono">${Util.fmtPrice(p.price)}</td><td>${p.license}</td><td><button class="btn btn-secondary btn-sm">${svgIcon("download")} Download</button></td></tr>`).join("")}
              </tbody>
            </table></div>
          ` : `
            <div class="kpi-grid">
              <div class="card kpi-card"><span>Total purchases</span><b>${purchases.length}</b><span class="kpi-delta up">+2 this month</span></div>
              <div class="card kpi-card"><span>Wishlist items</span><b>${Store.getWishlist().length}</b><span class="text-muted" style="font-size:.75rem;">saved</span></div>
              <div class="card kpi-card"><span>Total spent</span><b>${Util.fmtPrice(purchases.reduce((s,p)=>s+p.price,0))}</b><span class="kpi-delta up">lifetime</span></div>
              <div class="card kpi-card"><span>Unread messages</span><b>3</b><span class="text-muted" style="font-size:.75rem;">from creators</span></div>
            </div>
            <div class="section-head"><div><h2>Recent purchases</h2></div><a href="#/dashboard/purchases" class="btn btn-secondary btn-sm">View all</a></div>
            <div class="grid grid-products">${purchases.slice(0,4).map(productCardHTML).join("")}</div>
          `}
        </div>
      </div>
    </div>
  `);
  bindProductCardEvents(main);
}

/* ---------- Seller dashboard ---------- */
function sellerSidebar(active){
  const items = [
    ["#/seller","chart","Overview"],
    ["#/seller/products","box","Products"],
    ["#/seller/orders","layers","Orders"],
    ["#/seller/reviews","star","Reviews"],
    ["#/seller/payout","wallet","Payout"],
    ["#/seller/settings","settings","Settings"]
  ];
  return `<nav class="dash-side" aria-label="Seller navigation">${items.map(([href,icon,label])=>`<a href="${href}" class="${active===href?'active':''}">${svgIcon(icon)} ${label}</a>`).join("")}</nav>`;
}

function pageSeller(sub){
  const myCreator = Data.creators[0];
  const myProducts = Data.products.filter(p=>p.creatorId===myCreator.id);
  const active = "#/seller"+(sub?"/"+sub:"");
  let body = "";

  if(sub==="products"){
    body = `<h2>Your products</h2>
    <div class="flex-between mt-16 mb-16"><span class="text-muted">${myProducts.length} listed</span><button class="btn btn-primary btn-sm" id="new-product-btn">+ New product</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Product</th><th>Price</th><th>Sales</th><th>Rating</th><th>Status</th></tr></thead>
      <tbody>${myProducts.map(p=>`<tr><td>${p.title}</td><td class="mono">${Util.fmtPrice(p.price)}</td><td>${p.sales}</td><td>${starRow(p.rating)}</td><td><span class="status success">Live</span></td></tr>`).join("")}</tbody>
    </table></div>`;
  } else if(sub==="orders"){
    const rows = Array.from({length:8}).map((_,i)=>{
      const p = myProducts[i%myProducts.length];
      const statuses = [["success","Fulfilled"],["warning","Processing"],["info","Refund requested"]];
      const st = statuses[i%3];
      return `<tr><td class="mono">#FRG-${100200+i}</td><td>${p.title}</td><td class="mono">${Util.fmtPrice(p.price)}</td><td><span class="status ${st[0]}">${st[1]}</span></td></tr>`;
    }).join("");
    body = `<h2>Orders</h2><div class="table-wrap mt-16"><table><thead><tr><th>Order</th><th>Product</th><th>Amount</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  } else if(sub==="reviews"){
    const revs = Data.reviews.filter(r=>myProducts.some(p=>p.id===r.productId)).slice(0,10);
    body = `<h2>Reviews</h2><div style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">
      ${revs.map(r=>`<div class="card" style="padding:14px 16px;"><div class="flex-between"><b style="font-size:.87rem;">${r.author}</b>${starRow(r.rating)}</div><p class="mt-8" style="font-size:.86rem;">${r.text}</p></div>`).join("")}
    </div>`;
  } else if(sub==="payout"){
    body = `<h2>Payout</h2>
    <div class="kpi-grid mt-16">
      <div class="card kpi-card"><span>Available balance</span><b>$1,284.60</b><span class="kpi-delta up">Ready to withdraw</span></div>
      <div class="card kpi-card"><span>Pending</span><b>$312.10</b><span class="text-muted" style="font-size:.75rem;">clears in 5 days</span></div>
      <div class="card kpi-card"><span>Lifetime payouts</span><b>$18,940</b></div>
      <div class="card kpi-card"><span>Next payout date</span><b style="font-size:1.1rem;">Aug 15</b></div>
    </div>
    <div class="panel"><h3>Linked account</h3><p class="mt-8">Bank account ending in <span class="mono">•••• 4471</span></p><button class="btn btn-secondary mt-16" id="withdraw-btn">Withdraw balance</button></div>`;
  } else if(sub==="settings"){
    body = `<h2>Seller settings</h2>
    <div class="panel mt-16">
      <div class="field"><label>Store name</label><input value="${myCreator.name}'s Store"></div>
      <div class="field"><label>Support email</label><input value="support@blend-creator.dev" type="email"></div>
      <div class="field"><label>Default license</label><select><option>Personal Use</option><option selected>Commercial Use</option><option>Extended Commercial</option></select></div>
      <button class="btn btn-primary" id="save-seller-settings">Save changes</button>
    </div>`;
  } else {
    body = `
    <div class="kpi-grid">
      <div class="card kpi-card"><span>Revenue (30d)</span><b>$4,218</b><span class="kpi-delta up">▲ 12.4%</span></div>
      <div class="card kpi-card"><span>Sales (30d)</span><b>${myProducts.reduce((s,p)=>s+Math.round(p.sales*0.08),0)}</b><span class="kpi-delta up">▲ 6.1%</span></div>
      <div class="card kpi-card"><span>Downloads</span><b>${Util.fmtNum(myProducts.reduce((s,p)=>s+p.sales,0))}</b><span class="text-muted" style="font-size:.75rem;">all time</span></div>
      <div class="card kpi-card"><span>Avg rating</span><b>${myCreator.rating}</b><span class="kpi-delta up">Top 10%</span></div>
    </div>
    <div class="panel">
      <h3>Revenue trend</h3>
      <div class="flex gap-8 mt-16" style="align-items:flex-end;height:120px;">
        ${Array.from({length:14}).map(()=>`<div class="bar" style="width:100%;height:100%;display:flex;align-items:flex-end;"><span style="height:${20+Math.random()*80}%;width:100%;"></span></div>`).join("")}
      </div>
    </div>
    <div class="section-head mt-24"><div><h3>Top products</h3></div></div>
    <div class="table-wrap"><table><thead><tr><th>Product</th><th>Sales</th><th>Revenue</th></tr></thead><tbody>
      ${myProducts.slice(0,5).map(p=>`<tr><td>${p.title}</td><td>${p.sales}</td><td class="mono">${Util.fmtPrice(p.sales*p.price*0.01)}</td></tr>`).join("")}
    </tbody></table></div>`;
  }

  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Seller dashboard",href:"#/seller"}])}
      <h1>Seller dashboard</h1>
      <div class="dash-layout mt-24 card" style="overflow:hidden;">
        ${sellerSidebar(active)}
        <div class="dash-main">${body}</div>
      </div>
    </div>
  `);
  const nb = Util.qs("#new-product-btn"); if(nb) nb.addEventListener("click", ()=>Toast.show("Product draft created","success"));
  const wb = Util.qs("#withdraw-btn"); if(wb) wb.addEventListener("click", ()=>Toast.show("Withdrawal requested","success"));
  const sb = Util.qs("#save-seller-settings"); if(sb) sb.addEventListener("click", ()=>Toast.show("Settings saved","success"));
}

/* ---------- Admin dashboard ---------- */
function adminSidebar(active){
  const items = [
    ["#/admin","chart","Analytics"],
    ["#/admin/products","box","Products"],
    ["#/admin/creators","users","Creators"],
    ["#/admin/users","users","Users"],
    ["#/admin/orders","layers","Orders"],
    ["#/admin/moderation","flag","Moderation"],
    ["#/admin/categories","grid","Categories"],
    ["#/admin/announcements","bell","Announcements"]
  ];
  return `<nav class="dash-side" aria-label="Admin navigation">${items.map(([href,icon,label])=>`<a href="${href}" class="${active===href?'active':''}">${svgIcon(icon)} ${label}</a>`).join("")}</nav>`;
}

function pageAdmin(sub){
  const active = "#/admin"+(sub?"/"+sub:"");
  let body = "";
  if(sub==="products"){
    body = `<h2>All products</h2><div class="table-wrap mt-16"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Sales</th><th>Status</th></tr></thead><tbody>
      ${Data.products.slice(0,20).map(p=>`<tr><td>${p.title}</td><td>${p.categoryName}</td><td class="mono">${Util.fmtPrice(p.price)}</td><td>${p.sales}</td><td><span class="status success">Approved</span></td></tr>`).join("")}
    </tbody></table></div>`;
  } else if(sub==="creators"){
    body = `<h2>Creators</h2><div class="table-wrap mt-16"><table><thead><tr><th>Creator</th><th>Products</th><th>Sales</th><th>Rating</th><th>Status</th></tr></thead><tbody>
      ${Data.creators.map(c=>`<tr><td>${c.name}</td><td>${Data.products.filter(p=>p.creatorId===c.id).length}</td><td>${c.sales}</td><td>${c.rating}</td><td><span class="status info">Verified</span></td></tr>`).join("")}
    </tbody></table></div>`;
  } else if(sub==="users"){
    const names = ["J. Avery","M. Cole","T. Reyes","P. Chen","S. Novak","R. Adeyemi","K. Ibrahim","L. Sato"];
    body = `<h2>Users</h2><div class="table-wrap mt-16"><table><thead><tr><th>User</th><th>Joined</th><th>Orders</th><th>Status</th></tr></thead><tbody>
      ${names.map((n,i)=>`<tr><td>${n}</td><td>${Util.timeAgo(20+i*40)}</td><td>${2+i}</td><td><span class="status success">Active</span></td></tr>`).join("")}
    </tbody></table></div>`;
  } else if(sub==="orders"){
    body = `<h2>Platform orders</h2><div class="table-wrap mt-16"><table><thead><tr><th>Order</th><th>Buyer</th><th>Amount</th><th>Status</th></tr></thead><tbody>
      ${Array.from({length:10}).map((_,i)=>`<tr><td class="mono">#FRG-${200100+i}</td><td>User ${i+1}</td><td class="mono">${Util.fmtPrice(10+i*4.2)}</td><td><span class="status ${i%4===0?'warning':'success'}">${i%4===0?'Pending':'Complete'}</span></td></tr>`).join("")}
    </tbody></table></div>`;
  } else if(sub==="moderation"){
    body = `<h2>Moderation queue</h2><p class="mt-8">Listings flagged by automated checks or user reports.</p>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">
      ${Data.products.slice(20,24).map(p=>`
      <div class="card flex-between" style="padding:14px 18px;">
        <div><b>${p.title}</b><div class="text-muted" style="font-size:.78rem;">Flagged: metadata review</div></div>
        <div class="flex gap-8"><button class="btn btn-secondary btn-sm">Dismiss</button><button class="btn btn-danger btn-sm">Remove</button></div>
      </div>`).join("")}
    </div>`;
  } else if(sub==="categories"){
    body = `<h2>Categories</h2><div class="table-wrap mt-16"><table><thead><tr><th>Category</th><th>Products</th></tr></thead><tbody>
      ${Data.categories.map(c=>`<tr><td>${c.name}</td><td>${Data.products.filter(p=>p.category===c.id).length}</td></tr>`).join("")}
    </tbody></table></div>`;
  } else if(sub==="announcements"){
    body = `<h2>Announcements</h2>
    <div class="panel mt-16"><div class="field"><label>Message</label><textarea rows="3" placeholder="Write a platform-wide announcement…"></textarea></div><button class="btn btn-primary" id="post-announce">Publish</button></div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
      <div class="card" style="padding:14px;"><b style="font-size:.87rem;">Scheduled maintenance</b><p class="mt-8" style="font-size:.85rem;">Search indexing will refresh nightly at 02:00 UTC.</p></div>
      <div class="card" style="padding:14px;"><b style="font-size:.87rem;">New license type added</b><p class="mt-8" style="font-size:.85rem;">Team License is now available for all creators.</p></div>
    </div>`;
  } else {
    const totalRevenue = Data.products.reduce((s,p)=>s+p.sales*p.price*0.01,0);
    body = `
    <div class="kpi-grid">
      <div class="card kpi-card"><span>Platform revenue</span><b>${Util.fmtPrice(totalRevenue*100)}</b><span class="kpi-delta up">▲ 8.9% MoM</span></div>
      <div class="card kpi-card"><span>Active products</span><b>${Data.products.length}</b><span class="text-muted" style="font-size:.75rem;">across 12 categories</span></div>
      <div class="card kpi-card"><span>Active creators</span><b>${Data.creators.length}</b><span class="kpi-delta up">+2 this month</span></div>
      <div class="card kpi-card"><span>Flagged listings</span><b>4</b><span class="kpi-delta down">Needs review</span></div>
    </div>
    <div class="panel"><h3>Sales by category</h3>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:16px;">
        ${Data.categories.slice(0,8).map(c=>{
          const sales = Data.products.filter(p=>p.category===c.id).reduce((s,p)=>s+p.sales,0);
          const max = Math.max(...Data.categories.map(cc=>Data.products.filter(p=>p.category===cc.id).reduce((s,p)=>s+p.sales,0)));
          return `<div><div class="flex-between" style="font-size:.85rem;margin-bottom:4px;"><span>${c.name}</span><span class="mono">${sales}</span></div><div class="bar"><span style="width:${(sales/max*100).toFixed(0)}%"></span></div></div>`;
        }).join("")}
      </div>
    </div>`;
  }
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Admin",href:"#/admin"}])}
      <h1>Admin dashboard</h1>
      <div class="dash-layout mt-24 card" style="overflow:hidden;">
        ${adminSidebar(active)}
        <div class="dash-main">${body}</div>
      </div>
    </div>
  `);
  const pa = Util.qs("#post-announce"); if(pa) pa.addEventListener("click", ()=>Toast.show("Announcement published","success"));
}

/* ---------- Notifications ---------- */
function pageNotifications(){
  function render(){
    const notifs = Store.getNotifications();
    setPage(`
      <div class="container mt-24" style="max-width:760px;">
        ${breadcrumb([{label:"Home",href:"#/"},{label:"Notifications",href:"#/notifications"}])}
        <div class="section-head"><div><h1>Notifications</h1><p>${Store.unreadCount()} unread</p></div>
          <button class="btn btn-secondary btn-sm" id="mark-all-read">Mark all read</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;" id="notif-list">
          ${notifs.map(n=>`
          <div class="card flex-between" style="padding:16px;${n.read?'':'border-left:3px solid var(--primary);'}" data-notif="${n.id}">
            <div class="flex gap-12" style="align-items:flex-start;">
              <span style="color:var(--${n.type==='success'?'success':n.type==='warning'?'warning':'primary'});margin-top:2px;">${svgIcon(n.type==="success"?"check":n.type==="warning"?"alert":"info")}</span>
              <div><b style="font-size:.9rem;">${n.title}</b><p style="font-size:.83rem;margin-top:3px;">${n.body}</p><span class="text-muted" style="font-size:.75rem;">${Util.timeAgo(n.daysAgo)}</span></div>
            </div>
            <div class="flex gap-6">
              ${!n.read?`<button class="btn btn-ghost btn-sm" data-read="${n.id}">Mark read</button>`:""}
              <button class="icon-btn" data-delete="${n.id}" aria-label="Delete notification">${svgIcon("x")}</button>
            </div>
          </div>`).join("")}
        </div>
      </div>
    `);
    Util.qs("#mark-all-read").addEventListener("click", ()=>{ Store.markAllRead(); Chrome.updateBadges(); render(); Toast.show("All notifications marked read","success"); });
    Util.qsa("[data-read]", main).forEach(b=>b.addEventListener("click", ()=>{ Store.markRead(b.dataset.read); Chrome.updateBadges(); render(); }));
    Util.qsa("[data-delete]", main).forEach(b=>b.addEventListener("click", ()=>{ b.closest("[data-notif]").remove(); Toast.show("Notification deleted","info"); }));
  }
  render();
}

/* ---------- Messages ---------- */
function pageMessages(){
  const threads = Data.creators.slice(0,7).map((c,i)=>({
    creator:c,
    last: ["Thanks for the purchase! Let me know if you need setup help.","Sure, that license covers commercial use.","Glad it worked well for your team!","I've pushed an update — check version 2.1.","Happy to answer any compatibility questions.","Appreciate the review!","Let's get that resolved this week."][i],
    time: [2,5,20,45,70,120,200][i],
    unread: i<3
  }));
  let activeIdx = 0;
  function render(){
    setPage(`
      <div class="container mt-24">
        ${breadcrumb([{label:"Home",href:"#/"},{label:"Messages",href:"#/messages"}])}
        <h1>Messages</h1>
        <div class="card mt-16" style="display:grid;grid-template-columns:290px 1fr;overflow:hidden;min-height:520px;">
          <div style="border-right:1px solid var(--border);overflow:auto;">
            ${threads.map((t,i)=>`
            <button class="flex gap-12" data-thread="${i}" style="width:100%;padding:14px 16px;text-align:left;align-items:center;border-bottom:1px solid var(--border);background:${i===activeIdx?'var(--surface-2)':'transparent'};">
              <span class="avatar" style="width:38px;height:38px;background:hsl(${t.creator.hue} 60% 45%)">${Util.initials(t.creator.name)}</span>
              <div style="flex:1;min-width:0;">
                <div class="flex-between"><b style="font-size:.85rem;">${t.creator.name}</b><span class="text-muted" style="font-size:.72rem;">${Util.timeAgo(t.time)}</span></div>
                <div class="text-muted" style="font-size:.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.last}</div>
              </div>
              ${t.unread?'<span style="width:8px;height:8px;border-radius:50%;background:var(--primary);flex-shrink:0;"></span>':''}
            </button>`).join("")}
          </div>
          <div style="display:flex;flex-direction:column;">
            <div class="flex gap-12" style="padding:16px;border-bottom:1px solid var(--border);align-items:center;">
              <span class="avatar" style="width:34px;height:34px;background:hsl(${threads[activeIdx].creator.hue} 60% 45%)">${Util.initials(threads[activeIdx].creator.name)}</span>
              <b>${threads[activeIdx].creator.name}</b>
            </div>
            <div style="flex:1;padding:20px;display:flex;flex-direction:column;gap:12px;overflow:auto;" id="thread-body">
              <div style="max-width:70%;background:var(--surface-2);padding:10px 14px;border-radius:12px;font-size:.86rem;">Hi! Quick question about the license terms.</div>
              <div style="max-width:70%;align-self:flex-end;background:var(--primary-soft);padding:10px 14px;border-radius:12px;font-size:.86rem;">${threads[activeIdx].last}</div>
            </div>
            <div class="flex gap-8" style="padding:16px;border-top:1px solid var(--border);">
              <input id="msg-input" placeholder="Write a message…" style="flex:1;padding:11px 14px;border:1px solid var(--border-strong);border-radius:9px;background:var(--surface);">
              <button class="btn btn-primary" id="msg-send">Send</button>
            </div>
          </div>
        </div>
      </div>
    `);
    Util.qsa("[data-thread]", main).forEach(b=>b.addEventListener("click", ()=>{ activeIdx = parseInt(b.dataset.thread); render(); }));
    Util.qs("#msg-send").addEventListener("click", sendMsg);
    Util.qs("#msg-input").addEventListener("keydown", e=>{ if(e.key==="Enter") sendMsg(); });
    function sendMsg(){
      const input = Util.qs("#msg-input");
      if(!input.value.trim()) return;
      const bubble = Util.el("div", {style:"max-width:70%;align-self:flex-end;background:var(--primary-soft);padding:10px 14px;border-radius:12px;font-size:.86rem;"}, input.value.trim());
      Util.qs("#thread-body").appendChild(bubble);
      input.value = "";
      Util.qs("#thread-body").scrollTop = 9999;
    }
  }
  render();
}

/* ---------- Settings ---------- */
function pageSettings(){
  const tabs = ["Profile","Account","Notifications","Billing"];
  let activeTab = 0;
  function render(){
    setPage(`
      <div class="container mt-24" style="max-width:760px;">
        ${breadcrumb([{label:"Home",href:"#/"},{label:"Settings",href:"#/settings"}])}
        <h1>Settings</h1>
        <div class="tabs mt-16">${tabs.map((t,i)=>`<button class="tab-btn ${i===activeTab?'active':''}" data-settab="${i}">${t}</button>`).join("")}</div>
        <div class="panel mt-16" id="settings-panel">
          ${activeTab===0?`
            <div class="field"><label for="s-name">Display name</label><input id="s-name" value="Jordan Avery"></div>
            <div class="field"><label for="s-bio">Bio</label><textarea id="s-bio" rows="3">Building useful AI workflows and buying a few along the way.</textarea></div>
            <div class="field"><label for="s-website">Website</label><input id="s-website" value="https://jordanavery.dev"></div>
          `:activeTab===1?`
            <div class="field"><label for="s-email">Email</label><input id="s-email" type="email" value="jordan@studio.dev"></div>
            <div class="field"><label for="s-pass">Password</label><input id="s-pass" type="password" value="••••••••••"></div>
            <div class="field"><label for="s-lang">Language</label><select id="s-lang"><option>English</option><option>Bahasa Indonesia</option><option>Español</option></select></div>
          `:activeTab===2?`
            ${["Product updates","New messages","Marketing emails","Weekly summary"].map((n,i)=>`
            <label class="flex-between" style="padding:12px 0;border-bottom:1px solid var(--border);cursor:pointer;">
              <span>${n}</span>
              <input type="checkbox" ${i<3?'checked':''} style="width:18px;height:18px;accent-color:var(--primary);">
            </label>`).join("")}
          `:`
            <div class="flex-between"><div><b>Current plan</b><p class="text-muted" style="font-size:.85rem;">Buyer — free forever</p></div><button class="btn btn-secondary">Upgrade</button></div>
            <div class="divider"></div>
            <h4>Payment methods</h4>
            <div class="card flex-between mt-16" style="padding:12px 16px;"><span class="mono">Visa •••• 4242</span><button class="btn btn-ghost btn-sm">Remove</button></div>
          `}
          <button class="btn btn-primary mt-24" id="save-settings">Save changes</button>
        </div>
      </div>
    `);
    Util.qsa("[data-settab]", main).forEach(b=>b.addEventListener("click", ()=>{ activeTab=parseInt(b.dataset.settab); render(); }));
    Util.qs("#save-settings").addEventListener("click", ()=>Toast.show("Settings saved","success"));
  }
  render();
}

/* ---------- Help / FAQ / About / Contact / Terms / Privacy ---------- */
function pageHelp(){
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Help center",href:"#/help"}])}
      <h1>Help center</h1>
      <p class="mt-8" style="max-width:60ch;">Search for answers or browse by topic below.</p>
      <div class="hero-search mt-16" style="max-width:520px;">${svgIcon("search")}<input placeholder="Search help articles…" aria-label="Search help articles"></div>
      <div class="grid grid-3 mt-24">
        ${[["box","Buying on Blend","Purchases, downloads and licenses"],["wallet","Selling on Blend","Listings, payouts and creator tools"],["shield","Trust & safety","Reporting issues and moderation"],["settings","Account settings","Managing your profile and billing"],["msg","Messaging","Talking to creators and buyers"],["help","Getting started","New to Blend? Start here"]].map(([icon,t,d])=>`
        <a class="card" href="#/faq" style="padding:20px;display:flex;flex-direction:column;gap:10px;">
          <span class="cat-icon">${svgIcon(icon)}</span><b>${t}</b><span class="text-muted" style="font-size:.85rem;">${d}</span>
        </a>`).join("")}
      </div>
    </div>
  `);
}

function pageFAQ(){
  setPage(`
    <div class="container mt-24" style="max-width:760px;">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"FAQ",href:"#/faq"}])}
      <h1>Frequently asked questions</h1>
      <div class="card mt-24" style="padding:8px 20px;" id="faq-list">
        ${Data.faqs.map((f,i)=>`
        <div class="accordion-item ${i===0?'open':''}"><button class="accordion-btn" aria-expanded="${i===0}">${f.q}${svgIcon("chevDown")}</button><div class="accordion-panel"><p>${f.a}</p></div></div>`).join("")}
      </div>
    </div>
  `);
  bindAccordion(main);
}

function pageAbout(){
  setPage(`
    <div class="container mt-24">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"About",href:"#/about"}])}
      <h1>Built by people who use AI tools every day</h1>
      <p class="mt-16" style="max-width:64ch;">Blend started as a shared folder of prompts between three freelance builders who kept rebuilding the same agents for different clients. It's now a marketplace of ${Data.products.length}+ products from ${Data.creators.length} creators, all reviewed for whether they actually work — not just whether they sound good.</p>
      <div class="grid grid-4 mt-24">
        <div class="card" style="padding:20px;"><b style="font-size:1.4rem;font-family:var(--font-mono);">${Data.products.length}+</b><p style="font-size:.85rem;">Products</p></div>
        <div class="card" style="padding:20px;"><b style="font-size:1.4rem;font-family:var(--font-mono);">${Data.creators.length}</b><p style="font-size:.85rem;">Creators</p></div>
        <div class="card" style="padding:20px;"><b style="font-size:1.4rem;font-family:var(--font-mono);">12</b><p style="font-size:.85rem;">Categories</p></div>
        <div class="card" style="padding:20px;"><b style="font-size:1.4rem;font-family:var(--font-mono);">4.7</b><p style="font-size:.85rem;">Avg rating</p></div>
      </div>
    </div>
  `);
}

function pageContact(){
  setPage(`
    <div class="container mt-24" style="max-width:600px;">
      ${breadcrumb([{label:"Home",href:"#/"},{label:"Contact",href:"#/contact"}])}
      <h1>Contact us</h1>
      <p class="mt-8">We typically reply within one business day.</p>
      <form class="panel mt-24" id="contact-form">
        <div class="field"><label for="c-name">Name</label><input id="c-name" required></div>
        <div class="field"><label for="c-email">Email</label><input id="c-email" type="email" required></div>
        <div class="field"><label for="c-topic">Topic</label><select id="c-topic"><option>General question</option><option>Billing issue</option><option>Report a listing</option><option>Partnership</option></select></div>
        <div class="field"><label for="c-msg">Message</label><textarea id="c-msg" rows="4" required></textarea></div>
        <button class="btn btn-primary btn-block" type="submit">Send message</button>
      </form>
    </div>
  `);
  Util.qs("#contact-form").addEventListener("submit", e=>{ e.preventDefault(); e.target.reset(); Toast.show("Message sent — we'll be in touch soon","success"); });
}

function legalPage(title, paragraphs){
  setPage(`
    <div class="container mt-24" style="max-width:760px;">
      ${breadcrumb([{label:"Home",href:"#/"},{label:title,href:"#"}])}
      <h1>${title}</h1>
      <p class="text-muted mt-8" style="font-size:.85rem;">Last updated July 2026</p>
      <div class="mt-24" style="display:flex;flex-direction:column;gap:16px;">
        ${paragraphs.map(p=>`<p>${p}</p>`).join("")}
      </div>
    </div>
  `);
}

function pageTerms(){
  legalPage("Terms of service", [
    "By using Blend you agree to purchase and list digital products in accordance with the license attached to each listing.",
    "Creators retain ownership of their work; buyers receive the rights described by the selected license type at time of purchase.",
    "Blend is a prototype demonstration — this page and all commerce on the site is simulated and does not constitute a binding agreement.",
    "We reserve the right to remove listings that violate our content guidelines, including plagiarized or non-functional products."
  ]);
}
function pagePrivacy(){
  legalPage("Privacy policy", [
    "This prototype does not transmit personal data to any server. All information you enter is stored only in your browser's local storage.",
    "Cart contents, wishlist items, and theme preference persist locally on your device and can be cleared at any time by clearing site data.",
    "No analytics, tracking pixels, or third-party cookies are used in this demonstration build.",
    "If Blend were a production product, this section would describe data collection, retention and your rights in full detail."
  ]);
}

/* ---------- 404 ---------- */
function pageNotFound(){
  setPage(`
    <div class="container state-404">
      <div class="code">404</div>
      <h1 class="mt-8">Page not found</h1>
      <p class="mt-8">The page you're looking for doesn't exist or may have moved.</p>
      <a class="btn btn-primary mt-24" href="#/">Back to home</a>
    </div>
  `);
}

/* =========================================================
   ROUTER
========================================================= */
const Router = (function(){
  function parse(){
    let hash = location.hash || "#/";
    const [pathPart, queryPart] = hash.slice(2).split("?");
    const segments = pathPart.split("/").filter(Boolean);
    const params = {};
    if(queryPart) new URLSearchParams(queryPart).forEach((v,k)=>params[k]=v);
    return {segments, params, raw:hash};
  }

  function handle(){
    const {segments, params} = parse();
    Chrome.render(location.hash||"#/");
    const [root, sub, sub2] = segments;

    if(!root) return pageLanding();
    switch(root){
      case "marketplace": return pageProductList("marketplace", null, params);
      case "categories": return pageCategories();
      case "category": return pageProductList("category", sub, params);
      case "product": return pageProductDetail(sub);
      case "creator": return pageCreatorProfile(sub);
      case "search": return pageProductList("search", null, params);
      case "wishlist": return pageWishlist();
      case "cart": return pageCart();
      case "checkout": return pageCheckout();
      case "success": return pageSuccess();
      case "dashboard": return pageDashboard(sub);
      case "seller": return pageSeller(sub);
      case "admin": return pageAdmin(sub);
      case "notifications": return pageNotifications();
      case "messages": return pageMessages();
      case "settings": return pageSettings();
      case "help": return pageHelp();
      case "faq": return pageFAQ();
      case "about": return pageAbout();
      case "contact": return pageContact();
      case "terms": return pageTerms();
      case "privacy": return pagePrivacy();
      default: return pageNotFound();
    }
  }

  function rerenderChrome(){ Chrome.render(location.hash||"#/"); }

  function init(){
    window.addEventListener("hashchange", handle);
    handle();
  }
  return {init, rerenderChrome};
})();

/* =========================================================
   BOOT
========================================================= */
ThemeManager.init();
Router.init();


})();
