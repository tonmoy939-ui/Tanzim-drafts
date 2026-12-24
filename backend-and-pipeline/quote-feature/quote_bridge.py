# Quote toggle bridge for the Hugeicons TSX board source (idempotent).
# Adds `quote` to per-card feedback, a "Quote" checkbox left of "Post on X" on cards
# whose slot CONTEXT has a verified xUrl, and makes Post on X append the post URL.
import sys
def apply(body: str) -> str:
    if 'hg-quote-toggle' in body:
        return body
    R = [
     ('type Fb={needsWork?:boolean;', 'type Fb={quote?:boolean;needsWork?:boolean;'),
     ('type Flag="copied"|"posted"|"hidden"|"gem"|"needsWork";', 'type Flag="copied"|"posted"|"hidden"|"gem"|"needsWork"|"quote";'),
     ('!e.gem&&!e.needsWork)delete n[id]', '!e.gem&&!e.needsWork&&!e.quote)delete n[id]'),
     ('!!o[k].needsWork,o[k].stars', '!!o[k].needsWork,!!o[k].quote,o[k].stars'),
     ('e.gem||e.needsWork)){m[k]={note:"",needsWork:e.needsWork,', 'e.gem||e.needsWork||e.quote)){m[k]={note:"",quote:e.quote,needsWork:e.needsWork,'),
     ('\nfunction cardsFor(', '\nconst QUOTE_RE=/^https:\\/\\/(x|twitter)\\.com\\/[A-Za-z0-9_]{1,15}\\/status\\/\\d+\\/?$/;\nconst quoteUrlOf=(id:string):string=>{const cx:any=(CONTEXT as any)[String(id).split("-")[0]];const u=cx&&cx.xUrl;return typeof u==="string"&&QUOTE_RE.test(u)?u:""};\nfunction cardsFor('),
     ('<div className="hg-card-footer"><a className="hg-post-link" href={c.url}',
      '<div className="hg-card-footer">{(()=>{const qu=quoteUrlOf(c.id),qo=!!qu&&!!fb[c.id]?.quote;return qu?<button type="button" className="hg-button hg-quote-toggle" role="checkbox" aria-checked={qo} aria-label="Quote this post" title={qo?"Quoting "+qu.replace("https://","")+" \\u00b7 click to post normally":"Quote this post"} onClick={()=>mark(c.id,"quote",!qo,(qo?"unquote ":"quote ")+c.label)}><span className="hg-quote-box" aria-hidden="true">{qo?"\\u2713":""}</span>Quote</button>:null})()}<a className="hg-post-link" href={(fb[c.id]?.quote&&quoteUrlOf(c.id))?c.url+encodeURIComponent("\\n\\n"+quoteUrlOf(c.id)):c.url}'),
     ('<Ico n="LinkSquare02"/></HgIcon>Post on X</a><button className="hg-button hg-copy-button" onClick={()=>copy(c)}>',
      '<Ico n="LinkSquare02"/></HgIcon>{(fb[c.id]?.quote&&quoteUrlOf(c.id))?"Quote on X":"Post on X"}</a><button className="hg-button hg-copy-button" onClick={()=>copy(c)}>'),
    ]
    missing = [a for a, _ in R if body.count(a) != 1]
    if missing:
        sys.stderr.write('WARNING: Quote toggle bridge anchors changed; board built WITHOUT the Quote toggle: %r\n' % [m[:60] for m in missing])
        return body
    for a, b in R:
        body = body.replace(a, b, 1)
    return body
