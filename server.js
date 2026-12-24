const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
let DB = { orders: [], users: {} };
app.get('/', (req,res) => res.json({ status: 'KIYYNZ SERVER ON!', totalOrder: DB.orders.length }));
app.post('/order', (req,res) => {
  let { paket, namaBot, nomorBot, owners } = req.body;
  let order = { id: Date.now(), paket, namaBot, nomorBot, owners, status: 'OK', time: new Date().toISOString() };
  DB.orders.push(order); DB.users[nomorBot] = { paket, namaBot };
  return res.json({ success: true, order });
});
app.post('/pairing', async (req,res) => {
  try{
    const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
    const pino = require('pino');
    let { nomorBot } = req.body;
    let { state, saveCreds } = await useMultiFileAuthState('session-' + nomorBot);
    let sock = makeWASocket({ logger: pino({ level: 'silent' }), auth: state, printQRInTerminal: false });
    sock.ev.on('creds.update', saveCreds);
    if(!state.creds.registered){
      let code = await sock.requestPairingCode(nomorBot);
      return res.json({ success: true, code });
    } else { return res.json({ success: true, code: 'SUDAH-LOGIN' }); }
  } catch(e){ return res.json({ success: false, error: e.message }); }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('JALAN DI ' + PORT));
