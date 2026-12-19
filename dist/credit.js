// The free-plan credit (S2-A3). One implementation for the CLI (bin/lissome.mjs) and the site (dist/pro.js), so they cannot drift.
// Pure: takes the export source, the format and {name, site, creditFormats, commentFormats} (from dist/tiers.json and dist/brand.json).
// html, embed, webflow: a small pill before </body> (or at the end of a fragment). module, react: a comment on the first line. Anything else is untouched.
// The pill is a link only when the brand has a site. It sits in a fixed corner, so it never moves the page; it carries its own background, so it reads on light and dark pages;
// it is static (nothing to animate), reachable by keyboard when it is a link, and hidden in print.
function creditSource(source,format,config){
 const name=String(config.name),text='Made with '+name,site=config.site
 const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
 if((config.creditFormats||[]).includes(format)){
  // Existing exports may carry either generation of the badge.
  if(/<(?:a|span)\b[^>]*\s(?:data-(?:forma|lissome)-credit(?=[\s=>])|class=["'](?:[^"']*\s)?(?:forma|lissome)-credit(?=[\s"']))/i.test(source))return source
  const tag=site?'a':'span',href=site?' href="'+attr(site)+'" rel="noopener"':''
  const css='.lissome-credit{position:fixed;left:12px;bottom:12px;z-index:5;padding:4px 10px;border-radius:99px;background:rgba(20,20,24,.78);color:#fff;font:500 12px/1.4 system-ui,sans-serif;text-decoration:none}'+
   '.lissome-credit:focus-visible{outline:2px solid #fff;outline-offset:0;box-shadow:0 0 0 4px #14141a}@media print{.lissome-credit{display:none}}'
  const badge='\n<!-- '+text+' (free plan). A Pro licence removes this credit. -->\n<style>'+css+'</style>\n<'+tag+' class="lissome-credit" data-lissome-credit'+href+'>'+attr(text)+'</'+tag+'>\n'
  const i=source.lastIndexOf('</body>')
  return i<0?source+badge:source.slice(0,i)+badge+source.slice(i)
 }
 if((config.commentFormats||[]).includes(format))return '// '+text+' (free plan). A Pro licence removes this note.\n'+source
 return source
}
// The same wording for places that draw it as plain text, such as the social card footer.
function creditText(config){return 'Made with '+String(config.name)}
if(typeof module!=='undefined'&&module.exports)module.exports={creditSource,creditText}
