import { readerStorageKey } from './journal.mjs';
import { opinionFill, opinionSource, opinionSummary, storyOpinion } from './story-opinions.mjs';

function currentVote(slug, read) {
  return read(`opinion:${slug}`, null) ?? (read(`liked:${slug}`, false) ? 'agree' : 'none');
}

export function updateOpinion(widget, slug, read) {
  const opinion = storyOpinion(slug, currentVote(slug, read));
  const summary = opinionSummary(opinion);
  const variant = widget.dataset.opinionVariant;
  const summaryLabel = widget.querySelector('[data-opinion-summary]');
  const meter = widget.querySelector('[data-opinion-meter]');
  const detailsId = `opinion-${variant}-${slug || 'current'}`;
  const details = widget.querySelector('[data-opinion-details]');

  if (widget.dataset.opinion !== slug) {
    details.hidden = true;
    meter.setAttribute('aria-expanded', 'false');
    delete meter.closest('[data-opinion-inspector]').dataset.pinned;
  }
  widget.dataset.opinion = slug;
  details.id = detailsId;
  meter.setAttribute('aria-controls', detailsId);
  meter.setAttribute('aria-label', `Reader opinion: ${summary}`);
  widget.querySelector('[data-opinion-mark]').style.setProperty('--opinion-fill', opinionFill(opinion, variant === 'article'));
  if (summaryLabel) summaryLabel.textContent = summary;
  const sampleLabel = widget.querySelector('[data-opinion-sample]');
  if (sampleLabel) sampleLabel.hidden = !opinion.sample;
  widget.querySelector('[data-agree-detail]').textContent = opinion.agree;
  widget.querySelector('[data-disagree-detail]').textContent = opinion.disagree;
  widget.querySelector('[data-opinion-source]').textContent = opinionSource(opinion);
}

export function setupOpinions({ read, store, asReader }) {
  function refresh() {
    for (const widget of document.querySelectorAll('[data-opinion]')) {
      updateOpinion(widget, widget.dataset.opinion, read);
    }
    for (const ballot of document.querySelectorAll('[data-opinion-ballot]')) {
      const vote = currentVote(ballot.dataset.opinionBallot, read);
      for (const button of ballot.querySelectorAll('[data-opinion-vote]')) {
        button.setAttribute('aria-pressed', String(button.dataset.opinionVote === vote));
      }
    }
  }

  function showBreakdown(inspector, open) {
    const details = inspector.querySelector('[data-opinion-details]');
    details.hidden = !open;
    inspector.querySelector('[data-opinion-meter]').setAttribute('aria-expanded', String(open));
    if (!open) {
      delete inspector.dataset.pinned;
      return;
    }
    const scroller = ['.quick-preview-panel', '.dashboard-feed', '.dashboard-workspace']
      .map(selector => inspector.closest(selector))
      .find(node => node && getComputedStyle(node).overflowY === 'auto');
    const bounds = scroller?.getBoundingClientRect() ?? { top: 0, bottom: document.documentElement.clientHeight };
    const anchor = inspector.getBoundingClientRect();
    const above = anchor.top - bounds.top;
    const below = bounds.bottom - anchor.bottom;
    details.dataset.side = above < details.offsetHeight + 6 && below > above ? 'below' : 'above';
  }

  function inspectorFor(target) {
    return target.closest('[data-opinion-inspector]');
  }

  function closeOtherBreakdowns(target) {
    for (const inspector of document.querySelectorAll('[data-opinion-inspector]')) {
      if (!inspector.contains(target)) showBreakdown(inspector, false);
    }
  }

  document.addEventListener('pointerover', event => {
    const meter = event.target.closest('[data-opinion-meter]');
    if (event.pointerType !== 'mouse' || !meter || meter.contains(event.relatedTarget)) return;
    closeOtherBreakdowns(meter);
    showBreakdown(inspectorFor(meter), true);
  });
  document.addEventListener('pointerout', event => {
    const inspector = inspectorFor(event.target);
    if (!inspector || inspector.dataset.pinned || inspector.contains(event.relatedTarget)) return;
    if (!inspector.contains(document.activeElement)) showBreakdown(inspector, false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.matches('[data-opinion-meter]')) return;
    closeOtherBreakdowns(event.target);
    showBreakdown(inspectorFor(event.target), true);
  });
  document.addEventListener('focusout', event => {
    const inspector = inspectorFor(event.target);
    if (inspector && !inspector.contains(event.relatedTarget) && !inspector.matches(':hover')) {
      showBreakdown(inspector, false);
    }
  });
  document.addEventListener('pointerdown', event => closeOtherBreakdowns(event.target));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const inspector of document.querySelectorAll('[data-opinion-inspector]')) {
      showBreakdown(inspector, false);
    }
  });
  document.addEventListener('click', event => {
    const meter = event.target.closest('[data-opinion-meter]');
    if (meter) {
      const inspector = inspectorFor(meter);
      if (inspector.dataset.pinned) showBreakdown(inspector, false);
      else {
        inspector.dataset.pinned = 'true';
        showBreakdown(inspector, true);
      }
      return;
    }

    const button = event.target.closest('[data-opinion-vote]');
    const slug = button?.closest('[data-opinion-ballot]')?.dataset.opinionBallot;
    if (!slug) return;
    asReader(() => {
      const vote = button.dataset.opinionVote;
      const next = currentVote(slug, read) === vote ? 'none' : vote;
      if (store(`opinion:${slug}`, next)) refresh();
    });
  });
  addEventListener('storage', event => {
    if (event.key?.startsWith(readerStorageKey('opinion:')) || event.key?.startsWith(readerStorageKey('liked:'))) refresh();
  });
  refresh();
}
