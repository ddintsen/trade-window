// Check Trade Window on Gno.land mainnet from your own terminal:
//   node scripts/check-mainnet.mjs
//
// It needs Node 18 or newer and a copy of this repository: nothing to install, no wallet, no key.
// It only reads, through the public RPC (or yours: --rpc https://your-node), and checks that
//   - the rooms and the board on mainnet are the code in gno/realms/tradewindow,
//   - in the first mainnet trade both sides had approved the same version of the offer,
//   - one transaction, the second approval, paid both of them, less the fee each had agreed to,
//   - the rooms contract kept nothing afterwards.
// Exit code: 0 every check passed, 1 a check failed, 2 mainnet could not be read.
import { readFileSync, readdirSync } from 'node:fs';

const ROOMS = 'gno.land/r/nym-tradewindow001/rooms';
const BOARD = 'gno.land/r/nym-tradewindow001/board';
const FOLDER = new URL('../gno/realms/tradewindow/', import.meta.url);
const FIRST_TRADE = { room: 1, block: 2350847 };
const flag = process.argv.indexOf('--rpc');
const RPC = flag > 0 ? process.argv[flag + 1] : 'https://rpc.gno.land';

const gnot = (ugnot) => `${Number(ugnot) / 1e6} GNOT`;
const short = (address) => `${address.slice(0, 6)}…${address.slice(-4)}`;
const minute = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

let passed = 0, failed = 0;
function check(ok, text) {
  if (ok) passed++; else failed++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${text}`);
}

async function getJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${new URL(url).host} answered HTTP ${response.status}`);
  return response.json();
}

async function query(path, data) {
  const quoted = (text) => encodeURIComponent(`"${text}"`);
  const answer = await getJSON(`${RPC}/abci_query?path=${quoted(path)}&data=${quoted(Buffer.from(data).toString('base64'))}`);
  const { Data, Error: refused } = answer.result.response.ResponseBase;
  if (refused) throw new Error(`mainnet refused ${path}: ${JSON.stringify(refused).slice(0, 200)}`);
  return Buffer.from(Data ?? '', 'base64').toString('utf8');
}

// vm/qeval answers ("…a JSON text, quoted…" string)
async function read(call) {
  const answer = await query('vm/qeval', call);
  return JSON.parse(JSON.parse(answer.slice(1, answer.lastIndexOf(' string)'))));
}

async function compareCode(path, folder) {
  const onChain = (await query('vm/qfile', path)).split('\n').filter((name) => name.endsWith('.gno')).sort();
  const here = readdirSync(new URL(`${folder}/`, FOLDER)).filter((name) => name.endsWith('.gno') && !name.endsWith('_test.gno')).sort();
  const different = [];
  for (const name of onChain.filter((file) => here.includes(file))) {
    const repository = readFileSync(new URL(`${folder}/${name}`, FOLDER), 'utf8').replaceAll('\r\n', '\n');
    if (await query('vm/qfile', `${path}/${name}`) !== repository) different.push(name);
  }
  check(onChain.join() === here.join() && !different.length, different.length
    ? `${folder}: different in ${different.join(', ')}`
    : `${folder}: ${onChain.length} files, the same as gno/realms/tradewindow/${folder}`);
}

async function main() {
  const { sync_info: tip, node_info: node } = (await getJSON(`${RPC}/status`)).result;
  if (node.network !== 'gnoland-1') throw new Error(`${RPC} serves ${node.network}, not gnoland-1`);
  console.log(`${node.network}, block ${tip.latest_block_height}, read from ${RPC}\n`);

  console.log(`Code of ${ROOMS.slice(0, ROOMS.lastIndexOf('/'))}`);
  await compareCode(ROOMS, 'rooms');
  await compareCode(BOARD, 'board');

  const { room: id, block } = FIRST_TRADE;
  const room = await read(`${ROOMS}.RoomJSON(${id})`);
  console.log(`\nRoom ${id}, the first trade on mainnet, ${room.status} ${minute(room.closedAt)}`);
  check(room.maker.locked === room.version && room.taker.locked === room.version,
    `both sides approved version ${room.version} of the offer, the last one`);

  // What each side put in, and what must reach the other one after the fee.
  const sent = (side) => Number(side.assets[0].amount);
  const after = (amount) => amount - Math.floor((amount * room.feeBps) / 10_000);
  const { results } = (await getJSON(`${RPC}/block_results?height=${block}`)).result;
  const trade = (results.deliver_tx ?? []).map((tx) => tx.ResponseBase.Events ?? [])
    .find((events) => events.some((event) => event.type === 'Settled' && event.pkg_path === ROOMS
      && event.attrs.some(({ key, value }) => key === 'id' && value === String(id)))) ?? [];
  const paid = (side, amount) => trade.some((event) => event['@type'] === '/bank.TransferEvent'
    && event.to === side.address && event.coins === `${amount}ugnot`);
  check(trade.some((event) => event.type === 'Locked') && paid(room.taker, after(sent(room.maker))) && paid(room.maker, after(sent(room.taker))),
    'one transaction took the second approval and paid both sides:');
  console.log(`          block ${block}, ${gnot(after(sent(room.maker)))} to ${short(room.taker.address)}`);
  console.log(`          and ${gnot(after(sent(room.taker)))} to ${short(room.maker.address)}, after a ${room.feeBps / 100}% fee each`);

  const stats = await read(`${ROOMS}.StatsJSON()`);
  console.log(`\nAll rooms: ${stats.rooms} opened, ${stats.settled} settled, ${stats.cancelled} cancelled`);
  const left = JSON.parse(await query(`bank/balances/${stats.address}`, '') || '""');
  if (stats.rooms === stats.settled + stats.cancelled) check(!left, `no room is open and the contract holds ${left || 'nothing'}`);
  else console.log(`        ${stats.rooms - stats.settled - stats.cancelled} still open; the contract holds ${left || 'nothing'}`);

  const listing = await read(`${BOARD}.ListingJSON(1)`);
  console.log(`\nBoard, listing 1 (${listing.open ? 'open' : 'closed'})\n        gives ${listing.give}\n        wants ${listing.want}`);

  console.log(failed ? `\n${failed} of ${passed + failed} checks failed.` : `\nAll ${passed} checks passed.`);
  process.exitCode = failed ? 1 : 0;
}

main().catch((error) => {
  console.error(`\nMainnet could not be read: ${error.message}`);
  process.exitCode = 2;
});
