/** D-IV Manajemen Perkantoran Digital (MPD) - Fakultas Vokasi UNAIR
 *  Jalankan setupDatabase() sekali dari editor, lalu Deploy > Web app. */
const TZ = 'Asia/Jakarta';
const CONTENT = ['Profil', 'Kurikulum', 'Karier', 'Fasilitas', 'Aktivitas', 'Testimoni', 'FAQ', 'Pendaftaran'];
const CAT = { D: ['Kompetensi Dasar', 'Core Foundation'], T: ['Kompetensi Teknis', 'Technical Skills'], P: ['Praktik Industri', 'Industry Practice'], M: ['Manajerial', 'Managerial'] };

function doGet() {
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('D-IV Manajemen Perkantoran Digital - UNAIR')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function seed_() {
  const kur = [
    [1, 'D', 'Pengantar Manajemen Perkantoran', 'Introduction to Office Management', 3], [1, 'T', 'Aplikasi Perkantoran Digital', 'Digital Office Applications', 3], [1, 'D', 'Bahasa Inggris Profesional', 'Professional English', 2],
    [2, 'D', 'Komunikasi Bisnis', 'Business Communication', 3], [2, 'T', 'Kearsipan Digital', 'Digital Records Management', 3], [2, 'T', 'Pengolahan Data Spreadsheet', 'Spreadsheet Data Processing', 3],
    [3, 'M', 'Administrasi Sumber Daya Manusia', 'Human Resource Administration', 3], [3, 'T', 'Otomasi Alur Kerja', 'Workflow Automation', 3], [3, 'D', 'Etika & Profesionalisme Kerja', 'Work Ethics & Professionalism', 2],
    [4, 'M', 'Manajemen Kesekretariatan Eksekutif', 'Executive Secretarial Management', 3], [4, 'T', 'Basis Data untuk Administrasi', 'Databases for Administration', 3], [4, 'P', 'Praktikum Kantor Simulasi', 'Mock Office Practicum', 3],
    [5, 'M', 'Manajemen Acara & Protokol', 'Event & Protocol Management', 3], [5, 'T', 'Analitik & Visualisasi Data Bisnis', 'Business Data Analytics & Visualization', 3], [5, 'P', 'Proyek Digitalisasi Layanan', 'Service Digitalization Project', 3],
    [6, 'M', 'Manajemen Proyek Perkantoran', 'Office Project Management', 3], [6, 'T', 'Keamanan Informasi Perkantoran', 'Office Information Security', 3], [6, 'P', 'Praktik Kerja Terintegrasi', 'Integrated Work Practice', 4],
    [7, 'P', 'Magang Industri', 'Industry Internship', 12], [7, 'P', 'Laporan & Presentasi Magang', 'Internship Report & Presentation', 2],
    [8, 'P', 'Proyek Akhir Terapan', 'Applied Final Project', 6], [8, 'M', 'Kewirausahaan Digital', 'Digital Entrepreneurship', 2]
  ].map(r => [r[0], r[1], r[2], r[3], r[4], CAT[r[1]][0], CAT[r[1]][1]]);

  return {
    Profil: { h: ['Kunci', 'Judul_ID', 'Judul_EN', 'Isi_ID', 'Isi_EN'], r: [
      ['overview', 'Gambaran Umum', 'Overview', 'D-IV Manajemen Perkantoran Digital (MPD) adalah program pendidikan vokasi di Fakultas Vokasi UNAIR yang menyiapkan tenaga profesional administrasi dan manajemen perkantoran berbasis teknologi digital.', 'The D-IV Digital Office Management (MPD) program at UNAIR Faculty of Vocational Studies prepares professionals in technology-driven office administration and management.'],
      ['visimisi', 'Visi & Misi', 'Vision & Mission', 'Menjadi program studi vokasi yang unggul dalam manajemen perkantoran digital.|Menyelenggarakan pembelajaran berbasis praktik dan kebutuhan industri.|Mengembangkan kemitraan dengan dunia usaha dan dunia industri.', 'To be an excellent vocational program in digital office management.|To deliver practice-based learning aligned with industry needs.|To develop partnerships with business and industry.'],
      ['tujuan', 'Tujuan Pendidikan', 'Educational Objectives', 'Menghasilkan lulusan yang terampil mengelola administrasi digital.|Membentuk komunikasi profesional dan etika kerja yang kuat.|Menyiapkan lulusan adaptif terhadap perubahan teknologi perkantoran.', 'Produce graduates skilled in digital administration.|Build strong professional communication and work ethics.|Prepare graduates who adapt to changing office technology.'],
      ['karakter', 'Karakteristik Pendidikan Vokasi', 'Vocational Education Characteristics', 'Pembelajaran dominan praktik: praktikum, studi kasus, proyek, magang industri, dan proyek akhir terapan.|Penguatan kompetensi kerja yang dapat langsung diterapkan.', 'Practice-dominant learning: practicums, case studies, projects, industry internship, and an applied final project.|Strengthening job-ready competencies that apply directly at work.'],
      ['mengapa', 'Mengapa Memilih D4 MPD UNAIR?', 'Why Choose D4 MPD UNAIR?', 'Belajar di lingkungan perguruan tinggi negeri.|Kurikulum yang memadukan manajemen perkantoran dan teknologi digital.|Pengalaman magang dan proyek nyata sebelum lulus.', 'Study in a public university environment.|A curriculum blending office management and digital technology.|Internship and real projects before graduation.']
    ] },
    Kurikulum: { h: ['Semester', 'Kode', 'Matkul_ID', 'Matkul_EN', 'SKS', 'Kategori_ID', 'Kategori_EN'], r: kur },
    Karier: { h: ['Judul', 'Deskripsi_ID', 'Deskripsi_EN', 'Kompetensi_ID', 'Kompetensi_EN', 'Ikon'], r: [
      ['Digital Office Manager', 'Mengelola operasional kantor berbasis sistem digital.', 'Manages office operations through digital systems.', 'Manajemen operasional, Koordinasi tim, Sistem digital', 'Operations management, Team coordination, Digital systems', 'briefcase'],
      ['Office Administration Specialist', 'Menangani administrasi, dokumen, dan layanan internal.', 'Handles administration, documents, and internal services.', 'Administrasi, Kearsipan, Spreadsheet', 'Administration, Records, Spreadsheets', 'clipboard-list'],
      ['Executive Assistant', 'Mendukung pimpinan: jadwal, korespondensi, dan acara.', 'Supports executives: scheduling, correspondence, and events.', 'Komunikasi, Penjadwalan, Protokol', 'Communication, Scheduling, Protocol', 'user-check'],
      ['Human Resource Administration', 'Mengelola data dan administrasi kepegawaian.', 'Manages employee data and HR administration.', 'Data pegawai, Dokumentasi, Etika kerja', 'Employee data, Documentation, Work ethics', 'users'],
      ['Digital Business Support', 'Mendukung proses bisnis dan layanan pelanggan digital.', 'Supports digital business processes and customer service.', 'Layanan digital, Analitik dasar, Otomasi', 'Digital service, Basic analytics, Automation', 'laptop'],
      ['Digital Records & Archive Specialist', 'Mengelola arsip elektronik dan keamanan dokumen.', 'Manages electronic archives and document security.', 'Arsip digital, Keamanan informasi, Metadata', 'Digital archiving, Information security, Metadata', 'archive'],
      ['Event & Corporate Communication Coordinator', 'Mengoordinasikan acara dan komunikasi internal organisasi.', 'Coordinates events and internal organizational communication.', 'Manajemen acara, Penulisan bisnis, Relasi', 'Event management, Business writing, Relations', 'megaphone'],
      ['Office Workflow & Automation Analyst', 'Menganalisis dan mengotomasi alur kerja perkantoran.', 'Analyzes and automates office workflows.', 'Analisis proses, Otomasi, Visualisasi data', 'Process analysis, Automation, Data visualization', 'workflow']
    ] },
    Fasilitas: { h: ['Nama_ID', 'Nama_EN', 'Deskripsi_ID', 'Deskripsi_EN', 'Ikon', 'Gambar'], r: [
      ['Laboratorium Komputer', 'Computer Laboratory', 'Gambaran ruang praktikum aplikasi perkantoran dan data.', 'Concept of a practicum space for office and data applications.', 'monitor', ''],
      ['Kantor Simulasi', 'Mock Office', 'Gambaran ruang simulasi kerja kesekretariatan dan administrasi.', 'Concept of a work simulation space for secretarial and administration tasks.', 'building-2', ''],
      ['Ruang Kolaborasi', 'Collaboration Space', 'Gambaran ruang diskusi dan kerja proyek kelompok.', 'Concept of a space for discussion and group projects.', 'messages-square', ''],
      ['Sumber Belajar Digital', 'Digital Learning Resources', 'Gambaran akses materi dan referensi belajar daring.', 'Concept of access to online learning materials and references.', 'library', '']
    ] },
    Aktivitas: { h: ['Tipe', 'Urutan', 'Judul_ID', 'Judul_EN', 'Isi_ID', 'Isi_EN', 'Ikon'], r: [
      ['Journey', 1, 'Tahun 1: Fondasi', 'Year 1: Foundations', 'Mengenal dunia perkantoran, aplikasi digital, komunikasi, dan etika kerja.', 'Learn office fundamentals, digital tools, communication, and work ethics.', 'sprout'],
      ['Journey', 2, 'Tahun 2: Penguatan Teknis', 'Year 2: Technical Skills', 'Memperdalam kearsipan, data, otomasi, dan praktikum kantor simulasi.', 'Deepen records, data, automation, and mock office practicum.', 'wrench'],
      ['Journey', 3, 'Tahun 3: Proyek Terintegrasi', 'Year 3: Integrated Projects', 'Mengerjakan proyek digitalisasi layanan dan praktik kerja terintegrasi.', 'Work on service digitalization projects and integrated work practice.', 'rocket'],
      ['Journey', 4, 'Magang Industri', 'Industry Internship', 'Bekerja langsung di organisasi mitra dan menyusun laporan magang.', 'Work directly at partner organizations and write an internship report.', 'building'],
      ['Journey', 5, 'Proyek Akhir Terapan', 'Applied Final Project', 'Menyelesaikan proyek yang menjawab masalah nyata perkantoran.', 'Complete a project that addresses a real office problem.', 'graduation-cap'],
      ['Kegiatan', 1, 'Seminar & Kunjungan Industri', 'Seminars & Industry Visits', 'Gambaran kegiatan seminar dan kunjungan ke dunia kerja.', 'Concept of seminars and visits to workplaces.', 'mic'],
      ['Kegiatan', 2, 'Organisasi Mahasiswa', 'Student Organizations', 'Gambaran wadah pengembangan kepemimpinan dan jejaring.', 'Concept of platforms for leadership and networking.', 'flag'],
      ['Kegiatan', 3, 'Lomba & Proyek Kolaborasi', 'Competitions & Collaboration', 'Gambaran kegiatan lomba dan kolaborasi lintas program.', 'Concept of competitions and cross-program collaboration.', 'trophy']
    ] },
    Testimoni: { h: ['Nama', 'Peran_ID', 'Peran_EN', 'Kutipan_ID', 'Kutipan_EN'], r: [
      ['Mahasiswa A (fiktif)', 'Mahasiswa tahun ke-2', 'Year 2 student', 'Praktikum membuat saya lebih percaya diri memakai aplikasi kantor.', 'Practicums made me more confident using office applications.'],
      ['Alumni B (fiktif)', 'Alumni', 'Alumnus', 'Magang membantu saya memahami alur kerja organisasi yang sebenarnya.', 'The internship helped me understand how organizations really work.'],
      ['Orang tua C (fiktif)', 'Orang tua calon mahasiswa', 'Parent of a prospective student', 'Saya suka kurikulum yang jelas arahnya ke dunia kerja.', 'I like that the curriculum clearly points toward the workplace.']
    ] },
    FAQ: { h: ['Q_ID', 'Q_EN', 'A_ID', 'A_EN'], r: [
      ['Apa bedanya D4 dengan S1?', 'How is D4 different from S1?', 'D4 vokasi lebih menekankan praktik dan kompetensi kerja, sedangkan S1 lebih menekankan teori akademik.', 'A vocational D4 emphasizes practice and job competencies, while S1 emphasizes academic theory.'],
      ['Apakah ada magang?', 'Is there an internship?', 'Ya, kurikulum memuat magang industri dan proyek akhir terapan.', 'Yes, the curriculum includes an industry internship and an applied final project.'],
      ['Apakah harus jago komputer?', 'Do I need to be a computer expert?', 'Tidak. Kemampuan digital dibangun bertahap sejak semester pertama.', 'No. Digital skills are built step by step from the first semester.'],
      ['Lulusan bisa bekerja di mana?', 'Where can graduates work?', 'Di berbagai instansi dan perusahaan pada bidang administrasi dan dukungan bisnis.', 'In agencies and companies across administration and business support.'],
      ['Berapa biaya kuliah?', 'What are the tuition fees?', 'Silakan merujuk ke informasi resmi penerimaan UNAIR karena dapat berubah.', 'Please refer to official UNAIR admissions information, as it may change.']
    ] },
    Pendaftaran: { h: ['Urutan', 'Langkah_ID', 'Langkah_EN', 'Detail_ID', 'Detail_EN'], r: [
      [1, 'Pilih jalur masuk', 'Choose an admission path', 'Cek jalur yang tersedia di kanal resmi penerimaan UNAIR.', 'Check available paths on the official UNAIR admissions channel.'],
      [2, 'Siapkan berkas', 'Prepare documents', 'Siapkan persyaratan sesuai panduan resmi.', 'Prepare requirements as listed in the official guide.'],
      [3, 'Daftar & pantau jadwal', 'Register & follow the schedule', 'Jadwal dan biaya mengikuti pengumuman resmi; tidak ditampilkan di sini.', 'Schedules and fees follow official announcements and are not shown here.'],
      [4, 'Tanya kami', 'Ask us', 'Kirim pertanyaan lewat formulir di bawah.', 'Send questions using the form below.']
    ] },
    Pesan_Masuk: { h: ['Timestamp', 'Nama', 'Email', 'Telepon', 'Asal_Sekolah', 'Peran', 'Pesan', 'Status'], r: [] }
  };
}

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), data = seed_();
  Object.keys(data).forEach(name => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name), d = data[name];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, d.h.length).setValues([d.h]).setFontWeight('bold').setBackground('#0B2447').setFontColor('#FFFFFF');
      if (d.r.length) sh.getRange(2, 1, d.r.length, d.h.length).setValues(d.r);
      sh.setFrozenRows(1);
    }
  });
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet1'.replace('Sheet', 'Lembar'));
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  return 'Database siap: ' + Object.keys(data).length + ' sheet.';
}

function getAllWebsiteData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), out = {};
  CONTENT.forEach(name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) { out[name] = []; return; }
    const v = sh.getDataRange().getValues(), h = v.shift();
    out[name] = v.filter(r => r.join('') !== '').map(r => h.reduce((o, k, i) => (o[k] = r[i], o), {}));
  });
  return out;
}

function safe_(v, max) {
  v = String(v == null ? '' : v).trim().slice(0, max || 1000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function submitInquiry(f) {
  f = f || {};
  if (!safe_(f.nama) || !/^\S+@\S+\.\S+$/.test(safe_(f.email)) || !safe_(f.pesan)) return { ok: false, error: 'invalid' };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Pesan_Masuk');
  if (!sh) return { ok: false, error: 'setup' };
  sh.appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), safe_(f.nama, 120), safe_(f.email, 120), safe_(f.telepon, 30), safe_(f.asal, 120), safe_(f.peran, 40), safe_(f.pesan, 2000), 'Baru']);
  return { ok: true };
}
