"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const SITE = 'agents-ia.pro';
const attempts = new Map();
function escape(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
async function provider(endpoint, method = 'GET', body) {
    for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch('https://api.resend.com' + endpoint, { method, headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000) });
        const data = await response.json().catch(() => ({}));
        if (response.status === 429 && attempt < 2) {
            await new Promise(resolve => setTimeout(resolve, 1100));
            continue;
        }
        return { status: response.status, data };
    }
    throw new Error('Provider unavailable');
}
async function POST(request) {
    const json = (data, status = 200) => Response.json(data, { status });
    const origin = request.headers.get('origin');
    if (origin && !['https://' + SITE, 'https://www.' + SITE, 'http://localhost:3100'].includes(origin))
        return json({ error: 'Origine refusée.' }, 403);
    if (!process.env.RESEND_API_KEY || !process.env.PORTFOLIO_FORM_FROM || !process.env.PORTFOLIO_FORM_TO)
        return json({ error: 'Le service d’envoi est temporairement indisponible.' }, 503);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const now = Date.now();
    const entry = attempts.get(ip);
    if (entry && now - entry.since < 60000 && entry.count >= 20)
        return json({ error: 'Veuillez patienter avant de réessayer.' }, 429);
    attempts.set(ip, entry && now - entry.since < 60000 ? { count: entry.count + 1, since: entry.since } : { count: 1, since: now });
    if (attempts.size > 2000)
        attempts.forEach((value, key) => { if (now - value.since > 60000)
            attempts.delete(key); });
    try {
        const body = await request.json();
        if (!body || typeof body !== 'object' || body._gotcha)
            return json({ error: 'Demande invalide.' }, 400);
        const email = String(body.email || '').trim().toLowerCase();
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return json({ error: 'Indiquez une adresse e-mail valide.' }, 400);
        const newsletter = body.type === 'newsletter' || body._form_type === 'newsletter';
        if (!newsletter && !String(body.message || body.name || body.firstName || body.address || '').trim())
            return json({ error: 'Complétez votre demande.' }, 400);
        let contactId;
        if (newsletter) {
            const segment = process.env.PORTFOLIO_NEWSLETTER_SEGMENT;
            if (!segment)
                return json({ error: 'L’inscription est temporairement indisponible.' }, 503);
            const existing = await provider('/contacts/' + encodeURIComponent(email));
            if (existing.status === 200) {
                if (existing.data.unsubscribed)
                    return json({ error: 'Cette adresse est désabonnée. Contactez-nous pour réactiver votre inscription.' }, 409);
                contactId = existing.data.id;
                const added = await provider('/contacts/' + contactId + '/segments/' + segment, 'POST');
                if (added.status >= 400)
                    throw new Error('Subscription rejected');
            }
            else if (existing.status === 404) {
                const created = await provider('/contacts', 'POST', { email, segments: [{ id: segment }] });
                if (created.status >= 400)
                    throw new Error('Subscription rejected');
                contactId = created.data.id;
            }
            else
                throw new Error('Subscription unavailable');
        }
        const fields = Object.entries(body).filter(([key]) => !['access_key', 'botcheck', '_gotcha'].includes(key)).slice(0, 30).map(([key, value]) => '<p><strong>' + escape(key) + ':</strong> ' + escape(String(value).slice(0, 5000)) + '</p>').join('');
        const subject = '[' + SITE + '] ' + (newsletter ? 'Newsletter' : 'Contact') + ' — ' + email;
        const from = process.env.PORTFOLIO_FORM_FROM;
        const sent = await provider('/emails/batch', 'POST', [
            { from, to: [process.env.PORTFOLIO_FORM_TO], reply_to: email, subject, html: '<h1>Nouvelle demande ' + escape(SITE) + '</h1>' + fields },
            { from, to: [email], subject: newsletter ? 'Votre inscription — ' + SITE : 'Votre demande a été reçue — ' + SITE, html: '<p>Bonjour,</p><p>' + (newsletter ? 'Votre inscription à la newsletter de ' + escape(SITE) + ' a été enregistrée.' : 'Votre demande auprès de ' + escape(SITE) + ' a bien été reçue. Notre équipe vous répondra par e-mail.') + '</p><p>Si vous n’êtes pas à l’origine de cette demande, répondez à cet e-mail.</p>', reply_to: process.env.PORTFOLIO_FORM_TO }
        ]);
        if (sent.status >= 400 || !sent.data.data?.length)
            throw new Error('Mail rejected');
        return json({ success: true, ok: true, ids: sent.data.data.map((x) => x.id), ...(contactId ? { contactId } : {}) });
    }
    catch {
        return json({ error: 'L’envoi n’a pas abouti. Vos informations sont conservées ; veuillez réessayer.' }, 502);
    }
}

module.exports=async(req,res)=>{if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});let body=req.body||{};if(typeof body==='string'){try{body=JSON.parse(body)}catch{return res.status(400).json({error:'Invalid JSON'})}}const response=await POST(new Request('https://agents-ia.pro/api/forms',{method:'POST',headers:{...req.headers,'Content-Type':'application/json'},body:JSON.stringify(body)}));return res.status(response.status).json(await response.json());};
