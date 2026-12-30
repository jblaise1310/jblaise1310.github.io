/* Shared navigation for the Referral Management site.
   To add a page to the sidebar and the home page, add ONE line below. */
(function () {
  var SPECIALTIES = [   // [file name without .html, label]
    ['bh', 'Behavioral Health'],
    ['general-surgery', 'General Surgery'],
    ['neurology', 'Neurology'],
    ['oncology', 'Oncology'],
    ['orthopedics', 'Orthopedics'],
    ['pain', 'Pain Management'],
    ['pt-ot', 'PT / OT'],
    ['pulmonary', 'Pulmonary']
  ];
  var SPECIAL = [       // [file name without .html, label]
    ['va', 'VA Referrals'],
    ['workers-comp', 'Workers&rsquo; Comp']
  ];
  var WORKFLOWS = [     // [file, label]
    ['workflow.html', 'Workflow Overview'],
    ['inbound-referrals.html', 'Inbound Referrals'],
    ['external-referrals.html', 'External Referrals'],
    ['daily-fax-report.html', 'Daily Fax Report'],
    ['report-request.html', 'Report Request'],
    ['work-lists.html', 'Work Lists'],
    ['home-health.html', 'Home Health']
  ];
  var TRAINING = [      // [file, label]
    ['va-rfs-training/overview.html', 'VA RFS Training']
  ];
  var TRAINING_SUB = [  // sub-pages of the VA RFS module (not in the sidebar; search only)
    ['form-fields','Form Fields 1 to 22'],['field-18-justification','Field 18 Justification'],['supporting-documents','Supporting Documents'],['submission-followup','Submission and Follow-Up'],['checklist-errors','Checklist and Common Errors'],['sample-forms','Sample Forms'],['practice-check','Practice Check']
  ];
  var REFERENCE = [     // [file, label]
    ['outbound-worklist.html', 'Outbound Worklist'],
    ['autotext-library.html', 'AutoText Library'],
    ['job-aid.html', 'Job Aid']
  ];

  // Pages the home-page search reads. Built from the same lists, so a new page is searchable automatically.
  function plain(s) { return s.replace(/&rsquo;/g, '\u2019'); }
  window.SITE_PAGES = []
    .concat(SPECIALTIES.map(function (s) { return { href: 'specialties/' + s[0] + '.html', title: s[1], type: 'Specialty' }; }))
    .concat(SPECIAL.map(function (s) { return { href: 'special/' + s[0] + '.html', title: plain(s[1]), type: 'Special Processing' }; }))
    .concat(WORKFLOWS.map(function (r) { return { href: r[0], title: r[1], type: 'Workflow' }; }))
    .concat(TRAINING.map(function (r) { return { href: r[0], title: 'VA RFS Training: Overview', type: 'Training' }; }))
    .concat(TRAINING_SUB.map(function (r) { return { href: 'va-rfs-training/' + r[0] + '.html', title: 'VA RFS Training: ' + r[1], type: 'Training' }; }))
    .concat(REFERENCE.map(function (r) { return { href: r[0], title: r[1], type: 'Reference' }; }));

  var nav = document.getElementById('site-nav');
  if (!nav) return;
  var root = nav.getAttribute('data-root') || '';
  var here = location.pathname.split('/').pop() || 'index.html';

  function link(href, label, extraClass) {
    var file = href.split('/').pop();
    var cls = 'nav-link' + (extraClass ? ' ' + extraClass : '') + (file === here ? ' active' : '');
    return '<a class="' + cls + '" href="' + root + href + '">' + label + '</a>';
  }
  function section(label, items) {
    return '<div class="sidebar-section"><span class="sidebar-label">' + label + '</span>' + items.join('') + '</div>';
  }

  var html =
    section('Specialties', SPECIALTIES.map(function (s) {
      return link('specialties/' + s[0] + '.html', s[1]);
    })) + '<hr class="sidebar-divider" />' +
    section('Special Processing', SPECIAL.map(function (s) {
      return link('special/' + s[0] + '.html', s[1]);
    })) + '<hr class="sidebar-divider" />' +
    section('Workflow Guides', WORKFLOWS.map(function (r) { return link(r[0], r[1]); })) +
    '<hr class="sidebar-divider" />' +
    section('Training', TRAINING.map(function (r) { return link(r[0], r[1]); })) +
    '<hr class="sidebar-divider" />' +
    section('Reference', REFERENCE.map(function (r) { return link(r[0], r[1]); }));

  nav.insertAdjacentHTML('afterbegin', html);
  var pn = nav.querySelector('.page-nav');
  if (pn) pn.insertAdjacentHTML('beforebegin', '<hr class="sidebar-divider" />');

  // Home page quick links are built from the same lists (filled once the page has loaded)
  function fillQuickLinks() {
    var ql = document.getElementById('quick-links');
    if (!ql) return;
    ql.innerHTML = WORKFLOWS.concat(TRAINING, REFERENCE).map(function (r) {
      return '<a class="quick-link" href="' + root + r[0] + '">' + r[1] + '</a>';
    }).join('') +
    '<a class="quick-link" href="https://jblaise1310.github.io/rhc-today" target="_blank">RHC Today Home</a>';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillQuickLinks);
  else fillQuickLinks();
})();
