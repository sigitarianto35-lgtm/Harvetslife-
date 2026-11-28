const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { OAuth2Client } = require('google-auth-library');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);
const googleClient = new OAuth2Client();
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const PRODUCER_EMAIL = (process.env.PRODUCER_EMAIL || 'Sigitarianto35@gmail.com').trim().toLowerCase();
const MYSQL_URL = process.env.MYSQL_URL || '';
const SESSION_SECRET = process.env.SESSION_SECRET || '';
const playerAccountsEnabled = !!(MYSQL_URL && SESSION_SECRET.length >= 32);
let dbPool = null;
if (MYSQL_URL) dbPool = mysql.createPool(MYSQL_URL);
async function databaseSchemaReady() {
  if (!dbPool) return false;
  try {
    await dbPool.query('SELECT 1 FROM akun_pemain LIMIT 0');
    await dbPool.query('SELECT 1 FROM save_data_pemain LIMIT 0');
    return true;
  } catch (err) { console.error('Skema database HARVESTLIFE belum siap:', err.message); return false; }
}


function issuePlayerToken(account) {
  const payload = Buffer.from(JSON.stringify({ sub:account.id_akun, email:account.username, exp:Math.floor(Date.now()/1000)+7*24*60*60 })).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return payload + '.' + signature;
}
function readPlayerToken(token) {
  if (!playerAccountsEnabled || !token || token.length > 4096) return null;
  const parts = token.split('.'); if (parts.length !== 2) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(parts[0]).digest();
  let actual; try { actual = Buffer.from(parts[1], 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try { const p=JSON.parse(Buffer.from(parts[0], 'base64url').toString()); return p.exp > Math.floor(Date.now()/1000) ? p : null; } catch { return null; }
}
async function hashPlayerPassword(password) {
  const salt=crypto.randomBytes(16).toString('hex');
  const derived=await scrypt(password,salt,64);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}
async function checkPlayerPassword(password, stored) {
  const parts=String(stored||'').split('$'); if(parts.length!==3||parts[0]!=='scrypt') return false;
  try { const derived=await scrypt(password,parts[1],64); const expected=Buffer.from(parts[2],'hex'); return expected.length===derived.length && crypto.timingSafeEqual(derived,expected); } catch { return false; }
}
async function verifyPlayerToken(req,res,next) {
  const header=String(req.headers.authorization||'');
  const payload=readPlayerToken(header.startsWith('Bearer ')?header.slice(7):'');
  if(!payload) return res.status(401).json({message:'Sesi pemain tidak sah atau kedaluwarsa'});
  req.playerAccount=payload; next();
}
function requirePlayerDatabase(req,res,next) {
  if(!playerAccountsEnabled) return res.status(503).json({message:'Akun dan save online belum aktif. Atur MYSQL_URL dan SESSION_SECRET (minimal 32 karakter) pada server.'});
  if(!dbPool) return res.status(503).json({message:'Database belum terhubung'});
  databaseSchemaReady().then(ready=>ready?next():res.status(503).json({message:'Tabel database belum siap. Jalankan database/schema.sql terlebih dahulu.'})).catch(()=>res.status(503).json({message:'Database belum siap.'}));
}

async function verifyProducerToken(req, res, next) {
  if (!GOOGLE_CLIENT_ID) return res.status(503).json({ authorized:false, message:'Google OAuth belum dikonfigurasi' });
  const auth = String(req.headers.authorization || '');
  const credential = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!credential || credential.length > 10000) return res.status(401).json({ authorized:false, message:'Login produser diperlukan' });
  try {
    const ticket = await googleClient.verifyIdToken({ idToken:credential, audience:GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const email = String(payload?.email || '').toLowerCase();
    if (!payload?.email_verified || email !== PRODUCER_EMAIL) return res.status(403).json({ authorized:false, message:'Akses khusus produser' });
    req.producer = { email, name:'PAPAH DINO' };
    next();
  } catch (err) { return res.status(401).json({ authorized:false, message:'Token Google tidak sah atau kedaluwarsa' }); }
}

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.json({limit:'1mb'}));
app.get('/healthz',(req,res)=>res.status(200).json({service:'HARVESTLIFE',status:'alive'}));
app.get('/api/config',(req,res)=>res.json({googleClientId:GOOGLE_CLIENT_ID,databaseConfigured:!!dbPool,playerAccountsEnabled}));
app.get('/api/health', async (req,res)=>{
  let database='not_configured';
  if(dbPool){try{await dbPool.query('SELECT 1');database=await databaseSchemaReady()?'ready':'schema_missing';}catch(err){database='unavailable';}}
  const ready=!!(playerAccountsEnabled && database==='ready');
  res.status(ready?200:503).json({service:'HARVESTLIFE',status:ready?'ready':'configuration_required',database,playerAccountsEnabled,producerGoogleConfigured:!!GOOGLE_CLIENT_ID});
});
app.post('/api/producer/verify',async(req,res)=>{
  if(!GOOGLE_CLIENT_ID)return res.status(503).json({authorized:false,message:'Google OAuth belum dikonfigurasi'});
  const credential=String(req.body?.credential||'');
  if(!credential||credential.length>10000)return res.status(400).json({authorized:false,message:'Token tidak valid'});
  try{
    const ticket=await googleClient.verifyIdToken({idToken:credential,audience:GOOGLE_CLIENT_ID});
    const payload=ticket.getPayload();
    const email=String(payload?.email||'').toLowerCase();
    if(!payload?.email_verified||email!==PRODUCER_EMAIL)return res.status(403).json({authorized:false});
    return res.json({authorized:true,email,role:'producer',characterName:'PAPAH DINO'});
  }catch(err){return res.status(401).json({authorized:false,message:'Token Google tidak sah atau kedaluwarsa'});}
});

// Akun pemain dan save online. Password diproses di server dengan scrypt; tidak pernah dikirim ke konsol produser.
app.post('/api/account/register', requirePlayerDatabase, async (req,res) => {
  const email=String(req.body?.email||'').trim().toLowerCase();
  const password=String(req.body?.password||'');
  if(!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) return res.status(400).json({message:'Gunakan alamat Gmail yang valid.'});
  if(password.length<6 || password.length>128) return res.status(400).json({message:'Sandi game harus 6–128 karakter.'});
  try {
    const [existing]=await dbPool.query('SELECT id_akun FROM akun_pemain WHERE username=? LIMIT 1',[email]);
    if(existing.length) return res.status(409).json({message:'Akun sudah terdaftar. Silakan login.'});
    const passwordHash=await hashPlayerPassword(password);
    const placeholder='Pemain-'+crypto.randomUUID().slice(0,8);
    const [result]=await dbPool.query("INSERT INTO akun_pemain (username,password_hash,nama_karakter,gender,stamina,harvest_coin) VALUES (?,?,?,'PRIA',100,1000)",[email,passwordHash,placeholder]);
    const account={id_akun:result.insertId,username:email};
    return res.json({ok:true,token:issuePlayerToken(account),email,saveData:null});
  } catch(err) { return res.status(500).json({message:'Pendaftaran server gagal: '+err.message}); }
});
app.post('/api/account/login', requirePlayerDatabase, async (req,res) => {
  const email=String(req.body?.email||'').trim().toLowerCase();
  const password=String(req.body?.password||'');
  try {
    const [rows]=await dbPool.query('SELECT id_akun,username,password_hash FROM akun_pemain WHERE username=? LIMIT 1',[email]);
    if(!rows.length) return res.status(404).json({message:'Akun server belum ditemukan.'});
    if(!(await checkPlayerPassword(password,rows[0].password_hash))) return res.status(401).json({message:'Gmail atau sandi game salah.'});
    const account=rows[0];
    const [saves]=await dbPool.query('SELECT data_save FROM save_data_pemain WHERE id_akun=? LIMIT 1',[account.id_akun]);
    return res.json({ok:true,token:issuePlayerToken(account),email,saveData:saves.length?saves[0].data_save:null});
  } catch(err) { return res.status(500).json({message:'Login server gagal: '+err.message}); }
});
app.post('/api/game/save', requirePlayerDatabase, verifyPlayerToken, async (req,res) => {
  const save=req.body?.save;
  if(!save || typeof save!=='object' || Number(save.version)!==1) return res.status(400).json({message:'Format save tidak valid.'});
  const encoded=JSON.stringify(save);
  if(encoded.length>900000) return res.status(413).json({message:'Ukuran save terlalu besar.'});
  try {
    await dbPool.query(`INSERT INTO save_data_pemain (id_akun,data_save) VALUES (?,?)
      ON DUPLICATE KEY UPDATE data_save=VALUES(data_save),disimpan_pada=CURRENT_TIMESTAMP`,[req.playerAccount.sub,encoded]);
    const st=save.state||{};
    await dbPool.query('UPDATE akun_pemain SET stamina=?,harvest_coin=?,gender=?,terakhir_login=NOW() WHERE id_akun=?',[
      Math.max(0,Math.min(100,Number(st.stamina)||0)),Math.max(0,Number(st.coin)||0),st.gender==='WANITA'?'WANITA':'PRIA',req.playerAccount.sub
    ]);
    res.json({ok:true,savedAt:Date.now()});
  } catch(err) { res.status(500).json({message:'Save server gagal: '+err.message}); }
});

// Detail save hanya bisa dibaca produser yang token Google-nya valid.
app.get('/api/producer/players/:id/save', verifyProducerToken, async (req,res) => {
  if (!dbPool) return res.status(503).json({message:'Database belum terhubung'});
  try {
    if(!await databaseSchemaReady()) return res.status(503).json({message:'Tabel database belum siap. Jalankan database/schema.sql terlebih dahulu.'});
    const id=Number(req.params.id);
    if(!Number.isInteger(id)||id<1) return res.status(400).json({message:'ID pemain tidak valid'});
    const [rows]=await dbPool.query(`SELECT a.id_akun,COALESCE(JSON_UNQUOTE(JSON_EXTRACT(s.data_save, '$.state.nama')),a.nama_karakter) AS nama_karakter,s.data_save,s.disimpan_pada
      FROM akun_pemain a LEFT JOIN save_data_pemain s ON s.id_akun=a.id_akun WHERE a.id_akun=? LIMIT 1`,[id]);
    if(!rows.length) return res.status(404).json({message:'Pemain tidak ditemukan'});
    res.json({id:rows[0].id_akun,nama:rows[0].nama_karakter,disimpanPada:rows[0].disimpan_pada,save:rows[0].data_save||null,readOnly:true});
  } catch(err) { res.status(500).json({message:'Gagal membaca save pemain: '+err.message}); }
});

// Backup JSON read-only. Hanya produser terverifikasi; tidak pernah menyertakan hash/password.
app.get('/api/producer/backup', verifyProducerToken, async (req,res) => {
  if (!dbPool) return res.status(503).json({message:'Database belum terhubung'});
  try {
    if(!await databaseSchemaReady()) return res.status(503).json({message:'Tabel database belum siap. Jalankan database/schema.sql terlebih dahulu.'});
    const [rows]=await dbPool.query(`SELECT a.id_akun, a.nama_karakter, a.gender, a.harvest_coin,
      a.terakhir_login, s.data_save, s.disimpan_pada
      FROM akun_pemain a LEFT JOIN save_data_pemain s ON s.id_akun=a.id_akun
      ORDER BY a.id_akun ASC LIMIT 5000`);
    const playersBackup=rows.map(r=>({
      playerId:r.id_akun, characterName:r.nama_karakter, gender:r.gender,
      harvestCoin:Number(r.harvest_coin)||0, lastLogin:r.terakhir_login,
      savedAt:r.disimpan_pada, save:r.data_save||null
    }));
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Content-Disposition',`attachment; filename="harvestlife-backup-${new Date().toISOString().slice(0,10)}.json"`);
    res.json({format:'HARVESTLIFE_BACKUP_V1',createdAt:new Date().toISOString(),playerCount:playersBackup.length,players:playersBackup});
  } catch(err) { res.status(500).json({message:'Backup gagal dibuat'}); }
});

// Endpoint konsol produser: semua permintaan diverifikasi ulang di server.
app.get('/api/producer/players', verifyProducerToken, async (req,res) => {
  const online = [...players.values()].map(p => ({
    id:p.id, nama:p.nama, gender:p.gender, koin:p.koin, stamina:p.stamina,
    x:Math.round(p.x), z:Math.round(p.z), kavlingId:p.kavlingId || null, status:'ONLINE'
  }));
  let saved = [];
  let databaseConfigured = !!dbPool;
  let databaseMessage = dbPool ? 'Database terhubung; data save akan muncul setelah sistem akun dan sinkronisasi save server diaktifkan.' : 'Database MySQL belum dihubungkan. Save lokal pemain belum dapat dilihat dari perangkat produser.';
  if (dbPool) {
    try {
      if(!await databaseSchemaReady()) throw new Error('Tabel database belum siap. Jalankan database/schema.sql.');
      const [rows] = await dbPool.query(`SELECT a.id_akun, a.username, a.nama_karakter, a.gender,
        a.harvest_coin, a.kavling_id, a.terakhir_login, s.disimpan_pada,
        JSON_UNQUOTE(JSON_EXTRACT(s.data_save, '$.state.nama')) AS nama_dalam_save,
        JSON_EXTRACT(s.data_save, '$.farm.level') AS level_kebun,
        JSON_EXTRACT(s.data_save, '$.farm.totalHarvest') AS total_panen,
        JSON_LENGTH(s.data_save, '$.inventory') AS jumlah_slot_barang,
        JSON_LENGTH(s.data_save, '$.farm.plots') AS jumlah_petak,
        JSON_LENGTH(s.data_save, '$.npcState.houseFurniture') AS jumlah_furnitur
        FROM akun_pemain a LEFT JOIN save_data_pemain s ON s.id_akun=a.id_akun
        ORDER BY COALESCE(s.disimpan_pada,a.terakhir_login) DESC LIMIT 500`);
      saved = rows.map(r => ({
        id:r.id_akun, nama:r.nama_dalam_save || r.nama_karakter,
        gender:r.gender, koin:Number(r.harvest_coin)||0, kavlingId:r.kavling_id,
        levelKebun:r.level_kebun==null?null:Number(r.level_kebun), totalPanen:r.total_panen==null?null:Number(r.total_panen),
        jumlahSlotBarang:r.jumlah_slot_barang==null?0:Number(r.jumlah_slot_barang), jumlahPetak:r.jumlah_petak==null?0:Number(r.jumlah_petak), jumlahFurnitur:r.jumlah_furnitur==null?0:Number(r.jumlah_furnitur),
        terakhirLogin:r.terakhir_login, disimpanPada:r.disimpan_pada, punyaSave:!!r.disimpan_pada
      }));
      databaseMessage = 'Data database berhasil dibaca. Data yang belum tersinkron ke server tidak akan muncul di sini.';
    } catch (err) {
      databaseMessage = 'Database terdeteksi tetapi belum siap: ' + err.message;
    }
  }
  res.json({authorized:true,producer:req.producer.name,online,totalOnline:online.length,saved,databaseConfigured,databaseMessage,readOnly:true});
});
app.use(express.static(path.join(__dirname, '../public')));

const players = new Map();
const plots = new Map();
for (let i=1;i<=12;i++) {
  plots.set(`KAV-${i}`, {
    id:`KAV-${i}`, x:((i-1)%4)*14-210, z:Math.floor((i-1)/4)*16-210,
    occupied:false, owner:null, online:false
  });
}

io.on('connection', socket => {
  socket.on('masuk_dunia', profile => {
    const p = {
      id:socket.id, nama:String(profile.nama || 'Pemain').trim().slice(0,22) || 'Pemain', gender:profile.gender || 'PRIA',
      warnaBaju:profile.warnaBaju || '0x1976d2',
      stamina:Math.max(0,Math.min(100,Number(profile.stamina)||100)), airGembor:15, koin:Math.max(0,Number(profile.koin)||1000), x:-180, y:0, z:-150, kavlingId:null
    };
    players.set(socket.id,p);
    socket.emit('inisialisasi_dunia', {
      pemainLain:[...players.values()].filter(p=>p.id!==socket.id),
      kavling:[...plots.values()],
      tanggalHariIni:new Intl.DateTimeFormat('id-ID',{dateStyle:'full',timeZone:'Asia/Jakarta'}).format(new Date())
    });
    socket.broadcast.emit('pemain_baru',p);
  });

  socket.on('status_pemain', status => {
    const p=players.get(socket.id); if(!p || !status) return;
    p.koin=Math.max(0,Math.min(999999999,Number(status.koin)||0));
    p.stamina=Math.max(0,Math.min(100,Number(status.stamina)||0));
  });

  socket.on('gerak', pos => {
    const p=players.get(socket.id);
    if(!p) return;
    p.x=Math.max(-300,Math.min(300,Number(pos.x)||0));
    p.y=Number(pos.y)||0;
    p.z=Math.max(-300,Math.min(300,Number(pos.z)||0));
    socket.broadcast.emit('update_posisi',p);
  });

  socket.on('bangun_rumah', id => {
    const p=players.get(socket.id), k=plots.get(id);
    if(!p || !k || k.occupied) return;
    k.occupied=true; k.owner=socket.id; k.online=true; p.kavlingId=id;
    io.emit('update_kavling',[...plots.values()]);
  });

  socket.on('karakter_meninggal',()=>{
    const p=players.get(socket.id);
    if(!p) return;
    if(p.kavlingId){
      const k=plots.get(p.kavlingId);
      if(k){k.occupied=false;k.owner=null;k.online=false;}
    }
    io.emit('update_kavling',[...plots.values()]);
  });

  socket.on('kirim_chat', pesan=>{
    const p=players.get(socket.id);
    if(p && String(pesan).trim()) io.emit('terima_chat',{id:socket.id,nama:p.nama,pesan:String(pesan).slice(0,160)});
  });

  socket.on('disconnect',()=>{
    const p=players.get(socket.id);
    if(p?.kavlingId){
      const k=plots.get(p.kavlingId);
      if(k) k.online=false;
      io.emit('update_kavling',[...plots.values()]);
    }
    players.delete(socket.id);
    io.emit('pemain_keluar',socket.id);
  });
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`HARVESTLIFE aktif pada port ${PORT}`));
