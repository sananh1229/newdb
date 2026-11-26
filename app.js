/**
 * ============================================================================
 * ສູນຂໍ້ມູນແຜນພັດທະນາຂະແໜງການ, ສະຖິຕິອຸດສາຫະກຳ ແລະ ທິດຊີ້ນຳ
 * ຮອງຮັບ Supabase PostgreSQL 19 ຕາຕະລາງ + Vercel Static Deployment
 * ============================================================================
 */

(function () {
    'use strict';

    // --------------------------------------------------------------------------
    // 1. SUPABASE CONFIGURATION (ເຊື່ອມຕໍ່ກັບ Project ຂອງທ່ານໂດຍກົງ)
    // --------------------------------------------------------------------------
    const DEFAULT_SUPABASE_URL = 'https://teplgghrwhxnnwwsalli.supabase.co';
    const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_xdOIa6EcANKWN-N79pnxEw_jLIs6aG1';

    let supabaseClient = null;
    let isLiveSupabase = false;

    function normalizeSupabaseUrl(rawUrl) {
        if (!rawUrl) return '';
        return rawUrl
            .trim()
            .replace(/\/rest\/v1\/?$/i, '')
            .replace(/\/+$/, '');
    }

    function initSupabaseClient() {
        const savedUrl = normalizeSupabaseUrl(localStorage.getItem('sb_url') || DEFAULT_SUPABASE_URL);
        const savedKey = (localStorage.getItem('sb_anon_key') || DEFAULT_SUPABASE_ANON_KEY).trim();

        if (savedUrl && savedKey && window.supabase && typeof window.supabase.createClient === 'function') {
            try {
                supabaseClient = window.supabase.createClient(savedUrl, savedKey);
                isLiveSupabase = true;
            } catch (err) {
                console.error('Supabase init error:', err);
                supabaseClient = null;
                isLiveSupabase = false;
            }
        } else {
            supabaseClient = null;
            isLiveSupabase = false;
        }
        updateConnectionIndicators();
    }

    function updateConnectionIndicators() {
        const badge = document.getElementById('connection-badge');
        const loginStatus = document.getElementById('login-db-status');
        if (badge) {
            if (isLiveSupabase) {
                badge.textContent = 'ເຊື່ອມຕໍ່ Supabase ແລ້ວ';
                badge.className = 'status-pill status-live';
            } else {
                badge.textContent = 'ໂໝດຂໍ້ມູນຈຳລອງ (Offline Ready)';
                badge.className = 'status-pill status-demo';
            }
        }
        if (loginStatus) {
            loginStatus.textContent = isLiveSupabase
                ? 'teplgghrwhxnnwwsalli.supabase.co (Connected)'
                : 'Demo Mode (ຕັ້ງຄ່າ Supabase ໄດ້ດ້ານລຸ່ມ)';
        }
    }

    // --------------------------------------------------------------------------
    // 2. INITIAL STATE & SCHEMA-ACCURATE FALLBACK DATA (19 TABLES)
    // --------------------------------------------------------------------------
    const STORAGE_KEY_DB = 'gov_portal_db_v1';
    const STORAGE_KEY_SESSION = 'gov_portal_session_v1';

    const EMPTY_DB = {
        districts: [],
        departments: [],
        users: [],
        dept_works: [],
        dept_sub_topics: [],
        dept_items: [],
        dept_data_records: [],
        dept_data_2026_2030: [],
        ind_works: [],
        ind_sub_topics: [],
        ind_items: [],
        ind_data_yearly: [],
        ind_data_monthly: [],
        industry_data_records: [],
        directions: [],
        direction_reports: [],
        directives: [],
        directive_progress_logs: [],
        pdf_documents: []
    };

    const SEED_DB = {
        districts: [
            { id: 1, name: 'ເມືອງປາກເຊ', created_at: '2026-01-10T08:00:00Z' },
            { id: 2, name: 'ເມືອງໂພນທອງ', created_at: '2026-01-10T08:05:00Z' },
            { id: 3, name: 'ເມືອງບາຈຽງຈະເລີນສຸກ', created_at: '2026-01-10T08:10:00Z' }
        ],
        departments: [
            { id: 1, name: 'ພະແນກອຸດສາຫະກຳ ແລະ ການຄ້າ', code: 'IC-01', created_at: '2026-01-10T08:00:00Z' },
            { id: 2, name: 'ພະແນກແຜນການ ແລະ ການລົງທຶນ', code: 'PI-02', created_at: '2026-01-10T08:00:00Z' },
            { id: 3, name: 'ພະແນກພະລັງງານ ແລະ ບໍ່ແຮ່', code: 'EM-03', created_at: '2026-01-10T08:00:00Z' }
        ],
        users: [
            {
                id: 1,
                username: 'admin',
                password: '123456',
                role: 'admin',
                department: 'ພະແນກແຜນການ ແລະ ການລົງທຶນ',
                district_id: 1,
                can_send_dir: 1,
                allowed_menus: 'magazine,dept-plans,industry,directions,documents',
                created_at: '2026-01-10T08:00:00Z'
            },
            {
                id: 2,
                username: 'industry_user',
                password: '123456',
                role: 'user',
                department: 'ພະແນກອຸດສາຫະກຳ ແລະ ການຄ້າ',
                district_id: 1,
                can_send_dir: 1,
                allowed_menus: 'magazine,dept-plans,industry,directions,documents',
                created_at: '2026-01-12T09:00:00Z'
            }
        ],
        dept_works: [
            { id: 1, title: 'ວຽກງານສົ່ງເສີມການຜະລິດອຸດສາຫະກຳປຸງແຕ່ງ', dept_id: 1 },
            { id: 2, title: 'ວຽກງານຄຸ້ມຄອງການລົງທຶນພາກເອກະຊົນ', dept_id: 2 }
        ],
        dept_sub_topics: [
            { id: 1, work_id: 1, title: '1.1 ການຂະຫຍາຍຕົວຂອງຫົວໜ່ວຍໂຮງງານ', dept_id: 1 },
            { id: 2, work_id: 2, title: '2.1 ການອະນຸມັດໂຄງການລົງທຶນພາຍໃນ ແລະ ຕ່າງປະເທດ', dept_id: 2 }
        ],
        dept_items: [
            { id: 1, sub_topic_id: 1, title: 'ມູນຄ່າຜະລິດຕະພັນອຸດສາຫະກຳປຸງແຕ່ງ', unit: 'ຕື້ກີບ' },
            { id: 2, sub_topic_id: 1, title: 'ຈຳນວນໂຮງງານທີ່ໄດ້ຮັບອະນຸຍາດໃໝ່', unit: 'ແຫ່ງ' },
            { id: 3, sub_topic_id: 2, title: 'ມູນຄ່າທຶນຈົດທະບຽນໂຄງການລົງທຶນ', unit: 'ລ້ານໂດລາ' }
        ],
        dept_data_records: [
            {
                id: 1,
                item_id: 1,
                dept_id: 1,
                plan_16_20: 4200,
                plan_21_25: 5800,
                y_2021: 980,
                y_2022: 1090,
                y_2023: 1180,
                y_2024: 1290,
                y_2025: 1410,
                custom_sum: '5950',
                custom_avg: '1190'
            },
            {
                id: 2,
                item_id: 2,
                dept_id: 1,
                plan_16_20: 120,
                plan_21_25: 185,
                y_2021: 30,
                y_2022: 34,
                y_2023: 38,
                y_2024: 41,
                y_2025: 45,
                custom_sum: '188',
                custom_avg: '37.6'
            },
            {
                id: 3,
                item_id: 3,
                dept_id: 2,
                plan_16_20: 650,
                plan_21_25: 920,
                y_2021: 150,
                y_2022: 170,
                y_2023: 195,
                y_2024: 210,
                y_2025: 235,
                custom_sum: '960',
                custom_avg: '192'
            }
        ],
        dept_data_2026_2030: [
            {
                id: 1,
                item_id: 1,
                dept_id: 1,
                plan_26_30: 8500,
                q3_months: 380,
                q6_months: 760,
                q9_months: 1150,
                y_1_year: 1520,
                y2026_q1: 380,
                y2026_q2: 380,
                y2026_q3: 390,
                y2026_q4: 370,
                y2026_y1: 1520,
                y_2027: 1620,
                y_2028: 1710,
                y_2029: 1790,
                y_2030: 1860,
                custom_sum_2030: '8500',
                custom_avg_2030: '1700',
                note: 'ຂະຫຍາຍຕົວສະເລ່ຍ 7.5% ຕໍ່ປີ ຕາມແຜນຍຸດທະສາດ'
            },
            {
                id: 2,
                item_id: 2,
                dept_id: 1,
                plan_26_30: 260,
                q3_months: 12,
                q6_months: 24,
                q9_months: 37,
                y_1_year: 48,
                y2026_q1: 12,
                y2026_q2: 12,
                y2026_q3: 13,
                y2026_q4: 11,
                y2026_y1: 48,
                y_2027: 50,
                y_2028: 52,
                y_2029: 54,
                y_2030: 56,
                custom_sum_2030: '260',
                custom_avg_2030: '52',
                note: 'ເນັ້ນໂຮງງານປຸງແຕ່ງກະສິກຳສະອາດ'
            },
            {
                id: 3,
                item_id: 3,
                dept_id: 2,
                plan_26_30: 1450,
                q3_months: 65,
                q6_months: 130,
                q9_months: 198,
                y_1_year: 260,
                y2026_q1: 65,
                y2026_q2: 65,
                y2026_q3: 68,
                y2026_q4: 62,
                y2026_y1: 260,
                y_2027: 275,
                y_2028: 290,
                y_2029: 305,
                y_2030: 320,
                custom_sum_2030: '1450',
                custom_avg_2030: '290',
                note: 'ດຶງດູດການລົງທຶນໃນເຂດພັດທະນາໃໝ່'
            }
        ],
        ind_works: [
            { id: 1, menu_id: 1, title: 'ໝວດອຸດສາຫະກຳປຸງແຕ່ງສະບຽງອາຫານ ແລະ ເຄື່ອງດື່ມ' },
            { id: 2, menu_id: 2, title: 'ໝວດວັດສະດຸກໍ່ສ້າງ ແລະ ພະລັງງານ' }
        ],
        ind_sub_topics: [
            { id: 1, work_id: 1, title: 'ການຜະລິດກາເຟສຳເລັດຮູບ ແລະ ຜະລິດຕະພັນກະສິກຳ' },
            { id: 2, work_id: 2, title: 'ການຜະລິດຊີມັງ ແລະ ດິນຈີ່' }
        ],
        ind_items: [
            { id: 1, sub_topic_id: 1, title: 'ກາເຟຂົ້ວບົດ ແລະ ສຳເລັດຮູບ', unit: 'ໂຕນ' },
            { id: 2, sub_topic_id: 1, title: 'ນ້ຳດື່ມບໍລິສຸດບັນຈຸຂວດ', unit: 'ລ້ານລິດ' },
            { id: 3, sub_topic_id: 2, title: 'ຊີມັງກໍ່ສ້າງ', unit: 'ພັນໂຕນ' }
        ],
        ind_data_yearly: [
            {
                id: 1,
                item_id: 1,
                report_year: 2026,
                qty_prev_9m: 14200,
                val_prev_9m: 310.5,
                qty_plan_curr: 20000,
                val_plan_curr: 440.0,
                qty_curr_9m: 15450,
                val_curr_9m: 342.8,
                qty_plan_curr_3m: 4550,
                val_plan_curr_3m: 97.2,
                qty_plan_next: 22500,
                val_plan_next: 495.0
            },
            {
                id: 2,
                item_id: 2,
                report_year: 2026,
                qty_prev_9m: 84.5,
                val_prev_9m: 126.0,
                qty_plan_curr: 120.0,
                val_plan_curr: 180.0,
                qty_curr_9m: 91.2,
                val_curr_9m: 138.4,
                qty_plan_curr_3m: 28.8,
                val_plan_curr_3m: 41.6,
                qty_plan_next: 132.0,
                val_plan_next: 198.0
            },
            {
                id: 3,
                item_id: 3,
                report_year: 2026,
                qty_prev_9m: 410,
                val_prev_9m: 512.0,
                qty_plan_curr: 580,
                val_plan_curr: 725.0,
                qty_curr_9m: 448,
                val_curr_9m: 560.0,
                qty_plan_curr_3m: 132,
                val_plan_curr_3m: 165.0,
                qty_plan_next: 630,
                val_plan_next: 788.0
            }
        ],
        ind_data_monthly: [
            {
                id: 1,
                item_id: 1,
                report_year: 2026,
                plan_q: 20000,
                plan_v: 440.0,
                m1: 1620, m2: 1680, m3: 1710, m4: 1690, m5: 1740, m6: 1720,
                m7: 1750, m8: 1760, m9: 1780, m10: 1510, m11: 1520, m12: 0,
                q1: 1620, v1: 35.6, q2: 1680, v2: 36.9, q3: 1710, v3: 37.6,
                q4: 1690, v4: 37.1, q5: 1740, v5: 38.2, q6: 1720, v6: 37.8,
                q7: 1750, v7: 38.5, q8: 1760, v8: 38.7, q9: 1780, v9: 39.2,
                q10: 1510, v10: 33.2, q11: 1520, v11: 33.4, q12: 0, v12: 0
            },
            {
                id: 2,
                item_id: 2,
                report_year: 2026,
                plan_q: 120,
                plan_v: 180.0,
                m1: 9.8, m2: 10.1, m3: 10.4, m4: 10.2, m5: 10.0, m6: 10.1,
                m7: 10.2, m8: 10.1, m9: 10.3, m10: 9.6, m11: 9.5, m12: 0,
                q1: 9.8, v1: 14.7, q2: 10.1, v2: 15.1, q3: 10.4, v3: 15.6,
                q4: 10.2, v4: 15.3, q5: 10.0, v5: 15.0, q6: 10.1, v6: 15.1,
                q7: 10.2, v7: 15.3, q8: 10.1, v8: 15.1, q9: 10.3, v9: 15.5,
                q10: 9.6, v10: 14.4, q11: 9.5, v11: 14.2, q12: 0, v12: 0
            }
        ],
        industry_data_records: [
            {
                id: 1,
                menu_type: 1,
                item_title: 'ລວມມູນຄ່າການຜະລິດອຸດສາຫະກຳປຸງແຕ່ງທົ່ວແຂວງ',
                unit: 'ຕື້ກີບ',
                year_type: '2026-2030',
                m_period: 2026,
                qty_plan: 1520,
                val_plan: 1520,
                qty_actual: 1385,
                val_actual: 1385
            },
            {
                id: 2,
                menu_type: 2,
                item_title: 'ມູນຄ່າຈໍລະຈອນສິນຄ້າຂາຍຍົກ-ຂາຍຍ່ອຍ',
                unit: 'ຕື້ກີບ',
                year_type: '2026-2030',
                m_period: 2026,
                qty_plan: 2400,
                val_plan: 2400,
                qty_actual: 2190,
                val_actual: 2190
            }
        ],
        directions: [
            {
                id: 1,
                doc_no: '048/ທຊນ',
                doc_date: '2026-10-15',
                title: 'ທິດຊີ້ນຳກ່ຽວກັບການສັງລວມຕົວເລກແຜນການ 5 ປີ (2026–2030)',
                detail: 'ໃຫ້ພະແນກອຸດສາຫະກຳ ແລະ ການຄ້າ ກວດກາຄືນຕົວເລກຄາດໝາຍສູ້ຊົນ ປີ 2026–2030 ໃຫ້ສອດຄ່ອງກັບທ່າແຮງຕົວຈິງຂອງແຕ່ລະເມືອງ ພ້ອມສົ່ງບົດລາຍງານພາຍໃນທ້າຍເດືອນ.',
                to_dept_id: 1,
                created_by: 1,
                status: 'in_progress',
                created_at: '2026-10-15T09:30:00Z'
            },
            {
                id: 2,
                doc_no: '052/ທຊນ',
                doc_date: '2026-11-05',
                title: 'ການຊຸກຍູ້ໂຄງການລົງທຶນທີ່ໄດ້ຮັບອະນຸມັດໃນປີ 2026',
                detail: 'ຕິດຕາມຄວາມຄືບໜ້າການກໍ່ສ້າງພື້ນຖານໂຄງລ່າງຂອງບັນດາໂຄງການລົງທຶນພາກເອກະຊົນ ແລະ ລາຍງານບັນຫາຂໍ້ຫຍຸ້ງຍາກ.',
                to_dept_id: 2,
                created_by: 1,
                status: 'pending',
                created_at: '2026-11-05T14:15:00Z'
            }
        ],
        direction_reports: [
            {
                id: 1,
                direction_id: 1,
                report_text: 'ໄດ້ຈັດກອງປະຊຸມປຶກສາຫາລືຮ່ວມກັບ 3 ເມືອງ ແລະ ປັບປຸງຕົວເລກສຳເລັດແລ້ວ 75%.',
                status_update: 'in_progress',
                created_by: 2,
                created_at: '2026-11-12T10:20:00Z'
            }
        ],
        directives: [
            {
                id: 1,
                doc_no: '119/ຄສນ',
                doc_date: '2026-10-20',
                due_date: '2026-12-15',
                title: 'ຄຳສັ່ງແນະນຳວ່າດ້ວຍການຄວບຄຸມລາຄາສິນຄ້າອຸປະໂພກ-ບໍລິໂພກ',
                detail: 'ລົງກວດກາຕະຫຼາດ ແລະ ຄັງສິນຄ້າຢູ່ເມືອງປາກເຊ ແລະ ເມືອງໂພນທອງ ເພື່ອສະກັດກັ້ນການສວຍໂອກາດຂຶ້ນລາຄາສິນຄ້າ.',
                to_dept_id: 1,
                created_by: 1,
                status: 'in_progress',
                created_at: '2026-10-20T08:45:00Z'
            },
            {
                id: 2,
                doc_no: '124/ຄສນ',
                doc_date: '2026-11-10',
                due_date: '2026-12-20',
                title: 'ຄຳສັ່ງແນະນຳການຂຶ້ນທະບຽນ ແລະ ກວດກາຄວາມປອດໄພໂຮງງານ',
                detail: 'ກວດກາມາດຕະຖານສິ່ງແວດລ້ອມ ແລະ ຄວາມປອດໄພແຮງງານໃນໂຮງງານປຸງແຕ່ງຂະໜາດກາງ ແລະ ໃຫຍ່.',
                to_dept_id: 3,
                created_by: 1,
                status: 'completed',
                created_at: '2026-11-10T11:00:00Z'
            }
        ],
        directive_progress_logs: [
            {
                id: 1,
                directive_id: 1,
                report_text: 'ທີມງານໄດ້ລົງເກັບກຳລາຄາສິນຄ້າຢູ່ 4 ຕະຫຼາດໃຫຍ່ ແລະ ອອກແຈ້ງການຕິດປ້າຍລາຄາແລ້ວ.',
                progress_percent: 65,
                status_update: 'in_progress',
                created_by: 2,
                created_at: '2026-11-18T15:10:00Z'
            },
            {
                id: 2,
                directive_id: 2,
                report_text: 'ສຳເລັດການລົງກວດກາຄົບທຸກໂຮງງານເປົ້າໝາຍ ແລະ ສະຫຼຸບບົດລາຍງານສົ່ງຂັ້ນເທິງແລ້ວ.',
                progress_percent: 100,
                status_update: 'completed',
                created_by: 1,
                created_at: '2026-11-22T16:30:00Z'
            }
        ],
        pdf_documents: [
            {
                id: 1,
                doc_number: '001/ແຜນການ-2026',
                doc_content: 'ບົດສະຫຼຸບການຈັດຕັ້ງປະຕິບັດແຜນພັດທະນາ 5 ປີ (2021–2025) ແລະ ທິດທາງແຜນການ 2026–2030',
                file_path: '/storage/docs/plan_2026_2030.pdf',
                created_at: '2026-09-30T10:00:00Z'
            },
            {
                id: 2,
                doc_number: '018/ອຄ-ສະຖິຕິ',
                doc_content: 'ບົດລາຍງານສະຖິຕິຜົນຜະລິດອຸດສາຫະກຳ ແລະ ການຄ້າ ປະຈຳ 9 ເດືອນ ປີ 2026',
                file_path: '/storage/docs/industry_9m_2026.pdf',
                created_at: '2026-10-25T14:20:00Z'
            }
        ]
    };

    let db = loadLocalDB();
    let currentUser = loadSession();
    let activeView = 'magazine';
    let activeDeptFilter = 'all';
    let activePlanPeriod = '2026-2030';
    let activeIndustryMode = 'yearly';
    let activeIndustryYear = 2026;
    let activeDirStatusFilter = 'all';

    function loadLocalDB() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_DB);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.warn('Local DB read error:', e);
        }
        return JSON.parse(JSON.stringify(SEED_DB));
    }

    function saveLocalDB() {
        try {
            localStorage.setItem(STORAGE_KEY_DB, JSON.stringify(db));
        } catch (e) {
            console.warn('Local DB save error:', e);
        }
    }

    function loadSession() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY_SESSION);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function saveSession(user) {
        currentUser = user;
        if (user) {
            sessionStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(user));
        } else {
            sessionStorage.removeItem(STORAGE_KEY_SESSION);
        }
    }

    // --------------------------------------------------------------------------
    // 3. SUPABASE DATA SYNC LAYER (READ & WRITE ACROSS ALL 19 TABLES)
    // --------------------------------------------------------------------------
    async function syncFromSupabase() {
        if (!isLiveSupabase || !supabaseClient) return;

        const tableNames = Object.keys(EMPTY_DB);

        try {
            const results = await Promise.all(
                tableNames.map((tbl) => supabaseClient.from(tbl).select('*').order('id', { ascending: true }))
            );

            let fetchedTables = 0;
            results.forEach((res, idx) => {
                const tableName = tableNames[idx];
                if (!res.error && Array.isArray(res.data)) {
                    db[tableName] = res.data;
                    fetchedTables++;
                } else if (res.error) {
                    console.warn(`Table [${tableName}] warning:`, res.error.message);
                }
            });

            if (fetchedTables > 0) {
                saveLocalDB();
                showToast(`ເຊື່ອມຕໍ່ ແລະ ໂຫຼດຂໍ້ມູນຈາກ Supabase (${fetchedTables}/19 ຕາຕະລາງ) ສຳເລັດ`);
            }
        } catch (err) {
            console.error('Supabase sync error:', err);
            showToast('ບໍ່ສາມາດດຶງຂໍ້ມູນຈາກ Supabase ໄດ້');
        }
    }

    async function dbInsert(table, payload) {
        if (isLiveSupabase && supabaseClient) {
            const { data, error } = await supabaseClient.from(table).insert([payload]).select().single();
            if (error) {
                throw new Error(error.message);
            }
            db[table].push(data);
            saveLocalDB();
            return data;
        } else {
            const nextId = db[table].reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
            const newRow = {
                id: nextId,
                created_at: new Date().toISOString(),
                ...payload
            };
            db[table].push(newRow);
            saveLocalDB();
            return newRow;
        }
    }

    async function dbUpsert(table, payload, conflictCols) {
        if (isLiveSupabase && supabaseClient) {
            const { data, error } = await supabaseClient
                .from(table)
                .upsert([payload], { onConflict: conflictCols })
                .select()
                .single();
            if (error) {
                throw new Error(error.message);
            }
            const idx = db[table].findIndex((r) => Number(r.id) === Number(data.id));
            if (idx >= 0) db[table][idx] = data;
            else db[table].push(data);
            saveLocalDB();
            return data;
        } else {
            const keys = conflictCols.split(',').map((k) => k.trim());
            const existingIdx = db[table].findIndex((row) =>
                keys.every((k) => String(row[k]) === String(payload[k]))
            );
            if (existingIdx >= 0) {
                db[table][existingIdx] = { ...db[table][existingIdx], ...payload };
                saveLocalDB();
                return db[table][existingIdx];
            } else {
                return dbInsert(table, payload);
            }
        }
    }

    async function dbUpdateById(table, id, patch) {
        if (isLiveSupabase && supabaseClient) {
            const { data, error } = await supabaseClient
                .from(table)
                .update(patch)
                .eq('id', id)
                .select()
                .single();
            if (error) {
                throw new Error(error.message);
            }
            const idx = db[table].findIndex((r) => Number(r.id) === Number(id));
            if (idx >= 0) db[table][idx] = data;
            saveLocalDB();
            return data;
        } else {
            const idx = db[table].findIndex((r) => Number(r.id) === Number(id));
            if (idx >= 0) {
                db[table][idx] = { ...db[table][idx], ...patch };
                saveLocalDB();
                return db[table][idx];
            }
            return null;
        }
    }

    // --------------------------------------------------------------------------
    // 4. HELPERS & FORMATTING
    // --------------------------------------------------------------------------
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function fmtNum(val) {
        const num = Number(val);
        if (isNaN(num)) return '0';
        return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }

    function getDeptName(deptId) {
        const found = db.departments.find((d) => Number(d.id) === Number(deptId));
        return found ? found.name : 'ບໍ່ລະບຸພະແນກ';
    }

    function getDistrictName(districtId) {
        const found = db.districts.find((d) => Number(d.id) === Number(districtId));
        return found ? found.name : 'ບໍ່ລະບຸເມືອງ';
    }

    function getUserName(userId) {
        const found = db.users.find((u) => Number(u.id) === Number(userId));
        return found ? found.username : 'ລະບົບ';
    }

    function getStatusLabel(status) {
        if (status === 'completed') return 'ສຳເລັດແລ້ວ';
        if (status === 'in_progress') return 'ກຳລັງປະຕິບັດ';
        return 'ລໍຖ້າດຳເນີນການ';
    }

    function showToast(message) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const item = document.createElement('div');
        item.className = 'toast-item';
        item.textContent = message;
        container.appendChild(item);
        setTimeout(() => {
            item.remove();
        }, 3600);
    }

    // --------------------------------------------------------------------------
    // 5. AUTHENTICATION (LOGIN / LOGOUT)
    // --------------------------------------------------------------------------
    async function handleLoginSubmit(e) {
        e.preventDefault();
        const usernameInput = document.getElementById('login-username').value.trim();
        const passwordInput = document.getElementById('login-password').value;
        const errorBox = document.getElementById('login-error');

        errorBox.classList.add('hidden');
        errorBox.textContent = '';

        try {
            let matchedUser = null;

            if (isLiveSupabase && supabaseClient) {
                const { data, error } = await supabaseClient
                    .from('users')
                    .select('*')
                    .eq('username', usernameInput)
                    .eq('password', passwordInput)
                    .maybeSingle();

                if (error) {
                    throw new Error('Supabase Query Error: ' + error.message);
                }
                matchedUser = data;

                if (!matchedUser) {
                    const { count } = await supabaseClient
                        .from('users')
                        .select('*', { count: 'exact', head: true });

                    if (count === 0) {
                        errorBox.textContent =
                            'ຕາຕະລາງ users ໃນ Supabase ຍັງວ່າງເປົ່າ. ກະລຸນາເພີ່ມບັນຊີຜູ້ໃຊ້ໃນ SQL Editor ກ່ອນເຂົ້າສູ່ລະບົບ.';
                        errorBox.classList.remove('hidden');
                        return;
                    }
                }
            } else {
                matchedUser = db.users.find(
                    (u) => u.username === usernameInput && u.password === passwordInput
                );
            }

            if (!matchedUser) {
                errorBox.textContent = 'ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ. ກະລຸນາກວດສອບຄືນໃໝ່.';
                errorBox.classList.remove('hidden');
                return;
            }

            saveSession(matchedUser);
            if (isLiveSupabase) {
                await syncFromSupabase();
            }
            enterApplication();
            showToast('ຍິນດີຕ້ອນຮັບເຂົ້າສູ່ລະບົບ, ' + matchedUser.username);
        } catch (err) {
            errorBox.textContent = err.message || 'ເກີດຂໍ້ຜິດພາດໃນການເຂົ້າສູ່ລະບົບ';
            errorBox.classList.remove('hidden');
        }
    }

    function handleLogout() {
        closeAllDrawers();
        closeModal();
        saveSession(null);
        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('login-password').value = '';
        showToast('ອອກຈາກລະບົບສຳເລັດແລ້ວ');
    }

    function enterApplication() {
        if (!currentUser) return;
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app-shell').classList.remove('hidden');

        const roleText = currentUser.role === 'admin' ? 'Admin' : 'User';
        const deptText = currentUser.department || 'ທຸກພະແນກ';
        const distText = getDistrictName(currentUser.district_id);

        document.getElementById('header-username').textContent = currentUser.username;
        document.getElementById('header-user-meta').textContent = `${roleText} • ${deptText}`;
        document.getElementById('drawer-username').textContent = currentUser.username;
        document.getElementById('drawer-user-details').textContent = `${roleText} • ${deptText} (${distText})`;

        applyMenuPermissions();
        populateDepartmentSelects();
        switchView(activeView);
    }

    function applyMenuPermissions() {
        const allowed =
            currentUser.role === 'admin' || !currentUser.allowed_menus
                ? ['magazine', 'dept-plans', 'industry', 'directions', 'documents']
                : currentUser.allowed_menus.split(',').map((s) => s.trim());

        document.querySelectorAll('.nav-tab').forEach((btn) => {
            const view = btn.getAttribute('data-view');
            btn.classList.toggle('hidden', !allowed.includes(view));
        });

        document.querySelectorAll('.drawer-nav-item').forEach((btn) => {
            const view = btn.getAttribute('data-drawer-view');
            btn.classList.toggle('hidden', !allowed.includes(view));
        });

        const canSend = currentUser.role === 'admin' || Number(currentUser.can_send_dir) === 1;
        const quickBtn = document.getElementById('quick-new-direction-btn');
        const dirBtn = document.getElementById('open-create-direction-modal-btn');
        const drawerDirBtn = document.getElementById('drawer-new-dir-btn');
        if (quickBtn) quickBtn.classList.toggle('hidden', !canSend);
        if (dirBtn) dirBtn.classList.toggle('hidden', !canSend);
        if (drawerDirBtn) drawerDirBtn.classList.toggle('hidden', !canSend);

        if (!allowed.includes(activeView)) {
            activeView = allowed[0] || 'magazine';
        }
    }

    function populateDepartmentSelects() {
        const globalSel = document.getElementById('global-dept-filter');
        const planSel = document.getElementById('dept-plan-filter');

        const optionsHtml =
            `<option value="all">ສະແດງທຸກພະແນກການ (${db.departments.length})</option>` +
            db.departments
                .map((d) => `<option value="${d.id}">${escapeHtml(d.name)} ${d.code ? '(' + escapeHtml(d.code) + ')' : ''}</option>`)
                .join('');

        if (globalSel) {
            globalSel.innerHTML = optionsHtml;
            globalSel.value = activeDeptFilter;
        }
        if (planSel) {
            planSel.innerHTML = optionsHtml;
            planSel.value = activeDeptFilter;
        }
    }

    // --------------------------------------------------------------------------
    // 6. VIEW NAVIGATION & DRAWER CONTROLS
    // --------------------------------------------------------------------------
    function switchView(viewName) {
        activeView = viewName;

        document.querySelectorAll('.nav-tab').forEach((tab) => {
            tab.classList.toggle('active', tab.getAttribute('data-view') === viewName);
        });

        document.querySelectorAll('.drawer-nav-item').forEach((item) => {
            item.classList.toggle('active', item.getAttribute('data-drawer-view') === viewName);
        });

        document.querySelectorAll('.view-section').forEach((sec) => {
            sec.classList.add('hidden');
        });

        const target = document.getElementById('view-' + viewName);
        if (target) {
            target.classList.remove('hidden');
        }

        if (viewName === 'magazine') renderMagazineFrontPage();
        if (viewName === 'dept-plans') renderDeptPlansView();
        if (viewName === 'industry') renderIndustryView();
        if (viewName === 'directions') renderDirectionsView();
        if (viewName === 'documents') renderDocumentsAndAdminView();
    }

    function openNavDrawer() {
        closeAllDrawers();
        document.getElementById('drawer-backdrop').classList.remove('hidden');
        const drawer = document.getElementById('nav-drawer');
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
    }

    function openDetailDrawer(kicker, title, htmlContent) {
        closeAllDrawers();
        document.getElementById('detail-drawer-kicker').textContent = kicker;
        document.getElementById('detail-drawer-title').textContent = title;
        document.getElementById('detail-drawer-body').innerHTML = htmlContent;

        document.getElementById('drawer-backdrop').classList.remove('hidden');
        const drawer = document.getElementById('detail-drawer');
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
    }

    function closeAllDrawers() {
        document.getElementById('drawer-backdrop').classList.add('hidden');
        const navDrawer = document.getElementById('nav-drawer');
        const detailDrawer = document.getElementById('detail-drawer');
        if (navDrawer) {
            navDrawer.classList.remove('open');
            navDrawer.setAttribute('aria-hidden', 'true');
        }
        if (detailDrawer) {
            detailDrawer.classList.remove('open');
            detailDrawer.setAttribute('aria-hidden', 'true');
        }
    }

    // --------------------------------------------------------------------------
    // 7. MODAL CONTROLS
    // --------------------------------------------------------------------------
    function openModal(kicker, title, bodyHtml) {
        document.getElementById('modal-kicker').textContent = kicker;
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-body').innerHTML = bodyHtml;
        document.getElementById('modal-backdrop').classList.remove('hidden');
    }

    function closeModal() {
        document.getElementById('modal-backdrop').classList.add('hidden');
        document.getElementById('modal-body').innerHTML = '';
    }

    // --------------------------------------------------------------------------
    // 8. RENDERING: MAGAZINE FRONT PAGE (VIEW 01)
    // --------------------------------------------------------------------------
    function renderMagazineFrontPage() {
        const deptFilter = activeDeptFilter;

        const rec2125 = db.dept_data_records.filter(
            (r) => deptFilter === 'all' || String(r.dept_id) === String(deptFilter)
        );
        const rec2630 = db.dept_data_2026_2030.filter(
            (r) => deptFilter === 'all' || String(r.dept_id) === String(deptFilter)
        );

        const sumPlan2125 = rec2125.reduce((acc, r) => acc + (Number(r.plan_21_25) || 0), 0);
        const sumActual2025 = rec2125.reduce((acc, r) => acc + (Number(r.y_2025) || 0), 0);
        const sumPlan2630 = rec2630.reduce((acc, r) => acc + (Number(r.plan_26_30) || 0), 0);

        const filteredDirections = db.directions.filter(
            (d) => deptFilter === 'all' || String(d.to_dept_id) === String(deptFilter)
        );
        const filteredDirectives = db.directives.filter(
            (d) => deptFilter === 'all' || String(d.to_dept_id) === String(deptFilter)
        );

        const openTasksCount =
            filteredDirections.filter((d) => d.status !== 'completed').length +
            filteredDirectives.filter((d) => d.status !== 'completed').length;

        document.getElementById('kpi-plan-21-25').textContent = fmtNum(sumPlan2125);
        document.getElementById('kpi-actual-2025').textContent = fmtNum(sumActual2025);
        document.getElementById('kpi-plan-26-30').textContent = fmtNum(sumPlan2630);
        document.getElementById('kpi-open-tasks').textContent = fmtNum(openTasksCount);

        const tbody = document.getElementById('magazine-featured-items-tbody');
        const itemsToShow = db.dept_items.filter((item) => {
            if (deptFilter === 'all') return true;
            const sub = db.dept_sub_topics.find((s) => Number(s.id) === Number(item.sub_topic_id));
            return sub && String(sub.dept_id) === String(deptFilter);
        });

        if (itemsToShow.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary)">ຍັງບໍ່ມີລາຍການຂໍ້ມູນໃນຕາຕະລາງ dept_items</td></tr>`;
        } else {
            tbody.innerHTML = itemsToShow
                .map((item) => {
                    const sub = db.dept_sub_topics.find((s) => Number(s.id) === Number(item.sub_topic_id));
                    const deptId = sub ? sub.dept_id : 1;
                    const rOld = db.dept_data_records.find((r) => Number(r.item_id) === Number(item.id)) || {};
                    const rNew = db.dept_data_2026_2030.find((r) => Number(r.item_id) === Number(item.id)) || {};

                    return `
            <tr class="clickable-row" data-edit-item-id="${item.id}" data-edit-dept-id="${deptId}">
              <td>
                <strong>${escapeHtml(item.title)}</strong>
                <div style="font-size:0.76rem;color:var(--text-secondary)">${escapeHtml(getDeptName(deptId))}</div>
              </td>
              <td>${escapeHtml(item.unit || '-')}</td>
              <td class="num">${fmtNum(rOld.plan_21_25)}</td>
              <td class="num">${fmtNum(rOld.y_2025)}</td>
              <td class="num"><strong>${fmtNum(rNew.plan_26_30)}</strong></td>
              <td class="num">${fmtNum(rNew.y2026_y1 || rNew.y_1_year)}</td>
            </tr>
          `;
                })
                .join('');

            tbody.querySelectorAll('[data-edit-item-id]').forEach((row) => {
                row.addEventListener('click', () => {
                    openEditDeptDataModal(
                        Number(row.getAttribute('data-edit-item-id')),
                        Number(row.getAttribute('data-edit-dept-id'))
                    );
                });
            });
        }

        const dispatches = [
            ...filteredDirections.map((d) => ({ ...d, _kind: 'direction' })),
            ...filteredDirectives.map((d) => ({ ...d, _kind: 'directive' }))
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        document.getElementById('dispatch-count-badge').textContent = `${dispatches.length} ລາຍການ`;

        const dispatchList = document.getElementById('magazine-dispatch-list');
        if (dispatches.length === 0) {
            dispatchList.innerHTML = `<p class="sub-hint">ບໍ່ມີລາຍການທິດຊີ້ນຳ ຫຼື ຄຳສັ່ງແນະນຳໃນໝວດນີ້.</p>`;
        } else {
            dispatchList.innerHTML = dispatches
                .slice(0, 6)
                .map((item) => {
                    const kindLabel = item._kind === 'direction' ? 'ທິດຊີ້ນຳ' : 'ຄຳສັ່ງແນະນຳ';
                    return `
            <article class="dispatch-item" data-inspect-kind="${item._kind}" data-inspect-id="${item.id}">
              <div class="dispatch-item-top">
                <span class="doc-badge">${kindLabel} • ${escapeHtml(item.doc_no || 'ບໍ່ມີເລກທີ')}</span>
                <span class="status-badge status-${escapeHtml(item.status)}">${getStatusLabel(item.status)}</span>
              </div>
              <div class="dispatch-item-title">${escapeHtml(item.title)}</div>
              <div class="dispatch-item-meta">
                <span>ເຖິງ: ${escapeHtml(getDeptName(item.to_dept_id))}</span>
                <span>ວັນທີ: ${escapeHtml(item.doc_date || '-')}</span>
              </div>
            </article>
          `;
                })
                .join('');

            dispatchList.querySelectorAll('[data-inspect-kind]').forEach((card) => {
                card.addEventListener('click', () => {
                    const kind = card.getAttribute('data-inspect-kind');
                    const id = Number(card.getAttribute('data-inspect-id'));
                    if (kind === 'direction') openDirectionDetailDrawer(id);
                    else openDirectiveDetailDrawer(id);
                });
            });
        }

        const indList = document.getElementById('magazine-industry-list');
        indList.innerHTML =
            db.ind_items
                .slice(0, 4)
                .map((item) => {
                    const yData =
                        db.ind_data_yearly.find(
                            (y) => Number(y.item_id) === Number(item.id) && Number(y.report_year) === 2026
                        ) || {};
                    return `
            <div class="mini-list-row">
              <div>
                <strong>${escapeHtml(item.title)}</strong>
                <div style="font-size:0.76rem;color:var(--text-secondary)">9 ເດືອນ 2026: ${fmtNum(yData.qty_curr_9m)} ${escapeHtml(item.unit || '')}</div>
              </div>
              <div style="font-family:var(--font-mono);font-weight:600;color:var(--accent-primary)">
                ${fmtNum(yData.val_curr_9m)} ຕື້
              </div>
            </div>
          `;
                })
                .join('') || `<p class="sub-hint">ຍັງບໍ່ມີຂໍ້ມູນສະຖິຕິອຸດສາຫະກຳ.</p>`;

        const pdfList = document.getElementById('magazine-pdf-list');
        pdfList.innerHTML =
            db.pdf_documents
                .slice(0, 4)
                .map(
                    (doc) => `
          <div class="mini-list-row">
            <div>
              <span class="doc-badge">${escapeHtml(doc.doc_number)}</span>
              <div style="font-size:0.84rem;margin-top:2px">${escapeHtml(doc.doc_content)}</div>
            </div>
          </div>
        `
                )
                .join('') || `<p class="sub-hint">ຍັງບໍ່ມີເອກະສານ PDF.</p>`;

        const orgList = document.getElementById('magazine-org-list');
        orgList.innerHTML =
            db.departments
                .map(
                    (d) => `
          <div class="mini-list-row">
            <strong>${escapeHtml(d.name)}</strong>
            <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary)">${escapeHtml(d.code || '-')}</span>
          </div>
        `
                )
                .join('') || `<p class="sub-hint">ຍັງບໍ່ມີລາຍຊື່ພະແນກການ.</p>`;
    }

    // --------------------------------------------------------------------------
    // 9. RENDERING: DEPARTMENT 5-YEAR PLANS (VIEW 02)
    // --------------------------------------------------------------------------
    function renderDeptPlansView() {
        const container = document.getElementById('dept-plans-container');
        const deptFilter = activeDeptFilter;

        const works = db.dept_works.filter(
            (w) => deptFilter === 'all' || String(w.dept_id) === String(deptFilter)
        );

        if (works.length === 0) {
            container.innerHTML = `<div class="work-group-card"><p>ຍັງບໍ່ມີຂໍ້ມູນໜ້າວຽກສຳລັບພະແນກການທີ່ເລືອກ.</p></div>`;
            return;
        }

        container.innerHTML = works
            .map((work) => {
                const subTopics = db.dept_sub_topics.filter((s) => Number(s.work_id) === Number(work.id));

                const subHtml = subTopics
                    .map((sub) => {
                        const items = db.dept_items.filter((i) => Number(i.sub_topic_id) === Number(sub.id));

                        const rowsHtml = items
                            .map((item) => {
                                if (activePlanPeriod === '2026-2030') {
                                    const rec =
                                        db.dept_data_2026_2030.find((r) => Number(r.item_id) === Number(item.id)) || {};
                                    return `
                    <tr class="clickable-row" data-edit-item-id="${item.id}" data-edit-dept-id="${work.dept_id}">
                      <td><strong>${escapeHtml(item.title)}</strong></td>
                      <td>${escapeHtml(item.unit || '-')}</td>
                      <td class="num"><strong>${fmtNum(rec.plan_26_30)}</strong></td>
                      <td class="num">${fmtNum(rec.q3_months)}</td>
                      <td class="num">${fmtNum(rec.q6_months)}</td>
                      <td class="num">${fmtNum(rec.q9_months)}</td>
                      <td class="num">${fmtNum(rec.y2026_y1 || rec.y_1_year)}</td>
                      <td class="num">${fmtNum(rec.y_2027)}</td>
                      <td class="num">${fmtNum(rec.y_2028)}</td>
                      <td class="num">${fmtNum(rec.y_2029)}</td>
                      <td class="num">${fmtNum(rec.y_2030)}</td>
                      <td><button type="button" class="btn btn-outline btn-sm">ແກ້ໄຂ</button></td>
                    </tr>
                  `;
                                } else {
                                    const rec =
                                        db.dept_data_records.find((r) => Number(r.item_id) === Number(item.id)) || {};
                                    return `
                    <tr class="clickable-row" data-edit-item-id="${item.id}" data-edit-dept-id="${work.dept_id}">
                      <td><strong>${escapeHtml(item.title)}</strong></td>
                      <td>${escapeHtml(item.unit || '-')}</td>
                      <td class="num">${fmtNum(rec.plan_16_20)}</td>
                      <td class="num"><strong>${fmtNum(rec.plan_21_25)}</strong></td>
                      <td class="num">${fmtNum(rec.y_2021)}</td>
                      <td class="num">${fmtNum(rec.y_2022)}</td>
                      <td class="num">${fmtNum(rec.y_2023)}</td>
                      <td class="num">${fmtNum(rec.y_2024)}</td>
                      <td class="num">${fmtNum(rec.y_2025)}</td>
                      <td class="num">${escapeHtml(rec.custom_sum || '-')}</td>
                      <td><button type="button" class="btn btn-outline btn-sm">ແກ້ໄຂ</button></td>
                    </tr>
                  `;
                                }
                            })
                            .join('');

                        const theadHtml =
                            activePlanPeriod === '2026-2030'
                                ? `<tr>
                    <th>ລາຍການ (dept_items)</th>
                    <th>ຫົວໜ່ວຍ</th>
                    <th class="num">ແຜນ 26–30</th>
                    <th class="num">3 ເດືອນ</th>
                    <th class="num">6 ເດືອນ</th>
                    <th class="num">9 ເດືອນ</th>
                    <th class="num">ປີ 2026</th>
                    <th class="num">ປີ 2027</th>
                    <th class="num">ປີ 2028</th>
                    <th class="num">ປີ 2029</th>
                    <th class="num">ປີ 2030</th>
                    <th>ຈັດການ</th>
                  </tr>`
                                : `<tr>
                    <th>ລາຍການ (dept_items)</th>
                    <th>ຫົວໜ່ວຍ</th>
                    <th class="num">ແຜນ 16–20</th>
                    <th class="num">ແຜນ 21–25</th>
                    <th class="num">2021</th>
                    <th class="num">2022</th>
                    <th class="num">2023</th>
                    <th class="num">2024</th>
                    <th class="num">2025</th>
                    <th class="num">ຜົນລວມ</th>
                    <th>ຈັດການ</th>
                  </tr>`;

                        return `
              <div class="subtopic-block">
                <div class="subtopic-title">${escapeHtml(sub.title)}</div>
                <div class="table-responsive">
                  <table class="editorial-table">
                    <thead>${theadHtml}</thead>
                    <tbody>${rowsHtml || '<tr><td colspan="12">ຍັງບໍ່ມີລາຍການຍ່ອຍ</td></tr>'}</tbody>
                  </table>
                </div>
              </div>
            `;
                    })
                    .join('');

                return `
          <article class="work-group-card">
            <div class="work-group-header">
              <div>
                <div class="article-eyebrow">${escapeHtml(getDeptName(work.dept_id))}</div>
                <h3>${escapeHtml(work.title)}</h3>
              </div>
            </div>
            ${subHtml}
          </article>
        `;
            })
            .join('');

        container.querySelectorAll('[data-edit-item-id]').forEach((row) => {
            row.addEventListener('click', () => {
                openEditDeptDataModal(
                    Number(row.getAttribute('data-edit-item-id')),
                    Number(row.getAttribute('data-edit-dept-id'))
                );
            });
        });
    }

    // --------------------------------------------------------------------------
    // 10. RENDERING: INDUSTRIAL STATISTICS (VIEW 03)
    // --------------------------------------------------------------------------
    function renderIndustryView() {
        const container = document.getElementById('industry-content-container');

        if (activeIndustryMode === 'records') {
            const rows = db.industry_data_records
                .map(
                    (r) => `
          <tr>
            <td>${escapeHtml(r.menu_type)}</td>
            <td><strong>${escapeHtml(r.item_title)}</strong></td>
            <td>${escapeHtml(r.unit || '-')}</td>
            <td>${escapeHtml(r.year_type)} (${escapeHtml(r.m_period)})</td>
            <td class="num">${fmtNum(r.qty_plan)}</td>
            <td class="num">${fmtNum(r.val_plan)}</td>
            <td class="num">${fmtNum(r.qty_actual)}</td>
            <td class="num"><strong>${fmtNum(r.val_actual)}</strong></td>
          </tr>
        `
                )
                .join('');

            container.innerHTML = `
        <div class="work-group-card">
          <h3>ບັນທຶກສັງລວມອຸດສາຫະກຳ-ການຄ້າ (industry_data_records)</h3>
          <div class="table-responsive">
            <table class="editorial-table">
              <thead>
                <tr>
                  <th>ປະເພດເມນູ</th>
                  <th>ລາຍການ</th>
                  <th>ຫົວໜ່ວຍ</th>
                  <th>ໄລຍະແຜນ</th>
                  <th class="num">ປະລິມານແຜນ</th>
                  <th class="num">ມູນຄ່າແຜນ</th>
                  <th class="num">ປະລິມານຈິງ</th>
                  <th class="num">ມູນຄ່າຈິງ</th>
                </tr>
              </thead>
              <tbody>${rows || '<tr><td colspan="8">ຍັງບໍ່ມີຂໍ້ມູນ</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      `;
            return;
        }

        if (db.ind_works.length === 0) {
            container.innerHTML = `<div class="work-group-card"><p>ຍັງບໍ່ມີຂໍ້ມູນໝວດວຽກງານອຸດສາຫະກຳ (ind_works).</p></div>`;
            return;
        }

        container.innerHTML = db.ind_works
            .map((work) => {
                const subs = db.ind_sub_topics.filter((s) => Number(s.work_id) === Number(work.id));
                const subBlocks = subs
                    .map((sub) => {
                        const items = db.ind_items.filter((i) => Number(i.sub_topic_id) === Number(sub.id));

                        if (activeIndustryMode === 'yearly') {
                            const rows = items
                                .map((item) => {
                                    const y =
                                        db.ind_data_yearly.find(
                                            (r) =>
                                                Number(r.item_id) === Number(item.id) &&
                                                Number(r.report_year) === Number(activeIndustryYear)
                                        ) || {};
                                    return `
                    <tr>
                      <td><strong>${escapeHtml(item.title)}</strong></td>
                      <td>${escapeHtml(item.unit || '-')}</td>
                      <td class="num">${fmtNum(y.qty_prev_9m)}</td>
                      <td class="num">${fmtNum(y.val_prev_9m)}</td>
                      <td class="num">${fmtNum(y.qty_plan_curr)}</td>
                      <td class="num">${fmtNum(y.val_plan_curr)}</td>
                      <td class="num"><strong>${fmtNum(y.qty_curr_9m)}</strong></td>
                      <td class="num"><strong>${fmtNum(y.val_curr_9m)}</strong></td>
                      <td class="num">${fmtNum(y.qty_plan_curr_3m)}</td>
                      <td class="num">${fmtNum(y.qty_plan_next)}</td>
                    </tr>
                  `;
                                })
                                .join('');

                            return `
                <div class="subtopic-block">
                  <div class="subtopic-title">${escapeHtml(sub.title)}</div>
                  <div class="table-responsive">
                    <table class="editorial-table">
                      <thead>
                        <tr>
                          <th>ລາຍການຜະລິດຕະພັນ</th>
                          <th>ຫົວໜ່ວຍ</th>
                          <th class="num">ປະລິມານ 9ດ ປີກ່ອນ</th>
                          <th class="num">ມູນຄ່າ 9ດ ປີກ່ອນ</th>
                          <th class="num">ແຜນປີ ${activeIndustryYear} (Q)</th>
                          <th class="num">ແຜນປີ ${activeIndustryYear} (V)</th>
                          <th class="num">ປະຕິບັດ 9ດ (Q)</th>
                          <th class="num">ປະຕິບັດ 9ດ (V)</th>
                          <th class="num">ຄາດຄະເນ 3ດ ທ້າຍປີ</th>
                          <th class="num">ແຜນປີໜ້າ (Q)</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                </div>
              `;
                        } else {
                            const rows = items
                                .map((item) => {
                                    const m =
                                        db.ind_data_monthly.find(
                                            (r) =>
                                                Number(r.item_id) === Number(item.id) &&
                                                Number(r.report_year) === Number(activeIndustryYear)
                                        ) || {};
                                    return `
                    <tr>
                      <td><strong>${escapeHtml(item.title)}</strong></td>
                      <td class="num">${fmtNum(m.plan_q)}</td>
                      <td class="num">${fmtNum(m.m1)}</td>
                      <td class="num">${fmtNum(m.m2)}</td>
                      <td class="num">${fmtNum(m.m3)}</td>
                      <td class="num">${fmtNum(m.m4)}</td>
                      <td class="num">${fmtNum(m.m5)}</td>
                      <td class="num">${fmtNum(m.m6)}</td>
                      <td class="num">${fmtNum(m.m7)}</td>
                      <td class="num">${fmtNum(m.m8)}</td>
                      <td class="num">${fmtNum(m.m9)}</td>
                      <td class="num">${fmtNum(m.m10)}</td>
                      <td class="num">${fmtNum(m.m11)}</td>
                      <td class="num">${fmtNum(m.m12)}</td>
                    </tr>
                  `;
                                })
                                .join('');

                            return `
                <div class="subtopic-block">
                  <div class="subtopic-title">${escapeHtml(sub.title)} (ປະລິມານລາຍເດືອນ M1–M12)</div>
                  <div class="table-responsive">
                    <table class="editorial-table">
                      <thead>
                        <tr>
                          <th>ລາຍການ</th>
                          <th class="num">ແຜນປີ</th>
                          <th class="num">M1</th>
                          <th class="num">M2</th>
                          <th class="num">M3</th>
                          <th class="num">M4</th>
                          <th class="num">M5</th>
                          <th class="num">M6</th>
                          <th class="num">M7</th>
                          <th class="num">M8</th>
                          <th class="num">M9</th>
                          <th class="num">M10</th>
                          <th class="num">M11</th>
                          <th class="num">M12</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                </div>
              `;
                        }
                    })
                    .join('');

                return `
          <article class="work-group-card">
            <div class="work-group-header">
              <div>
                <div class="article-eyebrow">Menu ID: ${work.menu_id}</div>
                <h3>${escapeHtml(work.title)}</h3>
              </div>
            </div>
            ${subBlocks}
          </article>
        `;
            })
            .join('');
    }

    // --------------------------------------------------------------------------
    // 11. RENDERING: DIRECTIONS & DIRECTIVES + RIGHT DETAIL DRAWER (VIEW 04)
    // --------------------------------------------------------------------------
    function renderDirectionsView() {
        const statusFilter = activeDirStatusFilter;

        const dirs = db.directions.filter(
            (d) => statusFilter === 'all' || d.status === statusFilter
        );
        const directives = db.directives.filter(
            (d) => statusFilter === 'all' || d.status === statusFilter
        );

        const dirContainer = document.getElementById('directions-full-list');
        dirContainer.innerHTML =
            dirs
                .map((d) => {
                    const reportCount = db.direction_reports.filter(
                        (r) => Number(r.direction_id) === Number(d.id)
                    ).length;
                    return `
            <article class="dispatch-item" data-open-dir="${d.id}">
              <div class="dispatch-item-top">
                <span class="doc-badge">ເລກທີ ${escapeHtml(d.doc_no || '-')}</span>
                <span class="status-badge status-${escapeHtml(d.status)}">${getStatusLabel(d.status)}</span>
              </div>
              <div class="dispatch-item-title">${escapeHtml(d.title)}</div>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:8px">${escapeHtml(d.detail)}</p>
              <div class="dispatch-item-meta">
                <span>ພະແນກຮັບຜິດຊອບ: ${escapeHtml(getDeptName(d.to_dept_id))}</span>
                <span>ລາຍງານແລ້ວ: ${reportCount} ຄັ້ງ</span>
              </div>
            </article>
          `;
                })
                .join('') || `<p class="sub-hint">ບໍ່ມີຂໍ້ມູນທິດຊີ້ນຳຕາມເງື່ອນໄຂ.</p>`;

        const directiveContainer = document.getElementById('directives-full-list');
        directiveContainer.innerHTML =
            directives
                .map((d) => {
                    const logs = db.directive_progress_logs.filter(
                        (l) => Number(l.directive_id) === Number(d.id)
                    );
                    const latestPct = logs.length > 0 ? logs[logs.length - 1].progress_percent : 0;
                    return `
            <article class="dispatch-item" data-open-directive="${d.id}">
              <div class="dispatch-item-top">
                <span class="doc-badge">ເລກທີ ${escapeHtml(d.doc_no || '-')} • ກຳນົດສົ່ງ: ${escapeHtml(d.due_date || '-')}</span>
                <span class="status-badge status-${escapeHtml(d.status)}">${getStatusLabel(d.status)} (${latestPct}%)</span>
              </div>
              <div class="dispatch-item-title">${escapeHtml(d.title)}</div>
              <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:8px">${escapeHtml(d.detail)}</p>
              <div class="dispatch-item-meta">
                <span>ພະແນກຮັບຜິດຊອບ: ${escapeHtml(getDeptName(d.to_dept_id))}</span>
                <span>ຄວາມຄືບໜ້າ: ${latestPct}%</span>
              </div>
            </article>
          `;
                })
                .join('') || `<p class="sub-hint">ບໍ່ມີຂໍ້ມູນຄຳສັ່ງແນະນຳຕາມເງື່ອນໄຂ.</p>`;

        dirContainer.querySelectorAll('[data-open-dir]').forEach((el) => {
            el.addEventListener('click', () =>
                openDirectionDetailDrawer(Number(el.getAttribute('data-open-dir')))
            );
        });

        directiveContainer.querySelectorAll('[data-open-directive]').forEach((el) => {
            el.addEventListener('click', () =>
                openDirectiveDetailDrawer(Number(el.getAttribute('data-open-directive')))
            );
        });
    }

    function openDirectionDetailDrawer(directionId) {
        const dir = db.directions.find((d) => Number(d.id) === Number(directionId));
        if (!dir) return;

        const reports = db.direction_reports.filter(
            (r) => Number(r.direction_id) === Number(directionId)
        );

        const timelineHtml =
            reports
                .map(
                    (r) => `
          <div class="timeline-entry">
            <div class="timeline-entry-meta">
              <span>ໂດຍ: ${escapeHtml(getUserName(r.created_by))} • ${getStatusLabel(r.status_update)}</span>
              <span>${new Date(r.created_at).toLocaleDateString('lo-LA')}</span>
            </div>
            <div>${escapeHtml(r.report_text)}</div>
          </div>
        `
                )
                .join('') || `<p class="sub-hint">ຍັງບໍ່ມີບົດລາຍງານຄວາມຄືບໜ້າ.</p>`;

        const bodyHtml = `
      <div class="drawer-user-box">
        <div class="drawer-user-title">ເລກທີ ${escapeHtml(dir.doc_no || '-')} (${escapeHtml(dir.doc_date || '-')})</div>
        <div class="drawer-user-sub">
          ພະແນກຮັບຜິດຊອບ: ${escapeHtml(getDeptName(dir.to_dept_id))} • ສະຖານະ: <strong>${getStatusLabel(dir.status)}</strong>
        </div>
      </div>

      <div class="form-group">
        <label>ເນື້ອໃນທິດຊີ້ນຳ (directions.detail)</label>
        <p style="font-size:0.9rem;background:var(--bg-paper);padding:12px;border:1px solid var(--border-hairline)">
          ${escapeHtml(dir.detail)}
        </p>
      </div>

      <div class="drawer-divider"></div>

      <h4>ປະຫວັດການລາຍງານຜົນ (direction_reports)</h4>
      <div class="timeline-list">${timelineHtml}</div>

      <div class="drawer-divider"></div>

      <form id="drawer-direction-report-form" class="stacked-form">
        <h4>ບັນທຶກລາຍງານຜົນການຈັດຕັ້ງປະຕິບັດ</h4>
        <div class="form-group">
          <label for="dir-report-status">ປັບປຸງສະຖານະ</label>
          <select id="dir-report-status" required>
            <option value="pending" ${dir.status === 'pending' ? 'selected' : ''}>ລໍຖ້າດຳເນີນການ (pending)</option>
            <option value="in_progress" ${dir.status === 'in_progress' ? 'selected' : ''}>ກຳລັງປະຕິບັດ (in_progress)</option>
            <option value="completed" ${dir.status === 'completed' ? 'selected' : ''}>ສຳເລັດແລ້ວ (completed)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="dir-report-text">ເນື້ອໃນລາຍງານ</label>
          <textarea id="dir-report-text" rows="3" placeholder="ລະບຸຜົນການຈັດຕັ້ງປະຕິບັດ..." required></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-full">ບັນທຶກລາຍງານ</button>
      </form>
    `;

        openDetailDrawer('ລາຍລະອຽດທິດຊີ້ນຳ (directions)', dir.title, bodyHtml);

        document.getElementById('drawer-direction-report-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const statusUpdate = document.getElementById('dir-report-status').value;
            const reportText = document.getElementById('dir-report-text').value.trim();
            if (!reportText) return;

            try {
                await dbInsert('direction_reports', {
                    direction_id: dir.id,
                    report_text: reportText,
                    status_update: statusUpdate,
                    created_by: currentUser.id
                });
                await dbUpdateById('directions', dir.id, { status: statusUpdate });
                showToast('ບັນທຶກລາຍງານທິດຊີ້ນຳສຳເລັດ');
                openDirectionDetailDrawer(dir.id);
                renderMagazineFrontPage();
                if (activeView === 'directions') renderDirectionsView();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    function openDirectiveDetailDrawer(directiveId) {
        const item = db.directives.find((d) => Number(d.id) === Number(directiveId));
        if (!item) return;

        const logs = db.directive_progress_logs.filter(
            (l) => Number(l.directive_id) === Number(directiveId)
        );
        const currentPct = logs.length > 0 ? logs[logs.length - 1].progress_percent : 0;

        const timelineHtml =
            logs
                .map(
                    (l) => `
          <div class="timeline-entry">
            <div class="timeline-entry-meta">
              <span>ຄວາມຄືບໜ້າ: <strong>${l.progress_percent}%</strong> (${getStatusLabel(l.status_update)})</span>
              <span>${new Date(l.created_at).toLocaleDateString('lo-LA')}</span>
            </div>
            <div>${escapeHtml(l.report_text)}</div>
          </div>
        `
                )
                .join('') || `<p class="sub-hint">ຍັງບໍ່ມີບັນທຶກຄວາມຄືບໜ້າ.</p>`;

        const bodyHtml = `
      <div class="drawer-user-box">
        <div class="drawer-user-title">ເລກທີ ${escapeHtml(item.doc_no || '-')} • ກຳນົດສົ່ງ: ${escapeHtml(item.due_date || '-')}</div>
        <div class="drawer-user-sub">
          ພະແນກ: ${escapeHtml(getDeptName(item.to_dept_id))} • ຄວາມຄືບໜ້າລ່າສຸດ: <strong>${currentPct}%</strong>
        </div>
      </div>

      <div class="form-group">
        <label>ເນື້ອໃນຄຳສັ່ງແນະນຳ (directives.detail)</label>
        <p style="font-size:0.9rem;background:var(--bg-paper);padding:12px;border:1px solid var(--border-hairline)">
          ${escapeHtml(item.detail)}
        </p>
      </div>

      <div class="drawer-divider"></div>

      <h4>ບັນທຶກຄວາມຄືບໜ້າ (directive_progress_logs)</h4>
      <div class="timeline-list">${timelineHtml}</div>

      <div class="drawer-divider"></div>

      <form id="drawer-directive-log-form" class="stacked-form">
        <h4>ອັບເດດຄວາມຄືບໜ້າຄຳສັ່ງແນະນຳ</h4>
        <div class="form-grid-2">
          <div class="form-group">
            <label for="dir-log-percent">ເປີເຊັນສຳເລັດ (0 - 100%)</label>
            <input type="number" id="dir-log-percent" min="0" max="100" step="5" value="${currentPct}" required />
          </div>
          <div class="form-group">
            <label for="dir-log-status">ສະຖານະ</label>
            <select id="dir-log-status" required>
              <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>ລໍຖ້າດຳເນີນການ</option>
              <option value="in_progress" ${item.status === 'in_progress' ? 'selected' : ''}>ກຳລັງປະຕິບັດ</option>
              <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>ສຳເລັດແລ້ວ</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="dir-log-text">ລາຍລະອຽດຄວາມຄືບໜ້າ</label>
          <textarea id="dir-log-text" rows="3" placeholder="ລະບຸຜົນການຈັດຕັ້ງປະຕິບັດ..." required></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-full">ບັນທຶກຄວາມຄືບໜ້າ</button>
      </form>
    `;

        openDetailDrawer('ລາຍລະອຽດຄຳສັ່ງແນະນຳ (directives)', item.title, bodyHtml);

        document.getElementById('drawer-directive-log-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const pct = Number(document.getElementById('dir-log-percent').value) || 0;
            const statusUpdate = document.getElementById('dir-log-status').value;
            const reportText = document.getElementById('dir-log-text').value.trim();
            if (!reportText) return;

            try {
                await dbInsert('directive_progress_logs', {
                    directive_id: item.id,
                    report_text: reportText,
                    progress_percent: pct,
                    status_update: statusUpdate,
                    created_by: currentUser.id
                });
                await dbUpdateById('directives', item.id, { status: statusUpdate });
                showToast('ອັບເດດຄວາມຄືບໜ້າຄຳສັ່ງແນະນຳສຳເລັດ');
                openDirectiveDetailDrawer(item.id);
                renderMagazineFrontPage();
                if (activeView === 'directions') renderDirectionsView();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    // --------------------------------------------------------------------------
    // 12. RENDERING: PDF DOCUMENTS, DEPARTMENTS, DISTRICTS & USERS (VIEW 05)
    // --------------------------------------------------------------------------
    function renderDocumentsAndAdminView() {
        const pdfTbody = document.getElementById('pdf-documents-tbody');
        pdfTbody.innerHTML =
            db.pdf_documents
                .map(
                    (doc) => `
          <tr>
            <td><span class="doc-badge">${escapeHtml(doc.doc_number)}</span></td>
            <td>${escapeHtml(doc.doc_content)}</td>
            <td><code>${escapeHtml(doc.file_path)}</code></td>
            <td>${new Date(doc.created_at).toLocaleDateString('lo-LA')}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-view-pdf="${doc.id}">ເບິ່ງລາຍລະອຽດ</button>
            </td>
          </tr>
        `
                )
                .join('') || `<tr><td colspan="5">ຍັງບໍ່ມີເອກະສານ PDF</td></tr>`;

        pdfTbody.querySelectorAll('[data-view-pdf]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const doc = db.pdf_documents.find(
                    (d) => Number(d.id) === Number(btn.getAttribute('data-view-pdf'))
                );
                if (!doc) return;
                openDetailDrawer(
                    'ເອກະສານ PDF (pdf_documents)',
                    doc.doc_number,
                    `
            <div class="drawer-user-box">
              <div class="drawer-user-title">ເລກທີເອກະສານ: ${escapeHtml(doc.doc_number)}</div>
              <div class="drawer-user-sub">ທີ່ຢູ່ໄຟລ໌: <code>${escapeHtml(doc.file_path)}</code></div>
            </div>
            <div class="form-group">
              <label>ເນື້ອໃນເອກະສານ</label>
              <p style="background:var(--bg-paper);padding:14px;border:1px solid var(--border-hairline)">
                ${escapeHtml(doc.doc_content)}
              </p>
            </div>
          `
                );
            });
        });

        const deptList = document.getElementById('departments-admin-list');
        deptList.innerHTML =
            db.departments
                .map(
                    (d) => `
          <li>
            <span>${escapeHtml(d.name)}</span>
            <code>${escapeHtml(d.code || 'N/A')}</code>
          </li>
        `
                )
                .join('') || `<li>ຍັງບໍ່ມີຂໍ້ມູນພະແນກການ</li>`;

        const distList = document.getElementById('districts-admin-list');
        distList.innerHTML =
            db.districts
                .map(
                    (d) => `
          <li>
            <span>${escapeHtml(d.name)}</span>
            <span style="font-size:0.78rem;color:var(--text-secondary)">ID: ${d.id}</span>
          </li>
        `
                )
                .join('') || `<li>ຍັງບໍ່ມີຂໍ້ມູນເມືອງ</li>`;

        const usersTbody = document.getElementById('users-admin-tbody');
        usersTbody.innerHTML =
            db.users
                .map(
                    (u) => `
          <tr>
            <td><strong>${escapeHtml(u.username)}</strong></td>
            <td><span class="status-badge ${u.role === 'admin' ? 'status-completed' : 'status-in_progress'}">${escapeHtml(u.role)}</span></td>
            <td>${escapeHtml(u.department || '-')}</td>
            <td>${escapeHtml(getDistrictName(u.district_id))}</td>
            <td>${Number(u.can_send_dir) === 1 ? 'ອະນຸຍາດ (1)' : 'ບໍ່ອະນຸຍາດ (0)'}</td>
            <td><code>${escapeHtml(u.allowed_menus || 'all')}</code></td>
          </tr>
        `
                )
                .join('') || `<tr><td colspan="6">ຍັງບໍ່ມີຂໍ້ມູນຜູ້ໃຊ້</td></tr>`;
    }

    // --------------------------------------------------------------------------
    // 13. MODALS FOR CREATING & EDITING RECORDS
    // --------------------------------------------------------------------------
    function openSupabaseConfigModal() {
        const savedUrl = normalizeSupabaseUrl(localStorage.getItem('sb_url') || DEFAULT_SUPABASE_URL);
        const savedKey = localStorage.getItem('sb_anon_key') || DEFAULT_SUPABASE_ANON_KEY;

        openModal(
            'ການເຊື່ອມຕໍ່ຖານຂໍ້ມູນ',
            'ຕັ້ງຄ່າ Supabase Project (URL & Publishable Key)',
            `
        <form id="supabase-config-form" class="stacked-form">
          <p class="sub-hint">
            ລະບົບໄດ້ເຊື່ອມຕໍ່ກັບ Project URL ແລະ Publishable Key ຂອງທ່ານໄວ້ແລ້ວ. ທ່ານສາມາດປັບປ່ຽນຄ່າໄດ້ທີ່ນີ້.
          </p>
          <div class="form-group">
            <label for="sb-url-input">SUPABASE_URL</label>
            <input type="text" id="sb-url-input" value="${escapeHtml(savedUrl)}" placeholder="https://teplgghrwhxnnwwsalli.supabase.co" />
          </div>
          <div class="form-group">
            <label for="sb-key-input">SUPABASE_PUBLISHABLE_KEY</label>
            <textarea id="sb-key-input" rows="3" placeholder="sb_publishable_...">${escapeHtml(savedKey)}</textarea>
          </div>
          <div class="modal-actions">
            <button type="button" id="reset-sb-default-btn" class="btn btn-outline">ຄືນຄ່າເລີ່ມຕົ້ນ</button>
            <button type="submit" class="btn btn-primary">ບັນທຶກ ແລະ ເຊື່ອມຕໍ່</button>
          </div>
        </form>
      `
        );

        document.getElementById('reset-sb-default-btn').addEventListener('click', async () => {
            localStorage.removeItem('sb_url');
            localStorage.removeItem('sb_anon_key');
            initSupabaseClient();
            closeModal();
            if (isLiveSupabase) await syncFromSupabase();
        });

        document.getElementById('supabase-config-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const url = normalizeSupabaseUrl(document.getElementById('sb-url-input').value);
            const key = document.getElementById('sb-key-input').value.trim();
            localStorage.setItem('sb_url', url);
            localStorage.setItem('sb_anon_key', key);
            initSupabaseClient();
            closeModal();
            if (isLiveSupabase) {
                await syncFromSupabase();
                if (currentUser) switchView(activeView);
            }
        });
    }

    function openCreateDirectionOrDirectiveModal() {
        const deptOptions = db.departments
            .map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`)
            .join('');

        openModal(
            'ການສັ່ງການ ແລະ ມອບໝາຍວຽກ',
            'ອອກທິດຊີ້ນຳ (directions) ຫຼື ຄຳສັ່ງແນະນຳ (directives)',
            `
        <form id="create-dir-modal-form" class="stacked-form">
          <div class="form-grid-2">
            <div class="form-group">
              <label for="dir-record-type">ປະເພດເອກະສານ</label>
              <select id="dir-record-type">
                <option value="direction">ທິດຊີ້ນຳ (directions)</option>
                <option value="directive">ຄຳສັ່ງແນະນຳ (directives)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="dir-to-dept">ສົ່ງເຖິງພະແນກການ (to_dept_id)</label>
              <select id="dir-to-dept" required>${deptOptions}</select>
            </div>
          </div>

          <div class="form-grid-3">
            <div class="form-group">
              <label for="dir-doc-no">ເລກທີເອກະສານ (doc_no)</label>
              <input type="text" id="dir-doc-no" placeholder="ຕົວຢ່າງ: 089/ທຊນ" required />
            </div>
            <div class="form-group">
              <label for="dir-doc-date">ລົງວັນທີ (doc_date)</label>
              <input type="date" id="dir-doc-date" value="2026-11-26" required />
            </div>
            <div class="form-group" id="dir-due-date-group" style="display:none;">
              <label for="dir-due-date">ກຳນົດສົ່ງ (due_date)</label>
              <input type="date" id="dir-due-date" value="2026-12-30" />
            </div>
          </div>

          <div class="form-group">
            <label for="dir-title">ຫົວຂໍ້ເລື່ອງ (title)</label>
            <input type="text" id="dir-title" placeholder="ປ້ອນຫົວຂໍ້ທິດຊີ້ນຳ ຫຼື ຄຳສັ່ງແນະນຳ..." required />
          </div>

          <div class="form-group">
            <label for="dir-detail">ເນື້ອໃນລາຍລະອຽດ (detail)</label>
            <textarea id="dir-detail" rows="4" placeholder="ປ້ອນລາຍລະອຽດການມອບໝາຍວຽກ..." required></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('close-modal-btn').click()">ຍົກເລີກ</button>
            <button type="submit" class="btn btn-primary">ບັນທຶກ ແລະ ສົ່ງອອກ</button>
          </div>
        </form>
      `
        );

        const typeSel = document.getElementById('dir-record-type');
        const dueGroup = document.getElementById('dir-due-date-group');
        typeSel.addEventListener('change', () => {
            dueGroup.style.display = typeSel.value === 'directive' ? 'block' : 'none';
        });

        document.getElementById('create-dir-modal-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const recordType = typeSel.value;
            const basePayload = {
                doc_no: document.getElementById('dir-doc-no').value.trim(),
                doc_date: document.getElementById('dir-doc-date').value,
                title: document.getElementById('dir-title').value.trim(),
                detail: document.getElementById('dir-detail').value.trim(),
                to_dept_id: Number(document.getElementById('dir-to-dept').value),
                created_by: currentUser.id,
                status: 'pending'
            };

            try {
                if (recordType === 'direction') {
                    await dbInsert('directions', basePayload);
                    showToast('ບັນທຶກທິດຊີ້ນຳໃໝ່ສຳເລັດ');
                } else {
                    await dbInsert('directives', {
                        ...basePayload,
                        due_date: document.getElementById('dir-due-date').value || null
                    });
                    showToast('ບັນທຶກຄຳສັ່ງແນະນຳໃໝ່ສຳເລັດ');
                }
                closeModal();
                renderMagazineFrontPage();
                if (activeView === 'directions') renderDirectionsView();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    function openEditDeptDataModal(itemId, deptId) {
        const item = db.dept_items.find((i) => Number(i.id) === Number(itemId));
        if (!item) return;

        const rOld =
            db.dept_data_records.find(
                (r) => Number(r.item_id) === Number(itemId) && Number(r.dept_id) === Number(deptId)
            ) || {};
        const rNew =
            db.dept_data_2026_2030.find(
                (r) => Number(r.item_id) === Number(itemId) && Number(r.dept_id) === Number(deptId)
            ) || {};

        openModal(
            `${getDeptName(deptId)} • ຫົວໜ່ວຍ: ${item.unit || '-'}`,
            `ແກ້ໄຂຕົວເລກ: ${item.title}`,
            `
        <form id="edit-dept-data-form" class="stacked-form">
          <h4>1. ຂໍ້ມູນແຜນ 5 ປີ (dept_data_records: 2021–2025)</h4>
          <div class="form-grid-3">
            <div class="form-group">
              <label>ແຜນ 2016–2020</label>
              <input type="number" step="any" id="ed-plan-16-20" value="${rOld.plan_16_20 || 0}" />
            </div>
            <div class="form-group">
              <label>ແຜນ 2021–2025</label>
              <input type="number" step="any" id="ed-plan-21-25" value="${rOld.plan_21_25 || 0}" />
            </div>
            <div class="form-group">
              <label>ປະຕິບັດ ປີ 2025</label>
              <input type="number" step="any" id="ed-y-2025" value="${rOld.y_2025 || 0}" />
            </div>
          </div>

          <div class="drawer-divider"></div>

          <h4>2. ຄາດໝາຍສູ້ຊົນ 5 ປີ ໃໝ່ (dept_data_2026_2030)</h4>
          <div class="form-grid-3">
            <div class="form-group">
              <label>ແຜນ 2026–2030</label>
              <input type="number" step="any" id="ed-plan-26-30" value="${rNew.plan_26_30 || 0}" />
            </div>
            <div class="form-group">
              <label>3 ເດືອນ (q3_months)</label>
              <input type="number" step="any" id="ed-q3" value="${rNew.q3_months || 0}" />
            </div>
            <div class="form-group">
              <label>6 ເດືອນ (q6_months)</label>
              <input type="number" step="any" id="ed-q6" value="${rNew.q6_months || 0}" />
            </div>
            <div class="form-group">
              <label>9 ເດືອນ (q9_months)</label>
              <input type="number" step="any" id="ed-q9" value="${rNew.q9_months || 0}" />
            </div>
            <div class="form-group">
              <label>ປີ 2026 (y2026_y1)</label>
              <input type="number" step="any" id="ed-y2026" value="${rNew.y2026_y1 || rNew.y_1_year || 0}" />
            </div>
            <div class="form-group">
              <label>ປີ 2027 (y_2027)</label>
              <input type="number" step="any" id="ed-y2027" value="${rNew.y_2027 || 0}" />
            </div>
            <div class="form-group">
              <label>ປີ 2028 (y_2028)</label>
              <input type="number" step="any" id="ed-y2028" value="${rNew.y_2028 || 0}" />
            </div>
            <div class="form-group">
              <label>ປີ 2029 (y_2029)</label>
              <input type="number" step="any" id="ed-y2029" value="${rNew.y_2029 || 0}" />
            </div>
            <div class="form-group">
              <label>ປີ 2030 (y_2030)</label>
              <input type="number" step="any" id="ed-y2030" value="${rNew.y_2030 || 0}" />
            </div>
          </div>

          <div class="form-group">
            <label>ໝາຍເຫດ (note)</label>
            <input type="text" id="ed-note" value="${escapeHtml(rNew.note || '')}" />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('close-modal-btn').click()">ຍົກເລີກ</button>
            <button type="submit" class="btn btn-primary">ບັນທຶກຕົວເລກ</button>
          </div>
        </form>
      `
        );

        document.getElementById('edit-dept-data-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await dbUpsert(
                    'dept_data_records',
                    {
                        item_id: itemId,
                        dept_id: deptId,
                        plan_16_20: Number(document.getElementById('ed-plan-16-20').value) || 0,
                        plan_21_25: Number(document.getElementById('ed-plan-21-25').value) || 0,
                        y_2025: Number(document.getElementById('ed-y-2025').value) || 0
                    },
                    'item_id,dept_id'
                );

                const y2026Val = Number(document.getElementById('ed-y2026').value) || 0;
                await dbUpsert(
                    'dept_data_2026_2030',
                    {
                        item_id: itemId,
                        dept_id: deptId,
                        plan_26_30: Number(document.getElementById('ed-plan-26-30').value) || 0,
                        q3_months: Number(document.getElementById('ed-q3').value) || 0,
                        q6_months: Number(document.getElementById('ed-q6').value) || 0,
                        q9_months: Number(document.getElementById('ed-q9').value) || 0,
                        y_1_year: y2026Val,
                        y2026_y1: y2026Val,
                        y_2027: Number(document.getElementById('ed-y2027').value) || 0,
                        y_2028: Number(document.getElementById('ed-y2028').value) || 0,
                        y_2029: Number(document.getElementById('ed-y2029').value) || 0,
                        y_2030: Number(document.getElementById('ed-y2030').value) || 0,
                        note: document.getElementById('ed-note').value.trim()
                    },
                    'item_id,dept_id'
                );

                closeModal();
                showToast('ອັບເດດຕົວເລກແຜນການສຳເລັດ');
                renderMagazineFrontPage();
                if (activeView === 'dept-plans') renderDeptPlansView();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    function openAddPdfModal() {
        openModal(
            'ຄັງເອກະສານທາງການ',
            'ເພີ່ມເອກະສານ PDF (pdf_documents)',
            `
        <form id="add-pdf-form" class="stacked-form">
          <div class="form-group">
            <label>ເລກທີເອກະສານ (doc_number)</label>
            <input type="text" id="pdf-doc-number" placeholder="ຕົວຢ່າງ: 045/ອຄ-2026" required />
          </div>
          <div class="form-group">
            <label>ທີ່ຢູ່ໄຟລ໌ (file_path)</label>
            <input type="text" id="pdf-file-path" placeholder="/storage/docs/report_2026.pdf" required />
          </div>
          <div class="form-group">
            <label>ເນື້ອໃນຫຍໍ້ (doc_content)</label>
            <textarea id="pdf-doc-content" rows="3" required></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('close-modal-btn').click()">ຍົກເລີກ</button>
            <button type="submit" class="btn btn-primary">ບັນທຶກເອກະສານ</button>
          </div>
        </form>
      `
        );

        document.getElementById('add-pdf-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await dbInsert('pdf_documents', {
                    doc_number: document.getElementById('pdf-doc-number').value.trim(),
                    file_path: document.getElementById('pdf-file-path').value.trim(),
                    doc_content: document.getElementById('pdf-doc-content').value.trim()
                });
                closeModal();
                showToast('ເພີ່ມເອກະສານ PDF ສຳເລັດ');
                renderDocumentsAndAdminView();
                renderMagazineFrontPage();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    function openAddOrgOrUserModal() {
        const distOptions = db.districts
            .map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`)
            .join('');
        const deptOptions = db.departments
            .map((d) => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`)
            .join('');

        openModal(
            'ການຈັດການໂຄງປະກອບ',
            'ເພີ່ມພະແນກການ, ເມືອງ ຫຼື ຜູ້ໃຊ້ລະບົບ',
            `
        <form id="add-user-org-form" class="stacked-form">
          <h4>ເພີ່ມບັນຊີຜູ້ໃຊ້ໃໝ່ (users)</h4>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Username</label>
              <input type="text" id="new-u-name" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="text" id="new-u-pass" value="123456" required />
            </div>
            <div class="form-group">
              <label>Role</label>
              <select id="new-u-role">
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div class="form-group">
              <label>ສິດສົ່ງທິດຊີ້ນຳ (can_send_dir)</label>
              <select id="new-u-cansend">
                <option value="1">1 (ສົ່ງໄດ້)</option>
                <option value="0">0 (ຮັບລາຍງານຢ່າງດຽວ)</option>
              </select>
            </div>
            <div class="form-group">
              <label>ພະແນກ (department)</label>
              <select id="new-u-dept">${deptOptions}</select>
            </div>
            <div class="form-group">
              <label>ເມືອງ (district_id)</label>
              <select id="new-u-dist">${distOptions}</select>
            </div>
          </div>
          <div class="form-group">
            <label>ເມນູທີ່ອະນຸຍາດ (allowed_menus)</label>
            <input type="text" id="new-u-menus" value="magazine,dept-plans,industry,directions,documents" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('close-modal-btn').click()">ຍົກເລີກ</button>
            <button type="submit" class="btn btn-primary">ສ້າງຜູ້ໃຊ້ໃໝ່</button>
          </div>
        </form>
      `
        );

        document.getElementById('add-user-org-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await dbInsert('users', {
                    username: document.getElementById('new-u-name').value.trim(),
                    password: document.getElementById('new-u-pass').value,
                    role: document.getElementById('new-u-role').value,
                    department: document.getElementById('new-u-dept').value,
                    district_id: Number(document.getElementById('new-u-dist').value) || null,
                    can_send_dir: Number(document.getElementById('new-u-cansend').value),
                    allowed_menus: document.getElementById('new-u-menus').value.trim()
                });
                closeModal();
                showToast('ເພີ່ມບັນຊີຜູ້ໃຊ້ສຳເລັດ');
                renderDocumentsAndAdminView();
            } catch (err) {
                showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
            }
        });
    }

    // --------------------------------------------------------------------------
    // 14. EVENT LISTENERS & INITIALIZATION
    // --------------------------------------------------------------------------
    function bindEvents() {
        document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);

        document.querySelectorAll('[data-demo-user]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.getElementById('login-username').value = btn.getAttribute('data-demo-user');
                document.getElementById('login-password').value = btn.getAttribute('data-demo-pass');
            });
        });

        document.getElementById('logout-btn').addEventListener('click', handleLogout);
        document.getElementById('drawer-logout-btn').addEventListener('click', handleLogout);

        document.getElementById('open-supabase-config-btn').addEventListener('click', openSupabaseConfigModal);
        document.getElementById('top-config-btn').addEventListener('click', openSupabaseConfigModal);

        document.getElementById('refresh-data-btn').addEventListener('click', async () => {
            if (isLiveSupabase) {
                await syncFromSupabase();
            } else {
                db = loadLocalDB();
                showToast('ໂຫຼດຂໍ້ມູນສຳຮອງຄືນໃໝ່ແລ້ວ');
            }
            switchView(activeView);
        });

        document.querySelectorAll('.nav-tab').forEach((tab) => {
            tab.addEventListener('click', () => switchView(tab.getAttribute('data-view')));
        });

        document.querySelectorAll('[data-jump-view]').forEach((btn) => {
            btn.addEventListener('click', () => switchView(btn.getAttribute('data-jump-view')));
        });

        document.getElementById('open-nav-drawer-btn').addEventListener('click', openNavDrawer);
        document.querySelectorAll('.drawer-nav-item').forEach((item) => {
            item.addEventListener('click', () => {
                const view = item.getAttribute('data-drawer-view');
                closeAllDrawers();
                switchView(view);
            });
        });

        document.getElementById('drawer-backdrop').addEventListener('click', closeAllDrawers);
        document.querySelectorAll('[data-close-drawers]').forEach((btn) => {
            btn.addEventListener('click', closeAllDrawers);
        });

        document.getElementById('close-modal-btn').addEventListener('click', closeModal);
        document.getElementById('modal-backdrop').addEventListener('click', (e) => {
            if (e.target.id === 'modal-backdrop') closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeAllDrawers();
                closeModal();
            }
        });

        document.getElementById('global-dept-filter').addEventListener('change', (e) => {
            activeDeptFilter = e.target.value;
            document.getElementById('dept-plan-filter').value = activeDeptFilter;
            renderMagazineFrontPage();
        });

        document.getElementById('dept-plan-filter').addEventListener('change', (e) => {
            activeDeptFilter = e.target.value;
            document.getElementById('global-dept-filter').value = activeDeptFilter;
            renderDeptPlansView();
        });

        document.querySelectorAll('[data-plan-period]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-plan-period]').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                activePlanPeriod = btn.getAttribute('data-plan-period');
                renderDeptPlansView();
            });
        });

        document.querySelectorAll('[data-ind-mode]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-ind-mode]').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                activeIndustryMode = btn.getAttribute('data-ind-mode');
                renderIndustryView();
            });
        });

        document.getElementById('industry-year-select').addEventListener('change', (e) => {
            activeIndustryYear = Number(e.target.value);
            renderIndustryView();
        });

        document.getElementById('dir-status-filter').addEventListener('change', (e) => {
            activeDirStatusFilter = e.target.value;
            renderDirectionsView();
        });

        document.getElementById('quick-new-direction-btn').addEventListener('click', openCreateDirectionOrDirectiveModal);
        document.getElementById('open-create-direction-modal-btn').addEventListener('click', openCreateDirectionOrDirectiveModal);
        document.getElementById('drawer-new-dir-btn').addEventListener('click', () => {
            closeAllDrawers();
            openCreateDirectionOrDirectiveModal();
        });

        document.getElementById('open-add-dept-work-btn').addEventListener('click', () => {
            const firstItem = db.dept_items[0];
            if (firstItem) openEditDeptDataModal(firstItem.id, 1);
        });

        document.getElementById('open-add-industry-btn').addEventListener('click', () => {
            openModal(
                'ສະຖິຕິອຸດສາຫະກຳ',
                'ບັນທຶກຂໍ້ມູນລວມ (industry_data_records)',
                `
          <form id="add-ind-record-form" class="stacked-form">
            <div class="form-grid-2">
              <div class="form-group">
                <label>ປະເພດເມນູ (menu_type)</label>
                <input type="number" id="ind-rec-menu" value="1" required />
              </div>
              <div class="form-group">
                <label>ຫົວໜ່ວຍ (unit)</label>
                <input type="text" id="ind-rec-unit" value="ຕື້ກີບ" />
              </div>
            </div>
            <div class="form-group">
              <label>ຊື່ລາຍການ (item_title)</label>
              <input type="text" id="ind-rec-title" required />
            </div>
            <div class="form-grid-2">
              <div class="form-group">
                <label>ປະລິມານແຜນ (qty_plan)</label>
                <input type="number" step="any" id="ind-rec-qp" value="0" />
              </div>
              <div class="form-group">
                <label>ມູນຄ່າແຜນ (val_plan)</label>
                <input type="number" step="any" id="ind-rec-vp" value="0" />
              </div>
              <div class="form-group">
                <label>ປະລິມານຈິງ (qty_actual)</label>
                <input type="number" step="any" id="ind-rec-qa" value="0" />
              </div>
              <div class="form-group">
                <label>ມູນຄ່າຈິງ (val_actual)</label>
                <input type="number" step="any" id="ind-rec-va" value="0" />
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-outline" onclick="document.getElementById('close-modal-btn').click()">ຍົກເລີກ</button>
              <button type="submit" class="btn btn-primary">ບັນທຶກ</button>
            </div>
          </form>
        `
            );

            document.getElementById('add-ind-record-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    await dbInsert('industry_data_records', {
                        menu_type: Number(document.getElementById('ind-rec-menu').value) || 1,
                        item_title: document.getElementById('ind-rec-title').value.trim(),
                        unit: document.getElementById('ind-rec-unit').value.trim(),
                        year_type: '2026-2030',
                        m_period: activeIndustryYear,
                        qty_plan: Number(document.getElementById('ind-rec-qp').value) || 0,
                        val_plan: Number(document.getElementById('ind-rec-vp').value) || 0,
                        qty_actual: Number(document.getElementById('ind-rec-qa').value) || 0,
                        val_actual: Number(document.getElementById('ind-rec-va').value) || 0
                    });
                    closeModal();
                    activeIndustryMode = 'records';
                    renderIndustryView();
                    showToast('ບັນທຶກຂໍ້ມູນອຸດສາຫະກຳສຳເລັດ');
                } catch (err) {
                    showToast('ເກີດຂໍ້ຜິດພາດ: ' + err.message);
                }
            });
        });

        document.getElementById('open-add-pdf-btn').addEventListener('click', openAddPdfModal);
        document.getElementById('open-add-org-btn').addEventListener('click', openAddOrgOrUserModal);
    }

    // Boot Application
    document.addEventListener('DOMContentLoaded', async () => {
        initSupabaseClient();
        bindEvents();

        if (isLiveSupabase) {
            await syncFromSupabase();
        }

        if (currentUser) {
            enterApplication();
        }
    });
})();