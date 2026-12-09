// UC7 – Moderatör rapor kuyruğu.

import { html, icons, timeAgo } from '../core/dom.js';
import { REPORT_REASONS, MOD_DECISIONS } from '../domain/trust.js';
import { labelOf } from '../domain/config.js';
import * as svc from '../services.js';
import { thumb, avatar, emptyState, showResult, confirmDialog } from './ui.js';

function targetInfo(report) {
  if (report.target.type === 'listing') {
    const listing = svc.getListing(report.target.id);
    const owner = svc.getUser(report.target.ownerId);
    return { media: thumb(listing), title: html`<a class="list-item__title" href="#/ilan/${listing.id}">${listing.title}</a>`, sub: `İlan · sahibi ${owner.name}` };
  }
  const user = svc.getUser(report.target.id);
  return { media: html`<div class="thumb">${avatar(user, 'avatar--lg')}</div>`, title: html`<span class="list-item__title">${user.name}</span>`, sub: `Profil · ${user.email}` };
}

function reportRow(report, open) {
  const t = targetInfo(report);
  const reporter = svc.getUser(report.reporterId);
  return html`
    <div class="report">
      ${t.media}
      <div>
        <div class="row row--between">
          <div>${t.title}<div class="small muted">${t.sub}</div></div>
          <span class="pill ${open ? 'pill--open' : 'pill--closed'}">${labelOf(REPORT_REASONS, report.reason)}</span>
        </div>
        ${report.note ? html`<div class="report__note">“${report.note}”</div>` : html`<div class="mt-8"></div>`}
        <div class="small muted">${reporter.name} bildirdi · ${timeAgo(report.createdAt)}</div>
        ${open ? html`
          <div class="actions-row mt-16">
            ${MOD_DECISIONS.filter((d) => report.target.type === 'listing' || d.id !== 'remove_listing').map((d) => html`
              <button class="btn ${d.id === 'dismiss' ? 'btn--secondary' : d.id === 'ban_user' ? 'btn--primary' : 'btn--dark'} btn--sm" data-report="${report.id}" data-decision="${d.id}">${d.label}</button>`)}
          </div>`
        : html`<div class="small mt-8"><b>Karar:</b> ${labelOf(MOD_DECISIONS, report.decision)} · ${timeAgo(report.decidedAt)}</div>`}
      </div>
    </div>`;
}

export function moderationView() {
  const open = svc.openReports();
  const closed = svc.closedReports();
  return {
    title: 'Moderasyon – Kampüs Pazarı',
    html: html`
      <div class="container">
        <header class="page-head">
          <p class="eyebrow">Moderasyon</p>
          <h1 class="title-xl">Rapor kuyruğu</h1>
          <p class="subhead">${open.length} açık rapor · ${closed.length} kapatılmış</p>
        </header>
        <div class="card-box">
          <div class="card-box__head"><h2 class="title-sm">Açık raporlar</h2></div>
          ${open.length ? open.map((r) => reportRow(r, true)) : emptyState(icons.check(44), 'Kuyruk boş', 'İncelenecek açık rapor yok.')}
        </div>
        ${closed.length ? html`
          <div class="card-box">
            <div class="card-box__head"><h2 class="title-sm">Kapatılan raporlar</h2></div>
            ${closed.map((r) => reportRow(r, false))}
          </div>` : ''}
        <div class="section--tight"></div>
      </div>`,
    mount(root) {
      root.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-decision]');
        if (!b) return;
        const decision = labelOf(MOD_DECISIONS, b.dataset.decision);
        const yes = await confirmDialog({ title: decision, text: 'Karar kaydedilecek, ilgili kişilere bildirim gidecek. Kapatılan rapor tekrar işlenemez.', confirmLabel: decision, danger: b.dataset.decision !== 'dismiss' });
        if (yes) showResult(await svc.decideReport(b.dataset.report, b.dataset.decision), 'Karar uygulandı.');
      });
    },
  };
}
