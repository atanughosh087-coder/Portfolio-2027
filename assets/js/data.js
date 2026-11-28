/* =====================================================================
   SITE CONTENT
   ---------------------------------------------------------------------
   This is the static fallback. When CMS_URL is set (see bottom), the
   shelf fetches Projects from Payload CMS at CMS_URL/api/projects and
   replaces PROJECTS with that data. Field names match the Payload
   "projects" collection in /cms/src/collections/Projects.ts.
   ===================================================================== */

/* Shelf order = `order` ascending. 1 sits at the front of the shelf.
   Flipkart is first because it is the current role; set the rest in
   chronological order (newest first) once the years are confirmed. */
window.PROJECTS = [
  { slug:'flipkart', name:'Flipkart', order:1, year:'Now', industry:'E-commerce',
    tags:['Visual design','Campaigns','Brand systems'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#2f5fbf', fg:'#f6efdc', motif:'rings', accent:'#2f5fbf' } },
  { slug:'acerpure', name:'Acerpure', order:2, year:'', industry:'Consumer Tech',
    tags:['Brand','Campaign visuals'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#3f7a55', fg:'#f6efdc', motif:'sun', accent:'#3f7a55' } },
  { slug:'jhulki', name:'Jhulki', order:3, year:'', industry:'Fashion · Gujarat',
    tags:['Landing page','Visual design'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#8a3a4a', fg:'#f6e6dc', motif:'arch', accent:'#8a3a4a' } },
  { slug:'pcpa', name:'PCPA', order:4, year:'', industry:'Public Affairs',
    tags:['Editorial','Social design'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#7d4528', fg:'#f6eee2', motif:'grid', accent:'#7d4528' } },
  { slug:'iicf', name:'IICF', order:5, year:'', industry:'Non-profit',
    tags:['Identity','Communication'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#e9e0c8', fg:'#2c5a3e', motif:'stripes', accent:'#2c5a3e' } },
  { slug:'nation-with-namo', name:'Nation with Namo', order:6, year:'', industry:'Campaign',
    tags:['Campaign visuals','Social'],
    summary:'Placeholder. One or two lines on what this chapter was about.',
    box:{ bg:'#c9652a', fg:'#fbf3e6', motif:'waves', accent:'#b4561e' } }
];

window.CONTACT = {
  email:'hello@yourdomain.com',            // TODO: real email
  linkedin:'https://www.linkedin.com/',    // TODO: profile URL
  instagram:'https://www.instagram.com/'   // TODO: profile URL
};

/* Payload CMS base URL, e.g. 'http://localhost:3000'. Empty = use the
   static data above. */
window.CMS_URL = '';
