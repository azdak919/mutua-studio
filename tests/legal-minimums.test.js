// SPDX-License-Identifier: AGPL-3.0-only
// Minimums légaux de la feuille : convocation, quorum, conseil, fondateurs.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../web/assets/governance/mutua-legal-minimums.js');

const ES = {
  general_meeting_notice_days: { value: 15, article: 'Art. 24.1' },
  board_min_seats: { value: 3, article: 'Art. 33' },
  single_administrator_max_members: { value: 9, article: 'Art. 32.1' },
  small_coop_board: { members_max: 3, seats: 2, article: 'Art. 33' },
};
const CT = {
  general_meeting_notice_days: { value: 15, article: 'Art. 44.1' },
  board_min_seats: { value: 3, article: 'Art. 55.2.b' },
  small_coop_board: { members_max: 2, seats: 2, article: 'Art. 55.2.b' },
};

test('convocation : jamais sous le minimum légal', () => {
  assert.deepStrictEqual(L.noticeDays(ES, 10), { days: 15, article: 'Art. 24.1' });
  assert.deepStrictEqual(L.noticeDays({}, 10), { days: 10, article: null });
  assert.strictEqual(L.noticeDays({ general_meeting_notice_days: { value: 5, article: 'x' } }, 10).days, 10);
});

test('quorum : plancher pour les petites coopératives', () => {
  assert.strictEqual(L.quorumFloor(3), 3);
  assert.strictEqual(L.quorumFloor(2), 2);
  assert.strictEqual(L.quorumFloor(10), 5);
  assert.strictEqual(L.quorumFloor(200), 3);
  assert.strictEqual(L.quorumFloor(0), 3);
});

test('conseil : au plus membres − 2, sinon administrateur unique ou minimum légal', () => {
  assert.deepStrictEqual(L.boardPlan(ES, 7, 5), { mode: 'board', seats: 5, article: null });
  assert.deepStrictEqual(L.boardPlan(ES, 5, 5), { mode: 'board', seats: 3, article: 'Art. 33' });
  assert.deepStrictEqual(L.boardPlan(ES, 4, 5), { mode: 'single', seats: 1, article: 'Art. 32.1' });
  assert.deepStrictEqual(L.boardPlan(CT, 3, 5), { mode: 'board', seats: 3, article: 'Art. 55.2.b' });
  assert.deepStrictEqual(L.boardPlan(CT, 2, 5), { mode: 'board', seats: 2, article: 'Art. 55.2.b' });
  assert.strictEqual(L.boardPlan(ES, 0, 5).seats, 5);
});

test('conseil : jamais sous le minimum légal (Texas ≥ 5, #241)', () => {
  const TX = { board_min_seats: { value: 5, article: 'Tex. Bus. Orgs. Code § 251.101(b)' } };
  assert.deepStrictEqual(L.boardPlan(TX, 7, 5), { mode: 'board', seats: 5, article: 'Tex. Bus. Orgs. Code § 251.101(b)' });
  assert.deepStrictEqual(L.boardPlan(TX, 5, 5), { mode: 'board', seats: 5, article: 'Tex. Bus. Orgs. Code § 251.101(b)' });
  assert.deepStrictEqual(L.boardPlan(TX, 3, 5), {
    mode: 'board',
    seats: 5,
    article: 'Tex. Bus. Orgs. Code § 251.101(b)',
    belowLegalMin: true,
    founders: 3,
    minSeats: 5,
  });
  assert.strictEqual(L.boardPlan(TX, 3, 3).seats, 5);
});

test('fondateurs : nom et parts souscrites', () => {
  assert.deepStrictEqual(L.parseFounders('Anna Puig; 2\nJordi Vila | 1\n\nMarta Soler, 3\nPau Roca'), [
    { name: 'Anna Puig', shares: 2 }, { name: 'Jordi Vila', shares: 1 },
    { name: 'Marta Soler', shares: 3 }, { name: 'Pau Roca', shares: null },
  ]);
});
