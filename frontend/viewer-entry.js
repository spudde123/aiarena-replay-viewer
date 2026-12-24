/* Browser entry point for /watch/<id>, /clips/<id>, and direct viewer pages. */

import { TacticalView } from './tactical.js';
import { initViewer } from './ui/app.js';
import { createClipHistoryStore, createClipPlayer } from './ui/clips.js';
import { initInspector } from './ui/inspector.js';
import { initPanels } from './ui/panels.js';
import { TimelinePlayer } from './ui/timeline.js';

const tacticalView = new TacticalView();
const clipMatch = location.pathname.match(/^\/clips\/([A-Za-z0-9_-]{24})$/);
const clipPlayer = clipMatch
  ? createClipPlayer({ clipId: clipMatch[1], tacticalView })
  : null;
const timelinePlayer = clipPlayer ? null : new TimelinePlayer({ tacticalView });
const panels = initPanels({ tacticalView });
const inspector = initInspector({
  getProvider: () => clipPlayer || timelinePlayer,
});
const createdClips = createClipHistoryStore();

// Expose for debugging/devtools inspection without relying on globals internally.
window.TacticalView = tacticalView;

initViewer({
  tacticalView,
  timelinePlayer,
  clipPlayer,
  panels,
  inspector,
  createdClips,
});
