const SPREADSHEET_ID = '1-EfEndZ8sCO-AjKoDms8tmZpmFsWOqjvikAJWS2uX0g';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('D-IV Manajemen Perkantoran Digital')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getSpreadsheet_() {
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function normalizeKey_(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function detectLang_(text) {
  const s = ' ' + String(text || '').toLowerCase().replace(/[^a-z\s]/g, ' ') + ' ';
  const idWords = [' yang ', ' dan ', ' di ', ' ke ', ' dari ', ' untuk ', ' dengan ', ' pada ', ' dalam ', ' saya ', ' selama ', ' kuliah ', ' mahasiswa ', ' mata ', ' belajar ', ' karena ', ' tidak ', ' juga ', ' dapat ', ' menjadi ', ' sebagai ', ' ini ', ' itu ', ' atau ', ' oleh ', ' akan ', ' lebih ', ' sangat ', ' perkuliahan ', ' menurut ', ' prodi '];
  const enWords = [' the ', ' and ', ' of ', ' to ', ' in ', ' for ', ' with ', ' on ', ' my ', ' during ', ' as ', ' a ', ' an ', ' that ', ' this ', ' from ', ' by ', ' was ', ' were ', ' have ', ' has ', ' had ', ' through ', ' which ', ' their ', ' our ', ' program ', ' student ', ' experience ', ' projects ', ' skills ', ' university ', ' studies '];

  let idScore = 0;
  let enScore = 0;
  idWords.forEach(w => { if (s.includes(w)) idScore++; });
  enWords.forEach(w => { if (s.includes(w)) enScore++; });

  return enScore > idScore ? 'en' : 'id';
}

function parseSheet_(sheet) {
  if (!sheet) return { sheetName: '', headers: [], rows: [] };
  const values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) return { sheetName: sheet.getName(), headers: [], rows: [] };

  let headerIdx = 0;
  const nonEmpty0 = values[0].filter(v => String(v || '').trim() !== '').length;
  const nonEmpty1 = values[1] ? values[1].filter(v => String(v || '').trim() !== '').length : 0;
  if (nonEmpty0 <= 1 && nonEmpty1 >= 2 && values.length >= 3) {
    headerIdx = 1;
  }

  const rawHeaders = values[headerIdx].map(h => String(h || '').trim());
  const normHeaders = rawHeaders.map(h => normalizeKey_(h));
  const rows = [];

  for (let i = headerIdx + 1; i < values.length; i++) {
    const row = values[i];
    if (row.every(cell => String(cell || '').trim() === '')) continue;

    const raw = {};
    const norm = {};
    const cells = [];

    for (let c = 0; c < rawHeaders.length; c++) {
      const val = String(row[c] || '').trim();
      const rh = rawHeaders[c];
      const nh = normHeaders[c];
      if (rh) raw[rh] = val;
      if (nh && !(nh in norm && norm[nh] !== '')) norm[nh] = val;
      cells.push({ rawHeader: rh, normHeader: nh, val: val });
    }
    rows.push({ raw, norm, cells });
  }

  return { sheetName: sheet.getName(), headers: rawHeaders, rows };
}

function findSheet_(ss, candidates) {
  const sheets = ss.getSheets();
  const normCandidates = candidates.map(c => normalizeKey_(c));

  for (let c of normCandidates) {
    for (let s of sheets) {
      if (normalizeKey_(s.getName()) === c) return s;
    }
  }
  for (let c of normCandidates) {
    for (let s of sheets) {
      const sn = normalizeKey_(s.getName());
      if (sn && c && (sn.includes(c) || c.includes(sn))) return s;
    }
  }
  return null;
}

function readSheetSmart_(ss, candidates, excludeSheetNames) {
  const excluded = new Set((excludeSheetNames || []).filter(Boolean));
  const sheets = ss.getSheets().filter(s => !excluded.has(s.getName()));
  const normCandidates = candidates.map(c => normalizeKey_(c));
  const matched = [];
  const seen = new Set();

  for (let c of normCandidates) {
    for (let s of sheets) {
      const name = s.getName();
      if (!seen.has(name) && normalizeKey_(name) === c) {
        seen.add(name);
        matched.push(s);
      }
    }
  }
  for (let c of normCandidates) {
    for (let s of sheets) {
      const name = s.getName();
      const sn = normalizeKey_(name);
      if (!seen.has(name) && sn && c && (sn.includes(c) || c.includes(sn))) {
        seen.add(name);
        matched.push(s);
      }
    }
  }

  let fallback = { sheetName: '', headers: [], rows: [] };
  for (let s of matched) {
    const parsed = parseSheet_(s);
    if (parsed.rows.length > 0) return parsed;
    if (!fallback.sheetName) fallback = parsed;
  }
  return fallback;
}

function pick_(item, aliases) {
  for (let i = 0; i < aliases.length; i++) {
    const key = normalizeKey_(aliases[i]);
    if (key && item.norm[key] !== undefined && item.norm[key] !== '') {
      return item.norm[key];
    }
  }
  return '';
}

function textCells_(item, excludeVals) {
  const excluded = new Set((excludeVals || []).filter(Boolean));
  return item.cells
    .map(c => c.val)
    .filter(v => v && !excluded.has(v) && !/^https?:\/\//i.test(v) && !/^\d+$/.test(v));
}

function firstUrl_(item) {
  const hit = item.cells.find(c => /^https?:\/\//i.test(c.val));
  return hit ? hit.val : '';
}

function safeSection_(fn, errors, label) {
  try {
    return fn();
  } catch (e) {
    errors.push(label + ': ' + String(e && e.message ? e.message : e));
    return [];
  }
}

function translateStudentRoleEn_(roleId) {
  const s = String(roleId || '').trim();
  if (!s) return '';
  const m = s.match(/mahasiswa\s+semester\s+(\d+)\s*(.*)/i);
  if (m) {
    const sem = m[1];
    const prodi = /manajemen\s+perkantoran\s+digital/i.test(m[2])
      ? 'D-IV Digital Office Management'
      : m[2].trim();
    return 'Semester ' + sem + ' Student' + (prodi ? ' • ' + prodi : '');
  }
  return s;
}

function getAllWebsiteData() {
  const ss = getSpreadsheet_();
  const errors = [];

  const ignoredSheets = ss.getSheets()
    .map(s => s.getName())
    .filter(name => /^(pesan_masuk|pesan|kontak|inquiry|contact)$/i.test(normalizeKey_(name)));

  // 1. PROFIL
  const Profil = safeSection_(() => {
    const profilData = readSheetSmart_(ss, ['Profil', 'Profile', 'Tentang'], ignoredSheets);
    return profilData.rows.map((r, idx) => {
      const tabId = pick_(r, ['Tab_ID', 'Kategori_ID', 'Kategori_IN', 'Kategori', 'Judul_ID']);
      const tabEn = pick_(r, ['Tab_EN', 'Kategori_EN', 'Judul_EN']) || tabId;
      const judulId = pick_(r, ['Judul_ID', 'Judul_IN', 'Judul', 'Kategori_ID']) || tabId;
      const judulEn = pick_(r, ['Judul_EN', 'Judul']) || judulId;
      const isiId = pick_(r, ['Isi_ID', 'Isi_IN', 'Deskripsi_ID', 'Deskripsi_IN', 'Isi', 'Deskripsi']);
      const isiEn = pick_(r, ['Isi_EN', 'Deskripsi_EN']) || isiId;
      const extra = textCells_(r, [tabId, tabEn, judulId, judulEn, isiId, isiEn]);

      return {
        Kunci: pick_(r, ['Kunci', 'Kategori_ID', 'Tab_ID', 'Judul_ID']) || ('profil_' + idx),
        Tab_ID: tabId || extra[0] || ('Tab ' + (idx + 1)),
        Tab_EN: tabEn || extra[1] || tabId || ('Tab ' + (idx + 1)),
        Judul_ID: judulId || extra[0] || '',
        Judul_EN: judulEn || extra[1] || judulId || '',
        Isi_ID: isiId || extra[2] || extra[0] || '',
        Isi_EN: isiEn || extra[3] || isiId || ''
      };
    });
  }, errors, 'Profil');

  // 2. KURIKULUM
  const Kurikulum = safeSection_(() => {
    const kurData = readSheetSmart_(ss, ['Kurikulum', 'Curriculum', 'Mata Kuliah', 'Matkul'], ignoredSheets);
    return kurData.rows.map((r, idx) => {
      const mkId = pick_(r, ['Matkul_ID', 'Nama_MK_ID', 'Nama_MK_IN', 'Nama_MK', 'Matkul', 'Course_ID']);
      const mkEn = pick_(r, ['Matkul_EN', 'Nama_MK_EN', 'Course_EN']) || mkId;
      const isPrakId = /\(P\)\s*$/i.test(mkId);
      const isPrakEn = /\(P\)\s*$/i.test(mkEn);
      const semRaw = pick_(r, ['Semester', 'Sem']);
      const semNum = Number(String(semRaw).replace(/\D/g, '')) || 1;
      const sksNum = Number(String(pick_(r, ['SKS', 'Credits'])).replace(/\D/g, '')) || 0;

      return {
        Matkul_ID: mkId || ('MK_' + idx),
        Matkul_EN: mkEn,
        Semester: semNum,
        SKS: sksNum,
        Kategori_ID: pick_(r, ['Kategori_ID', 'Kategori_IN', 'Kategori', 'Jenis']) || (isPrakId ? 'Praktikum' : 'Teori'),
        Kategori_EN: pick_(r, ['Kategori_EN', 'Type']) || (isPrakEn ? 'Practicum' : 'Theory'),
        Kompetensi_ID: pick_(r, ['Kompetensi_ID', 'Kompetensi_IN', 'Kompetensi', 'Deskripsi_ID']),
        Kompetensi_EN: pick_(r, ['Kompetensi_EN', 'Competency_EN', 'Deskripsi_EN'])
      };
    });
  }, errors, 'Kurikulum');

  // 3. KARIER
  const Karier = safeSection_(() => {
    const karierData = readSheetSmart_(ss, ['Karier', 'Karir', 'Prospek Karier', 'Prospek Kerja', 'Profil Lulusan', 'Career', 'Careers'], ignoredSheets);
    return karierData.rows.map((r) => {
      let judulId = pick_(r, ['Judul_ID', 'Judul_IN', 'Profesi_ID', 'Profesi_IN', 'Posisi_ID', 'Posisi_IN', 'Karier_ID', 'Karir_ID', 'Nama_ID', 'Nama_IN', 'Role_ID', 'Judul', 'Profesi', 'Posisi', 'Karier', 'Karir', 'Nama']);
      let judulEn = pick_(r, ['Judul_EN', 'Profesi_EN', 'Posisi_EN', 'Karier_EN', 'Karir_EN', 'Nama_EN', 'Role_EN', 'Role']);
      let katId = pick_(r, ['Kategori_ID', 'Kategori_IN', 'Bidang_ID', 'Sektor_ID', 'Kategori', 'Bidang']);
      let katEn = pick_(r, ['Kategori_EN', 'Bidang_EN', 'Sektor_EN']);
      let deskId = pick_(r, ['Deskripsi_ID', 'Deskripsi_IN', 'Isi_ID', 'Isi_IN', 'Keterangan_ID', 'Tugas_ID', 'Deskripsi', 'Isi', 'Keterangan']);
      let deskEn = pick_(r, ['Deskripsi_EN', 'Isi_EN', 'Keterangan_EN', 'Tugas_EN']);
      let kompId = pick_(r, ['Kompetensi_ID', 'Kompetensi_IN', 'Keahlian_ID', 'Skill_ID', 'Kompetensi', 'Keahlian', 'Skill']);
      let kompEn = pick_(r, ['Kompetensi_EN', 'Keahlian_EN', 'Skill_EN']);

      const rem = textCells_(r, [judulId, judulEn, katId, katEn, deskId, deskEn, kompId, kompEn]);
      if (!judulId && rem.length) judulId = rem.shift();
      if (!judulEn) judulEn = judulId;
      if (!deskId && rem.length) deskId = rem.shift();
      if (!deskEn) deskEn = deskId;

      return {
        Judul: judulId,
        Judul_ID: judulId,
        Judul_EN: judulEn,
        Kategori_ID: katId,
        Kategori_EN: katEn || katId,
        Deskripsi_ID: deskId,
        Deskripsi_EN: deskEn,
        Kompetensi_ID: kompId,
        Kompetensi_EN: kompEn || kompId,
        Ikon: pick_(r, ['Ikon', 'Icon']) || 'briefcase'
      };
    });
  }, errors, 'Karier');

  // 4. FASILITAS
  const Fasilitas = safeSection_(() => {
    const fasData = readSheetSmart_(ss, ['Fasilitas', 'Facilities', 'Sarana'], ignoredSheets);
    return fasData.rows.map((r) => {
      let namaId = pick_(r, ['Nama_ID', 'Nama_IN', 'Judul_ID', 'Judul_IN', 'Fasilitas_ID', 'Nama', 'Judul', 'Fasilitas']);
      let namaEn = pick_(r, ['Nama_EN', 'Judul_EN', 'Fasilitas_EN']);
      let katId = pick_(r, ['Kategori_ID', 'Kategori_IN', 'Jenis_ID', 'Kategori', 'Jenis']);
      let katEn = pick_(r, ['Kategori_EN', 'Jenis_EN']);
      let deskId = pick_(r, ['Deskripsi_ID', 'Deskripsi_IN', 'Isi_ID', 'Isi_IN', 'Keterangan_ID', 'Deskripsi', 'Isi', 'Keterangan']);
      let deskEn = pick_(r, ['Deskripsi_EN', 'Isi_EN', 'Keterangan_EN']);

      const rem = textCells_(r, [namaId, namaEn, katId, katEn, deskId, deskEn]);
      if (!namaId && rem.length) namaId = rem.shift();
      if (!namaEn) namaEn = namaId;
      if (!deskId && rem.length) deskId = rem.shift();
      if (!deskEn) deskEn = deskId;

      return {
        Nama_ID: namaId,
        Nama_EN: namaEn,
        Kategori_ID: katId,
        Kategori_EN: katEn || katId,
        Deskripsi_ID: deskId,
        Deskripsi_EN: deskEn,
        Gambar: pick_(r, ['Gambar', 'Foto_URL', 'Foto', 'Image', 'Link', 'URL']) || firstUrl_(r),
        Ikon: pick_(r, ['Ikon', 'Icon']) || 'building-2'
      };
    });
  }, errors, 'Fasilitas');

  // 5. KEGIATAN / AKTIVITAS & JOURNEY
  const Aktivitas = safeSection_(() => {
    const aktData = readSheetSmart_(ss, [
      'Aktivitas Mahasiswa',
      'Aktivitas',
      'Kegiatan Mahasiswa',
      'Kegiatan',
      'Activity',
      'Activities',
      'Events'
    ], ignoredSheets);
    const journeyData = readSheetSmart_(ss, ['Journey', 'Learning Journey', 'Perjalanan Belajar'], ignoredSheets.concat([aktData.sheetName]));

    const mapRow = (r, idx, forceTipe) => {
      const rawTipe = forceTipe || pick_(r, ['Tipe', 'Type', 'Jenis_Konten']);
      const isJourney = /journey|perjalanan/i.test(rawTipe);
      let katId = pick_(r, ['Kategori_ID', 'Kategori_IN', 'Jenis_ID', 'Kategori', 'Jenis', 'Tag']);
      let katEn = pick_(r, ['Kategori_EN', 'Jenis_EN']);
      let tglId = pick_(r, ['Tanggal_ID', 'Tanggal_IN', 'Waktu_ID', 'Periode_ID', 'Tanggal', 'Waktu', 'Periode', 'Date']);
      let tglEn = pick_(r, ['Tanggal_EN', 'Waktu_EN', 'Periode_EN', 'Date_EN']);
      let judulId = pick_(r, ['Judul_ID', 'Judul_IN', 'Nama_Kegiatan_ID', 'Kegiatan_ID', 'Aktivitas_ID', 'Nama_ID', 'Judul', 'Nama_Kegiatan', 'Kegiatan', 'Aktivitas', 'Nama']);
      let judulEn = pick_(r, ['Judul_EN', 'Nama_Kegiatan_EN', 'Kegiatan_EN', 'Aktivitas_EN', 'Nama_EN']);
      let isiId = pick_(r, ['Isi_ID', 'Isi_IN', 'Deskripsi_ID', 'Deskripsi_IN', 'Keterangan_ID', 'Isi', 'Deskripsi', 'Keterangan']);
      let isiEn = pick_(r, ['Isi_EN', 'Deskripsi_EN', 'Keterangan_EN']);

      const rem = textCells_(r, [rawTipe, katId, katEn, tglId, tglEn, judulId, judulEn, isiId, isiEn]);
      if (!judulId && rem.length) judulId = rem.shift();
      if (!judulEn) judulEn = judulId;
      if (!isiId && rem.length) isiId = rem.shift();
      if (!isiEn) isiEn = isiId;

      return {
        Tipe: isJourney ? 'Journey' : 'Kegiatan',
        Urutan: Number(String(pick_(r, ['Urutan', 'No', 'Nomor', 'Step'])).replace(/\D/g, '')) || (idx + 1),
        Kategori_ID: katId,
        Kategori_EN: katEn || katId,
        Tanggal_ID: tglId,
        Tanggal_EN: tglEn || tglId,
        Judul_ID: judulId,
        Judul_EN: judulEn,
        Isi_ID: isiId,
        Isi_EN: isiEn,
        Dokumentasi: pick_(r, ['Dokumentasi', 'Foto_URL', 'Gambar', 'Foto', 'Image', 'Link', 'URL']) || firstUrl_(r),
        Ikon: pick_(r, ['Ikon', 'Icon']) || (isJourney ? 'compass' : 'calendar')
      };
    };

    const res = aktData.rows.map((r, i) => mapRow(r, i, ''));
    if (journeyData.rows.length) {
      res.push(...journeyData.rows.map((r, i) => mapRow(r, i, 'Journey')));
    }
    return res;
  }, errors, 'Aktivitas');

  // 6. FAQ (PERBAIKAN)
  const FAQ = safeSection_(() => {
    const parseFaqSheet_ = (sheet) => {
      if (!sheet) return { sheetName: '', headers: [], rows: [] };
      const values = sheet.getDataRange().getDisplayValues();
      if (values.length < 2) return { sheetName: sheet.getName(), headers: [], rows: [] };

      let headerIdx = -1;
      const maxScan = Math.min(values.length - 1, 10);
      for (let i = 0; i < maxScan; i++) {
        const normRow = values[i].map(v => normalizeKey_(v));
        const hasFaqHeader = normRow.some(h =>
          /^(q|a|q_id|q_in|q_en|a_id|a_in|a_en)$/.test(h) ||
          /(pertanyaan|jawaban|question|answer|tanya|jawab|faq)/.test(h)
        );
        if (hasFaqHeader) {
          headerIdx = i;
          break;
        }
      }
      if (headerIdx === -1) {
        for (let i = 0; i < maxScan; i++) {
          const nonEmpty = values[i].filter(v => String(v || '').trim() !== '').length;
          if (nonEmpty >= 2) {
            headerIdx = i;
            break;
          }
        }
      }
      if (headerIdx === -1) headerIdx = 0;

      const rawHeaders = values[headerIdx].map(h => String(h || '').trim());
      const normHeaders = rawHeaders.map(h => normalizeKey_(h));
      const rows = [];

      for (let i = headerIdx + 1; i < values.length; i++) {
        const row = values[i];
        if (row.every(cell => String(cell || '').trim() === '')) continue;

        const raw = {};
        const norm = {};
        const cells = [];
        for (let c = 0; c < rawHeaders.length; c++) {
          const val = String(row[c] || '').trim();
          const rh = rawHeaders[c];
          const nh = normHeaders[c];
          if (rh) raw[rh] = val;
          if (nh && !(nh in norm && norm[nh] !== '')) norm[nh] = val;
          cells.push({ rawHeader: rh, normHeader: nh, val: val });
        }
        rows.push({ raw, norm, cells });
      }
      return { sheetName: sheet.getName(), headers: rawHeaders, rows };
    };

    const faqCandidates = [
      'Pertanyaan yang Sering Diajukan',
      'FAQ',
      'F.A.Q',
      'FAQs',
      'Frequently Asked Questions',
      'Tanya Jawab',
      'Tanya & Jawab',
      'QnA',
      'Q&A',
      'Q & A',
      'Pertanyaan Umum',
      'Pertanyaan',
      'Questions'
    ];

    const ignoredSet = new Set(ignoredSheets);
    const allPublicSheets = ss.getSheets().filter(s => !ignoredSet.has(s.getName()));
    const normCandidates = faqCandidates.map(c => normalizeKey_(c));

    let faqData = { sheetName: '', headers: [], rows: [] };
    const matchedSheets = [];
    const seen = new Set();

    for (let c of normCandidates) {
      for (let s of allPublicSheets) {
        const name = s.getName();
        if (!seen.has(name) && normalizeKey_(name) === c) {
          seen.add(name);
          matchedSheets.push(s);
        }
      }
    }
    for (let c of normCandidates) {
      for (let s of allPublicSheets) {
        const name = s.getName();
        const sn = normalizeKey_(name);
        if (!seen.has(name) && sn && c && (sn.includes(c) || c.includes(sn))) {
          seen.add(name);
          matchedSheets.push(s);
        }
      }
    }

    for (let s of matchedSheets) {
      const parsed = parseFaqSheet_(s);
      if (parsed.rows.length > 0) {
        faqData = parsed;
        break;
      }
    }

    if (!faqData.rows.length) {
      for (let s of allPublicSheets) {
        if (seen.has(s.getName())) continue;
        const parsed = parseFaqSheet_(s);
        const nh = parsed.headers.map(h => normalizeKey_(h));
        const hasQ = nh.some(h => /^(q|q_id|q_in|q_en)$/.test(h) || /(pertanyaan|question|tanya)/.test(h));
        const hasA = nh.some(h => /^(a|a_id|a_in|a_en)$/.test(h) || /(jawaban|answer|jawab)/.test(h));
        if (hasQ && hasA && parsed.rows.length > 0) {
          faqData = parsed;
          break;
        }
      }
    }

    const pickByPattern_ = (r, regex) => {
      const hit = r.cells.find(c => c.val && regex.test(c.normHeader));
      return hit ? hit.val : '';
    };

    return faqData.rows.map((r) => {
      let qId = pick_(r, ['Q_ID', 'Q_IN', 'Pertanyaan_ID', 'Pertanyaan_IN', 'Pertanyaan_Indonesia', 'Tanya_ID', 'Tanya_IN', 'Soal_ID', 'Question_ID', 'Judul_ID', 'Q', 'Pertanyaan', 'Tanya', 'Soal', 'Question'])
        || pickByPattern_(r, /(pertanyaan|question|tanya).*(id|in|indo)/)
        || pickByPattern_(r, /^(q|pertanyaan|tanya|soal)$/);
      let qEn = pick_(r, ['Q_EN', 'Pertanyaan_EN', 'Pertanyaan_English', 'Pertanyaan_Inggris', 'Tanya_EN', 'Soal_EN', 'Question_EN', 'Judul_EN'])
        || pickByPattern_(r, /(pertanyaan|question|tanya).*(en|eng|inggris)/);
      let aId = pick_(r, ['A_ID', 'A_IN', 'Jawaban_ID', 'Jawaban_IN', 'Jawaban_Indonesia', 'Jawab_ID', 'Jawab_IN', 'Answer_ID', 'Isi_ID', 'Penjelasan_ID', 'A', 'Jawaban', 'Jawab', 'Answer', 'Isi'])
        || pickByPattern_(r, /(jawaban|answer|jawab).*(id|in|indo)/)
        || pickByPattern_(r, /^(a|jawaban|jawab|penjelasan)$/);
      let aEn = pick_(r, ['A_EN', 'Jawaban_EN', 'Jawaban_English', 'Jawaban_Inggris', 'Jawab_EN', 'Answer_EN', 'Isi_EN', 'Penjelasan_EN'])
        || pickByPattern_(r, /(jawaban|answer|jawab).*(en|eng|inggris)/);

      const rem = textCells_(r, [qId, qEn, aId, aEn]);
      const remId = [];
      const remEn = [];
      rem.forEach(txt => {
        if (detectLang_(txt) === 'en') remEn.push(txt);
        else remId.push(txt);
      });

      if (!qId && remId.length) qId = remId.shift();
      if (!aId && remId.length) aId = remId.shift();
      if (!qEn && remEn.length) qEn = remEn.shift();
      if (!aEn && remEn.length) aEn = remEn.shift();

      if (!qId && qEn) qId = qEn;
      if (!qEn) qEn = qId;
      if (!aId && aEn) aId = aEn;
      if (!aEn) aEn = aId;

      return {
        Q_ID: qId,
        Q_EN: qEn,
        A_ID: aId,
        A_EN: aEn
      };
    }).filter(item => item.Q_ID || item.Q_EN || item.A_ID || item.A_EN);
  }, errors, 'FAQ');

  // 7. PENDAFTARAN
  const Pendaftaran = safeSection_(() => {
    const pendData = readSheetSmart_(ss, ['Pendaftaran', 'Info Pendaftaran', 'Alur Pendaftaran', 'Admission', 'Admissions', 'PMB', 'PPMB'], ignoredSheets);
    return pendData.rows.map((r, idx) => {
      const urutanRaw = pick_(r, ['Urutan', 'No', 'Nomor', 'Step', 'Tahap_Ke']);
      const urutan = Number(String(urutanRaw).replace(/\D/g, '')) || (idx + 1);

      let langkahId = pick_(r, ['Langkah_ID', 'Langkah_IN', 'Tahap_ID', 'Tahap_IN', 'Alur_ID', 'Alur_IN', 'Judul_ID', 'Judul_IN', 'Nama_ID', 'Nama_IN', 'Step_ID', 'Stage_ID', 'Langkah', 'Tahap', 'Alur', 'Judul', 'Nama']);
      let langkahEn = pick_(r, ['Langkah_EN', 'Tahap_EN', 'Alur_EN', 'Judul_EN', 'Nama_EN', 'Step_EN', 'Stage_EN']);
      let detailId = pick_(r, ['Detail_ID', 'Detail_IN', 'Deskripsi_ID', 'Deskripsi_IN', 'Isi_ID', 'Isi_IN', 'Keterangan_ID', 'Keterangan_IN', 'Penjelasan_ID', 'Penjelasan_IN', 'Detail', 'Deskripsi', 'Isi', 'Keterangan', 'Penjelasan']);
      let detailEn = pick_(r, ['Detail_EN', 'Deskripsi_EN', 'Isi_EN', 'Keterangan_EN', 'Penjelasan_EN']);

      const rem = textCells_(r, [urutanRaw, langkahId, langkahEn, detailId, detailEn]);
      if (!langkahId && rem.length) langkahId = rem.shift();
      if (!langkahEn) langkahEn = langkahId;
      if (!detailId && rem.length) detailId = rem.shift();
      if (!detailEn) detailEn = detailId;

      return {
        Urutan: urutan,
        Langkah_ID: langkahId,
        Langkah_EN: langkahEn,
        Detail_ID: detailId,
        Detail_EN: detailEn,
        Link: pick_(r, ['Link', 'URL', 'Tautan', 'Portal', 'Website']) || firstUrl_(r)
      };
    });
  }, errors, 'Pendaftaran');

  // 8. CERITA MAHASISWA: PENGALAMAN BELAJAR, PRAKTIK/PROYEK & TESTIMONI MAHASISWA (IN/ID & EN)
  const Testimoni = safeSection_(() => {
    const expData = readSheetSmart_(ss, [
      'Pengalaman Belajar Mahasiswa',
      'Pengalaman Belajar',
      'Pengalaman Mahasiswa',
      'Cerita Mahasiswa',
      'Testimoni',
      'Testimoni Mahasiswa'
    ], ignoredSheets);

    const extraTestData = readSheetSmart_(ss, [
      'Testimoni',
      'Testimoni Mahasiswa',
      'Testimonial',
      'Testimonials'
    ], ignoredSheets.concat([expData.sheetName]));

    const mapStudentRow = (r) => {
      let nama = pick_(r, [
        'Nama', 'Nama_Mahasiswa', 'Nama_Alumni', 'Nama_Lengkap', 'Nama_ID', 'Nama_IN',
        'Penulis', 'Author', 'Mahasiswa', 'Alumni'
      ]);
      let peranId = pick_(r, [
        'Peran_ID', 'Peran_IN', 'Status_ID', 'Status_IN', 'Angkatan_ID', 'Angkatan_IN',
        'Prodi_ID', 'Prodi_IN', 'Semester_ID', 'Kelas_ID', 'Jabatan_ID', 'Posisi_ID',
        'Peran', 'Status', 'Angkatan', 'Prodi', 'Semester', 'Kelas', 'Jabatan', 'Posisi'
      ]);
      let peranEn = pick_(r, [
        'Peran_EN', 'Status_EN', 'Angkatan_EN', 'Prodi_EN', 'Semester_EN', 'Kelas_EN', 'Jabatan_EN', 'Posisi_EN'
      ]);
      let judulId = pick_(r, [
        'Judul_Project_ID', 'Judul_Proyek_ID', 'Judul_ID', 'Judul_IN', 'Topik_ID', 'Judul', 'Topik'
      ]);
      let judulEn = pick_(r, [
        'Judul_Project_EN', 'Judul_Proyek_EN', 'Judul_EN', 'Topik_EN'
      ]);
      let katId = pick_(r, ['Kategori_ID', 'Kategori_IN', 'Jenis_ID', 'Bidang_ID', 'Kategori', 'Jenis', 'Bidang']);
      let katEn = pick_(r, ['Kategori_EN', 'Jenis_EN', 'Bidang_EN']);
      let ketId = pick_(r, [
        'Keterangan_ID', 'Keterangan_IN', 'Instansi_ID', 'Mitra_ID', 'Perusahaan_ID', 'Waktu_ID', 'Tahun_ID',
        'Keterangan', 'Instansi', 'Mitra', 'Perusahaan', 'Waktu', 'Tahun'
      ]);
      let ketEn = pick_(r, [
        'Keterangan_EN', 'Instansi_EN', 'Mitra_EN', 'Perusahaan_EN', 'Waktu_EN', 'Tahun_EN'
      ]);

      let belajarId = pick_(r, [
        'Pengalaman_Belajar_ID', 'Pengalaman_Belajar_IN', 'Pengalaman_Belajar_Mahasiswa_ID',
        'Pengalaman_Belajar_Mahasiswa_IN', 'Belajar_ID', 'Belajar_IN',
        'Learning_Experience_ID', 'Cerita_Belajar_ID'
      ]);
      let belajarEn = pick_(r, [
        'Pengalaman_Belajar_EN', 'Pengalaman_Belajar_Mahasiswa_EN',
        'Belajar_EN', 'Learning_Experience_EN', 'Cerita_Belajar_EN'
      ]);

      let projectId = pick_(r, [
        'Pengalaman_Mengikuti_Praktik_Proyek_ID', 'Pengalaman_Mengikuti_Praktik_Proyek_IN',
        'Pengalaman_Mengikuti_Project_ID', 'Pengalaman_Mengikuti_Proyek_ID',
        'Pengalaman_Praktik_Proyek_ID', 'Pengalaman_Project_ID', 'Pengalaman_Proyek_ID',
        'Project_ID', 'Proyek_ID', 'Project_Experience_ID', 'Cerita_Project_ID'
      ]);
      let projectEn = pick_(r, [
        'Pengalaman_Mengikuti_Praktik_Proyek_EN',
        'Pengalaman_Mengikuti_Project_EN', 'Pengalaman_Mengikuti_Proyek_EN',
        'Pengalaman_Praktik_Proyek_EN', 'Pengalaman_Project_EN', 'Pengalaman_Proyek_EN',
        'Project_EN', 'Proyek_EN', 'Project_Experience_EN', 'Cerita_Project_EN'
      ]);

      let testimoniId = pick_(r, [
        'Testimoni_Mahasiswa_IN', 'Testimoni_Mahasiswa_ID', 'Testimoni_IN', 'Testimoni_ID',
        'Kutipan_ID', 'Kutipan_IN', 'Cerita_ID', 'Cerita_IN', 'Quote_ID', 'Story_ID'
      ]);
      let testimoniEn = pick_(r, [
        'Testimoni_Mahasiswa_EN', 'Testimoni_EN',
        'Kutipan_EN', 'Cerita_EN', 'Quote_EN', 'Story_EN'
      ]);

      const mapped = [
        nama, peranId, peranEn, judulId, judulEn, katId, katEn, ketId, ketEn,
        belajarId, belajarEn, projectId, projectEn, testimoniId, testimoniEn
      ];
      const rem = textCells_(r, mapped);
      if (!nama && rem.length) nama = rem.shift();
      if (!peranId && rem.length) peranId = rem.shift();

      const remId = [];
      const remEn = [];
      rem.forEach(txt => {
        if (detectLang_(txt) === 'en') remEn.push(txt);
        else remId.push(txt);
      });

      if (!belajarId && remId.length) belajarId = remId.shift();
      if (!projectId && remId.length) projectId = remId.shift();
      if (!testimoniId && remId.length) testimoniId = remId.shift();

      if (!belajarEn && remEn.length) belajarEn = remEn.shift();
      if (!projectEn && remEn.length) projectEn = remEn.shift();
      if (!testimoniEn && remEn.length) testimoniEn = remEn.shift();

      const hasAnyEn = Boolean(belajarEn || projectEn || testimoniEn);
      const finalBelajarEn = hasAnyEn ? belajarEn : belajarId;
      const finalProjectEn = hasAnyEn ? projectEn : projectId;
      const finalTestimoniEn = hasAnyEn ? testimoniEn : testimoniId;

      if (!peranEn) peranEn = translateStudentRoleEn_(peranId);
      if (!judulEn) judulEn = judulId;

      return {
        Kategori_ID: katId || 'Cerita Mahasiswa',
        Kategori_EN: katEn || 'Student Story',
        Judul_ID: judulId,
        Judul_EN: judulEn,
        Nama: nama,
        Peran_ID: peranId,
        Peran_EN: peranEn,
        Keterangan_ID: ketId,
        Keterangan_EN: ketEn || ketId,
        Belajar_ID: belajarId,
        Belajar_EN: finalBelajarEn,
        Project_ID: projectId,
        Project_EN: finalProjectEn,
        Testimoni_ID: testimoniId,
        Testimoni_EN: finalTestimoniEn,
        Dokumentasi: pick_(r, ['Dokumentasi', 'Foto_URL', 'Foto', 'Gambar', 'Image', 'Link', 'URL']) || firstUrl_(r)
      };
    };

    const out = [];
    expData.rows.forEach(r => out.push(mapStudentRow(r)));
    extraTestData.rows.forEach(r => out.push(mapStudentRow(r)));
    return out;
  }, errors, 'Testimoni');

  return {
    Profil,
    Kurikulum,
    Karier,
    Fasilitas,
    Aktivitas,
    Testimoni,
    FAQ,
    Pendaftaran,
    _sheets: ss.getSheets().map(s => s.getName()),
    _errors: errors
  };
}

function submitInquiry(payload) {
  try {
    const ss = getSpreadsheet_();
    let sheet = findSheet_(ss, ['Pesan_Masuk', 'Pesan', 'Kontak', 'Inquiry', 'Contact']);
    if (!sheet) {
      sheet = ss.insertSheet('Pesan_Masuk');
      sheet.appendRow(['Timestamp', 'Nama', 'Email', 'Telepon', 'Asal_Sekolah', 'Peran', 'Pesan']);
    }
    const ts = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
    sheet.appendRow([
      ts,
      String(payload.nama || '').trim(),
      String(payload.email || '').trim(),
      String(payload.telepon || '').trim(),
      String(payload.asal || '').trim(),
      String(payload.peran || '').trim(),
      String(payload.pesan || '').trim()
    ]);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}