import assert from 'node:assert/strict';
import test from 'node:test';
import { viewer } from './viewer-harness.js';

test('actual End match handlers show a page dialog and send exactly one confirmed command', () => {
  const { element, sent, inputBlocks } = viewer();
  element('#end-match').onclick();
  assert.equal(element('#end-match-dialog').open, true);
  assert.deepEqual(inputBlocks, [true]);
  assert.equal(sent.length, 0);
  element('#end-match-confirm').onclick();
  assert.equal(element('#end-match-dialog').open, false);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].id, 'end-request');
  assert.equal(sent[0].type, 'end');
  assert.deepEqual(inputBlocks, [true, false]);
  assert.deepEqual(Object.keys(sent[0]).sort(), ['id', 'type']);
  assert.equal(element('#end-match').disabled, true);
  assert.equal(element('#end-match').textContent, 'Ending…');
  assert.equal(
    element('#command-status').textContent,
    'Ending match for everyone…',
  );
  element('#end-match-confirm').onclick();
  assert.equal(sent.length, 1);
});

test('cancel keeps watching without sending an end command', () => {
  const { element, sent } = viewer();
  element('#end-match').onclick();
  element('#end-match-cancel').onclick();
  assert.equal(element('#end-match-dialog').open, false);
  assert.equal(sent.length, 0);
});

test('losing control while confirmation is open closes it without ending the match', () => {
  const { element, sent, run } = viewer();
  element('#end-match').onclick();
  run('isController=false;enableControls();');
  assert.equal(element('#end-match-dialog').open, false);
  element('#end-match-confirm').onclick();
  assert.equal(sent.length, 0);
});

test('stale confirmation cannot end another replay session', () => {
  const { element, sent, run } = viewer();
  element('#end-match').onclick();
  run("state={...state,session_id:'match-two'};");
  element('#end-match-confirm').onclick();
  assert.equal(sent.length, 0);
});

test('Escape is left to the dialog rather than clearing a selected unit behind it', () => {
  const { element, sent, listeners, run } = viewer();
  run("state.inspection={selected_tag:'9007199254740993'};");
  element('#end-match').onclick();
  listeners.get('keydown')({
    key: 'Escape',
    target: { closest: () => null },
    preventDefault() {
      throw new Error('Must not prevent dialog cancellation');
    },
  });
  assert.equal(sent.length, 0);
});

test('disconnect closes an open end confirmation', () => {
  const { element, sent, run } = viewer();
  element('#end-match').onclick();
  run('socket.close=()=>{};stop();');
  assert.equal(element('#end-match-dialog').open, false);
  assert.equal(sent.length, 0);
});

test('older presented roles cannot revoke or restore current control-stream permissions', () => {
  const view = viewer();
  view.element('#end-match').onclick();
  view.run('showState({...state,is_controller:false,scene_available:true});');
  assert.equal(view.element('#end-match-dialog').open, true);
  assert.equal(view.element('#end-match').disabled, false);
  view.run(
    'updateRole({...state,is_controller:false,lobby:true});enableControls();',
  );
  assert.equal(view.element('#end-match-dialog').open, false);
  assert.equal(view.inputBlocks.at(-1), false);
  view.run('showState({...state,is_controller:true,scene_available:true});');
  assert.equal(view.element('#end-match').disabled, true);
  assert.equal(view.sent.length, 0);
});
