/* AutoText library for Referral Management.
   Each template lives here ONCE. Pages show it with:
       <div class="autotext" data-id="REFWCDENIED"></div>
   The library page shows every template with:
       <div class="autotext-category" data-cat="provider"></div>
   In every template, an underscore (_) marks where to enter patient or referral information. */
(function () {
  var CATS = {
    sticky:   { title: 'Sticky Note Templates', blurb: 'Cerner AutoText may not work in the sticky-note field. Copy and paste these instead.' },
    provider: { title: 'Messages to Providers', blurb: 'Use when you need a decision, a document, or missing information from the ordering provider.' },
    carrier:  { title: 'Messages and Faxes to Carriers', blurb: 'Used when contacting an adjuster or carrier.' },
    comment:  { title: 'Referral Comments', blurb: 'Short notes to add to the referral so the next person knows what happened.' },
    status:   { title: 'Status and Documentation Notes', blurb: 'Structured notes that record authorization, destination, and hold information.' },
    script:   { title: 'Phone Scripts', blurb: 'Words to use when calling a facility or carrier.' }
  };

  var T = {
    STICKY_WC: { cat: 'sticky', code: '', title: 'Workers\u2019 compensation sticky note', body:
`WORKERS' COMPENSATION
Date of Injury: _
Body Part/Injury: _
Employer: _
Workers' Compensation Carrier: _
Claim Number: _
Case Number, if applicable: _
Adjuster: _
Phone: _
Fax: _
Email: _
Claim Status: _
Authorization Status: _
Special Instructions: _
Updated: _
Initials: _` },

    STICKY_VA: { cat: 'sticky', code: '', title: 'VA authorization sticky note', body:
`VA AUTHORIZATION
Medical Service: _
Diagnosis/Body Part: _
VA Authorization Number: _
Issued Date: _
Effective Date: _
Expiration Date: _
Authorized Visits: _
Authorized Facility: _
VA PCP: _
VA Location: _
Related Services Included: _
Restrictions/Notes: _
Updated: _
Initials: _` },

    REFURGCLARIFY: { cat: 'provider', code: '.REFURGCLARIFY', title: 'Urgent referral: confirm which documentation to send', body:
`Hello, _

RE: URGENT referral written _ | Medical Service: _

We are preparing this referral for processing. The referral appears to be related to _.

Please confirm whether the existing documentation dated _ should be sent with this referral or whether an additional office note will be completed.

Thank you,

_` },

    REFWCCLARIFY: { cat: 'provider', code: '.REFWCCLARIFY', title: 'Possible workers\u2019 compensation: ask the provider to confirm', body:
`Hello, _

RE: Referral written _ | Medical Service: _

The documentation indicates this referral may be related to a work injury dated _.

Please confirm whether this referral should be processed under workers' compensation.

If yes, please provide or confirm the claim information and any applicable authorization requirements.

Thank you,

_` },

    REFWCDENIED: { cat: 'provider', code: '.REFWCDENIED', title: 'Workers\u2019 compensation claim denied', body:
`Hello, _

RE: Referral written _ | Medical Service: _

The workers' compensation claim associated with this referral was denied.

Carrier: _
Claim Number: _
Date of Injury: _
Reason, if provided: _

The denial documentation has been scanned into the patient's chart.

The referral will need to be processed under active private insurance or as self-pay if the patient wishes to proceed.

Please respond if you recommend different next steps.

Thank you,

_` },

    REFWCFREQ: { cat: 'provider', code: '.REFWCFREQ', title: 'Workers\u2019 compensation: frequency and duration needed', body:
`Hello, _

RE: Workers' compensation referral written _ for _

The referral needs a specific frequency and duration before it can be submitted for authorization.

Please provide the recommended treatment frequency and duration.

Example: _ visits per week for _ weeks.

Thank you,

_` },

    REFWCFREQCLARIFY: { cat: 'provider', code: '.REFWCFREQCLARIFY', title: 'Workers\u2019 compensation: \u201Cat therapist discretion\u201D is not enough', body:
`Hello, _

RE: Workers' compensation referral written _ for _

Thank you for your response. The carrier requires a defined frequency and duration and may not accept an open-ended instruction such as "at therapist discretion."

Please provide the maximum recommended frequency and duration.

Example: _ visits per week for _ weeks.

Thank you,

_` },

    REFWCNEEDCONTACT: { cat: 'provider', code: '.REFWCNEEDCONTACT', title: 'Workers\u2019 compensation: adjuster fax or email needed', body:
`Hello, _

RE: Workers' compensation referral written _ for _

The chart contains partial workers' compensation information, but we do not have a verified fax number or email for the adjuster.

Available Information:
Carrier: _
Claim/Case Number: _
Date of Injury: _
Adjuster: _
Phone: _

Please provide the verified adjuster fax/email or advise who can assist with obtaining it.

Thank you,

_` },

    REFEDAUTH: { cat: 'provider', code: '.REFEDAUTH', title: 'ED-originated referral: authorization needed first', body:
`Hello, _

RE: Referral written _ | Medical Service: _

This referral originated from the ED and appears to require authorization through the patient's primary/managing provider before it can be sent to the requested service.

Please review and advise the appropriate next step.

Thank you,

_` },

    REFVANEEDAUTH: { cat: 'provider', code: '.REFVANEEDAUTH', title: 'VA: new or updated authorization needed', body:
`Hello, _

RE: Referral written _ | Medical Service: _

The patient has a VA authorization for _, but the current referral is for _.

The existing authorization does not appear to cover the requested service, diagnosis, or body part.

A new or updated VA authorization is needed before this referral can be sent.

Please advise how you would like us to proceed.

Thank you,

_` },

    REFVAFINAL: { cat: 'provider', code: '.REFVAFINAL', title: 'VA: final authorization not yet in the chart', body:
`Hello, _

RE: VA authorization for _

The chart currently contains a preliminary authorization dated _. The final authorization with the effective and expiration dates is not yet available.

Please send the final authorization when completed.

Thank you,

_` },

    REFDESTVERIFY: { cat: 'provider', code: '.REFDESTVERIFY', title: 'Destination could not be verified', body:
`Hello, _

RE: Referral written _ | Medical Service: _

The requested referral destination is listed as _, but we have been unable to verify the facility or referral fax number.

Please provide the facility's full name, location, phone number, or fax number, or advise of an alternate destination.

Thank you,

_` },

    REFAUTHDENIED: { cat: 'provider', code: '.REFAUTHDENIED', title: 'Authorization request denied', body:
`Hello, _

RE: Referral written _ | Medical Service: _

The authorization request was denied by _.

Reason: _
Reference/Claim Number: _

The denial documentation has been scanned into the chart.

Please advise whether you recommend an alternate service, appeal, alternate payer, self-pay, or other next steps.

Thank you,

_` },

    REFAUTHINFO: { cat: 'provider', code: '.REFAUTHINFO', title: 'Payer needs more clinical information', body:
`Hello, _

RE: Authorization request for _

_ is requesting additional clinical information before determining authorization.

Requested Information:
_

Please provide or complete the requested information so we can continue the authorization process.

Thank you,

_` },

    REFWCDENIALREASON: { cat: 'carrier', code: '.REFWCDENIALREASON', title: 'Ask the adjuster for the denial reason', body:
`Hello, _

We are following up regarding the workers' compensation claim below:

Patient: _
DOB: _
Date of Injury: _
Claim Number: _

The claim is showing as denied. Please provide the denial reason and any supporting documentation available.

Thank you,

_` },

    REFWCFAX: { cat: 'carrier', code: '.REFWCFAX', title: 'Workers\u2019 compensation authorization request (fax cover)', body:
`WORKERS' COMPENSATION AUTHORIZATION REQUEST

Patient: _
DOB: _
Date of Injury: _
Claim Number: _
Employer: _
Requested Service: _
Frequency/Duration: _
Ordering Provider: _

Documents Included:
_ Referral/Order
_ Office Note
_ Signed WC-164
_ Imaging/Testing
_ Other: _

Please send the authorization determination to:
Fax: _
Attention: _

Thank you,

_

Pagosa Springs Medical Center` },

    REFWCDENIEDCOMMENT: { cat: 'comment', code: '.REFWCDENIEDCOMMENT', title: 'Workers\u2019 compensation claim denied', body:
`Workers' compensation claim denied on _. Denial documentation scanned into chart. Ordering provider notified. Referral to proceed under _ rather than workers' compensation. _` },

    COMMENT_WCCONTACT: { cat: 'comment', code: '', title: 'Workers\u2019 compensation: waiting on verified adjuster contact', body:
`Workers' compensation referral pending verified adjuster fax/email. Available claim information reviewed. Do not send until destination is confirmed. _` },

    COMMENT_ED: { cat: 'comment', code: '', title: 'ED-originated referral held for clarification', body:
`Referral originated from the ED and may require follow-up through the patient's primary/managing provider before specialty authorization can be obtained. Referral held for clarification. _` },

    COMMENT_VA: { cat: 'comment', code: '', title: 'VA authorization reviewed and attached', body:
`Existing VA authorization reviewed. Authorization number _ includes _ visits for _ related to the authorized diagnosis/body part _. Authorization attached to referral. _` },

    COMMENT_VERIFY: { cat: 'comment', code: '', title: 'Referral fax verified', body:
`Referral fax verified with _ at _ on _. Verified fax number: _. _` },

    REFRETURNED: { cat: 'comment', code: '.REFRETURNED', title: 'Patient seen: documentation returned and referral completed', body:
`Patient seen on _. Completed provider note and relevant documentation sent to _ on _. Transmission status: _. Referral completed. _` },

    REFWCPENDING: { cat: 'status', code: '.REFWCPENDING', title: 'Workers\u2019 compensation authorization sent, pending', body:
`Workers' compensation authorization request sent to _ on _.
Carrier: _
Claim Number: _
Adjuster: _
Method: _
Fax/Email: _
Referral is pending authorization before it can be sent to _.` },

    REFVAAUTH: { cat: 'status', code: '.REFVAAUTH', title: 'VA authorization details for the referral', body:
`VA AUTHORIZATION
Authorization Number: _
Authorized Service: _
Diagnosis/Body Part: _
Effective Date: _
Expiration Date: _
Authorized Visits: _
Visits Remaining: _
Authorization document attached to referral.` },

    REFEXTDEST: { cat: 'status', code: '.REFEXTDEST', title: 'External miscellaneous destination', body:
`EXTERNAL MISCELLANEOUS DESTINATION
Facility: _
Phone: _
Verified Fax: _
Fax Verified By/Source: _
Date Verified: _
Relevant documents included: _` },

    REFAUTHPENDING: { cat: 'status', code: '.REFAUTHPENDING', title: 'Authorization submitted, pending', body:
`REFERRAL AUTHORIZATION STATUS
Payer/Carrier: _
Requested Service: _
Authorization Submitted: _
Method: _
Reference/Claim Number: _
Current Status: Pending
Follow-Up Date: _
Additional Information Needed: _
Assigned To: _` },

    REFAUTHAPPROVED: { cat: 'status', code: '.REFAUTHAPPROVED', title: 'Authorization approved', body:
`AUTHORIZATION APPROVED
Payer/Carrier: _
Authorization Number: _
Approved Service: _
Diagnosis/Body Part: _
Approved Visits: _
Effective Date: _
Expiration Date: _
Authorization attached to referral. Referral sent to _ on _.` },

    REFHOLDREVIEW: { cat: 'status', code: '.REFHOLDREVIEW', title: 'Referral held for review', body:
`REFERRAL HELD FOR REVIEW
Reason:
_
Current Status:
_
Information Reviewed:
_
Question/Assistance Needed:
_
Assigned To: _
Date: _` },

    SCRIPT_VERIFYFAX: { cat: 'script', code: '', title: 'Verify a referral fax number by phone', body:
`Hello, this is _ calling from Pagosa Springs Medical Center. We are preparing a referral for your facility and need to verify the correct fax number for new referrals to _. Could you please provide the appropriate referral fax number?` }
  };
  window.AUTOTEXT = T;
  var ORDER = ['sticky', 'provider', 'carrier', 'comment', 'status', 'script'];

  var css = [
    '.at-card{background:#fff;border:1px solid var(--border,#D5DDE2);border-radius:10px;margin:0 0 16px;overflow:hidden}',
    '.at-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 16px;background:var(--slate-light,#ECEFF1);border-bottom:1px solid var(--border,#D5DDE2);flex-wrap:wrap}',
    '.at-id{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}',
    '.at-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.8rem;font-weight:700;color:#fff;background:var(--navy,#0D2B45);padding:3px 9px;border-radius:5px}',
    '.at-code.none{background:var(--slate,#546E7A);font-family:inherit;font-weight:600}',
    '.at-title{font-size:.86rem;font-weight:600;color:var(--text,#1A2E3B)}',
    '.at-copy{font-family:inherit;font-size:.78rem;font-weight:600;color:var(--teal-dim,#01606D);background:#fff;border:1px solid var(--teal,#028090);border-radius:6px;padding:6px 14px;cursor:pointer}',
    '.at-copy:hover{background:var(--teal-light,#E1F5F7)}',
    '.at-copy.done{background:var(--teal,#028090);color:#fff}',
    '.at-body{margin:0;padding:16px 18px;white-space:pre-wrap;word-wrap:break-word;font-family:inherit;font-size:.84rem;line-height:1.65;color:var(--text-mid,#3D5363)}',
    '.at-body .blank{display:inline-block;min-width:1.1em;text-align:center;font-weight:700;color:var(--gold-dim,#A87C1E);background:var(--gold-light,#FDF6E3);border-bottom:2px solid var(--gold,#C9982A);border-radius:2px;margin:0 1px}',
    '.at-cat{margin:34px 0 6px}',
    '.at-cat h2{font-family:"DM Serif Display",serif;font-weight:400;font-size:1.35rem;color:var(--navy,#0D2B45)}',
    '.at-cat p{font-size:.84rem;color:var(--slate,#546E7A);margin:2px 0 14px}',
    '.at-card{scroll-margin-top:76px}.at-card:target{outline:2px solid var(--teal,#028090);outline-offset:2px}',
    '.at-hide{display:none}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function card(id, withId) {
    var t = T[id]; if (!t) return '<div class="at-card"><pre class="at-body">Missing template: ' + esc(id) + '</pre></div>';
    var code = t.code ? '<span class="at-code">' + esc(t.code) + '</span>'
                      : '<span class="at-code none">' + (t.cat === 'sticky' ? 'Copy and paste' : 'No shortcut yet') + '</span>';
    var shown = esc(t.body).replace(/_/g, '<span class="blank">_</span>');
    return '<div class="at-card"' + (withId ? ' id="at-' + id + '"' : '') + ' data-id="' + id + '" data-search="' + esc((t.code + ' ' + t.title + ' ' + t.body).toLowerCase()).replace(/"/g, '&quot;') + '">' +
      '<div class="at-head"><div class="at-id">' + code + '<span class="at-title">' + t.title + '</span></div>' +
      '<button type="button" class="at-copy" data-id="' + id + '">Copy</button></div>' +
      '<pre class="at-body">' + shown + '</pre></div>';
  }
  function copyText(text, btn) {
    function ok() { var old = btn.textContent; btn.textContent = 'Copied'; btn.classList.add('done');
      setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1400); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(ok, fallback); }
    else { fallback(); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} document.body.removeChild(ta); }
  }

  document.querySelectorAll('.autotext[data-id]').forEach(function (el) { el.innerHTML = card(el.getAttribute('data-id')); });
  document.querySelectorAll('.autotext-category[data-cat]').forEach(function (el) {
    var c = el.getAttribute('data-cat'); var meta = CATS[c];
    var ids = Object.keys(T).filter(function (k) { return T[k].cat === c; });
    el.innerHTML = '<div class="at-cat" id="cat-' + c + '"><h2>' + meta.title + ' <span style="font-size:.8rem;color:var(--slate,#546E7A);font-family:Inter,sans-serif">(' + ids.length + ')</span></h2><p>' + meta.blurb + '</p></div>' + ids.map(function (i) { return card(i, true); }).join('');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.at-copy'); if (!b) return;
    copyText(T[b.getAttribute('data-id')].body, b);
  });

  var q = document.getElementById('at-search');
  if (q) {
    var count = document.getElementById('at-count');
    q.addEventListener('input', function () {
      var term = q.value.trim().toLowerCase(), shown = 0, total = 0;
      document.querySelectorAll('.at-card').forEach(function (c) {
        total++; var hit = !term || c.getAttribute('data-search').indexOf(term) !== -1;
        c.classList.toggle('at-hide', !hit); if (hit) shown++;
      });
      document.querySelectorAll('.autotext-category').forEach(function (g) {
        var any = g.querySelector('.at-card:not(.at-hide)'); g.querySelector('.at-cat').classList.toggle('at-hide', !any);
      });
      if (count) count.textContent = shown + ' of ' + total + ' shown';
    });
    q.dispatchEvent(new Event('input'));
  }
})();
