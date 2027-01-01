import assert from 'node:assert/strict';
import test from 'node:test';
import { adaptScriptEvent } from '../src/framework/script-events.js';
import { VoiceStateTracker } from '../src/services/voice-states.js';

test('palco substitui apenas o canal sincronizado, preserva o bot e rejeita estados de outro servidor', () => {
  const states = new VoiceStateTracker();
  const raw = (user_id: string, channel_id = '20') => ({ user_id, channel_id, guild_id: '1' });
  states.syncGuild('1', [raw('9'), raw('2'), raw('3', '30')]);
  states.syncStage('1', '20', [raw('4'), { ...raw('5'), guild_id: '2' }, raw('6', '30')], '9');
  assert.deepEqual(states.channel('1', '20').map(v => v.userID), ['9', '4']);
  assert.equal(states.userChannel('1', '3'), '30');
  assert.equal(states.size, 3);
  states.syncStage('1', '20', [], '9');
  assert.equal(states.size, 2);
});

test('eventos de palco preservam canal e contexto sem divulgar sessões e conexões', () => {
  const stage = { guildId: '1', channelId: '20', topic: 'Hoje', client: { token: 'secret' } };
  const wire = { guild_id: '1', channel_id: '20', retry_after_ms: 100, token: 'secret' };
  const entry = { user_id: '7', session_id: 'secret', connection_id: 'secret' };
  for (const { event } of [
    adaptScriptEvent('stageInstanceUpdate', [null, stage]), adaptScriptEvent('stageInstanceCreate', [stage]),
    adaptScriptEvent('stageInstanceDelete', [stage]), adaptScriptEvent('stageCountsUpdate', [stage]),
    adaptScriptEvent('voiceJoinQueued', [wire]), adaptScriptEvent('stageVoiceStatesSync', [{ ...wire, voice_states: [entry] }]),
    adaptScriptEvent('stageAudienceListUpdate', [{ ...wire, ops: [{ op: 'SYNC', items: [entry] }] }]),
  ]) {
    assert.equal(event.guildID, '1');
    assert.equal(event.channelID, '20');
    assert.ok(Object.isFrozen(event.data));
    assert.doesNotMatch(JSON.stringify(event), /secret/);
  }
});
