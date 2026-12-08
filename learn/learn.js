function syncLearnState() {
  // Purge legacy deleted course enrollments (e.g. java)
  try {
    if (typeof state !== 'undefined' && state.learning?.enrollments?.java) {
      delete state.learning.enrollments.java;
    }
  } catch(e) {}
  try {
    let raw = localStorage.getItem('becreator_v1') || localStorage.getItem('dayflow_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.learning) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          state.learning.enrollments = { ...state.learning.enrollments, ...parsed.learning.enrollments };
        }
      }
    }
  } catch(e) {}

    // Backup state sync directly from java_at_a_glance_done_v1
  try {
    const javaRefDoneStr = localStorage.getItem('java_at_a_glance_done_v1');
    if (javaRefDoneStr) {
      const parsedProgress = JSON.parse(javaRefDoneStr);
      if (parsedProgress && typeof parsedProgress === 'object') {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          
          const dsRead = Object.keys(parsedProgress.ds || {}).filter(k=>parsedProgress.ds[k]).length;
          const algoRead = Object.keys(parsedProgress.algo || {}).filter(k=>parsedProgress.algo[k]).length;
          const cheatsheetRead = parsedProgress.cheatsheet ? 1 : 0;
          const readTotal = dsRead + algoRead + cheatsheetRead;
          const pct = Math.round((readTotal / 24) * 100);
          
          const existing = state.learning.enrollments.java_at_a_glance || {};
          state.learning.enrollments.java_at_a_glance = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: Object.keys(parsedProgress.ds || {}).filter(k=>parsedProgress.ds[k]).concat(Object.keys(parsedProgress.algo || {}).filter(k=>parsedProgress.algo[k])),
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}

  // Backup state sync directly from blind75_done_v1
  try {
    const b75DoneStr = localStorage.getItem('blind75_done_v1');
    if (b75DoneStr) {
      const doneArr = JSON.parse(b75DoneStr);
      if (Array.isArray(doneArr)) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          
          const existing = state.learning.enrollments.blind75 || {};
          const pct = Math.round((doneArr.length / 75) * 100);
          state.learning.enrollments.blind75 = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: doneArr,
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}

  // Backup state sync directly from High_level_design_done_v1
  try {
    const hldDoneStr = localStorage.getItem('High_level_design_done_v1') || localStorage.getItem('hld_course_done_v1');
    if (hldDoneStr) {
      const doneArr = JSON.parse(hldDoneStr);
      if (Array.isArray(doneArr)) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          
          const existing = state.learning.enrollments.High_level_design || {};
          const pct = Math.round((doneArr.length / 18) * 100);
          state.learning.enrollments.High_level_design = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: doneArr,
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}

  // Backup state sync directly from Interview_prep_full_stack_done_v1
  try {
    const ifsDoneStr = localStorage.getItem('Interview_prep_full_stack_done_v1') || localStorage.getItem('java_full_stack_done_v1');
    if (ifsDoneStr) {
      const doneArr = JSON.parse(ifsDoneStr);
      if (Array.isArray(doneArr)) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          
          const existing = state.learning.enrollments.Interview_prep_full_stack || {};
          const pct = Math.round((doneArr.length / 241) * 100);
          state.learning.enrollments.Interview_prep_full_stack = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: doneArr,
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}

  // Backup state sync directly from java_in_details_done_v1
  try {
    const javaDetailsDoneStr = localStorage.getItem('java_in_details_done_v1');
    if (javaDetailsDoneStr) {
      const doneArr = JSON.parse(javaDetailsDoneStr);
      if (Array.isArray(doneArr)) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          
          const existing = state.learning.enrollments.Java_in_details || {};
          const pct = Math.round((doneArr.length / 1270) * 100);
          state.learning.enrollments.Java_in_details = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: doneArr,
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}

  // Backup state sync from pal_backend_rest_v1
  try {
    const palStr = localStorage.getItem('pal_backend_rest_v1');
    if (palStr) {
      const parsedPal = JSON.parse(palStr);
      const solvedArr = Array.isArray(parsedPal?.solved) ? parsedPal.solved : [];
      if (typeof state !== 'undefined') {
        if (!state.learning) state.learning = { enrollments: {} };
        if (!state.learning.enrollments) state.learning.enrollments = {};
        const existing = state.learning.enrollments.PAL_Backend || {};
        const pct = Math.min(100, Math.round((solvedArr.length / 9) * 100));
        state.learning.enrollments.PAL_Backend = {
          enrolled: true,
          enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
          completed: solvedArr,
          xp: parsedPal.xp || 0,
          progress: pct,
          lastStudied: existing.lastStudied || new Date().toISOString()
        };
      }
    }
  } catch(e) {}

  // Backup state sync directly from JavaWarmUp_done_v1
  try {
    const jwuDoneStr = localStorage.getItem('JavaWarmUp_done_v1');
    if (jwuDoneStr) {
      const doneArr = JSON.parse(jwuDoneStr);
      if (Array.isArray(doneArr)) {
        if (typeof state !== 'undefined') {
          if (!state.learning) state.learning = { enrollments: {} };
          if (!state.learning.enrollments) state.learning.enrollments = {};
          const existing = state.learning.enrollments.JavaWarmUp || {};
          const pct = Math.min(100, Math.round((doneArr.length / 46) * 100));
          state.learning.enrollments.JavaWarmUp = {
            enrolled: true,
            enrolledDate: existing.enrolledDate || new Date().toISOString().split('T')[0],
            completed: doneArr,
            progress: pct,
            lastStudied: existing.lastStudied || new Date().toISOString()
          };
        }
      }
    }
  } catch(e) {}
}

// ============================================================
// DAYFLOW LEARN PLATFORM ENGINE
// ============================================================

let pendingLearnCourse = null;

/**
 * Hides the main dashboard and opens the full-screen Learn platform page.
 */
function openLearnApp() {
  // Hide main app container
  const mainApp = document.getElementById('app');
  if (mainApp) mainApp.style.display = 'none';

  // Show learn app container
  const learnApp = document.getElementById('learn-app');
  if (learnApp) {
    learnApp.style.display = 'flex';
  }

  // Render content
  renderLearnContent();
}

/**
 * Closes the full-screen Learn platform page and returns to the main dashboard.
 */
function closeLearnApp() {
  // Hide learn app container
  const learnApp = document.getElementById('learn-app');
  if (learnApp) learnApp.style.display = 'none';

  // Show main app container
  const mainApp = document.getElementById('app');
  if (mainApp) mainApp.style.display = 'block';

  // Clear query parameters in the address bar if present
  if (window.location.search.includes('page=learn') || window.location.search.includes('panel=learn')) {
    const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  }

  // Refresh progress badge on dashboard platform icon
  updateLearnBadge();
}

/**
 * Renders the HTML content for the Learn courses hub dynamically based on state.
 */
function renderLearnContent() {
  syncLearnState();
  const contentWrap = document.getElementById('learn-app-content');
  if (!contentWrap) return;

  // Retrieve state or fallback (filtered by active courses)
  const enrollments = state.learning?.enrollments || {};
  const activeCourseIds = ['JavaWarmUp', 'PAL_Backend', 'blind75', 'java_at_a_glance', 'High_level_design', 'Interview_prep_full_stack', 'Java_in_details'];
  const activeEnrollments = activeCourseIds.map(id => enrollments[id]).filter(e => e && e.enrolled);

  const enrolled = activeEnrollments.length;
  const completed = activeEnrollments.filter(e => e.progress >= 100).length;
  const streak = Math.max(...activeEnrollments.map(e => e.streak || 0), 0);

  // PAL: Backend Simulators State
  const palEnrollment = enrollments.PAL_Backend;
  let palBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-PAL_Backend">New · Simulators</span>';
  let palBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-PAL_Backend" onclick="handleCourseAction(\'PAL_Backend\')">Play Free →</button>';
  let palProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-PAL_Backend" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-PAL_Backend" style="width:0%"></div>
    </div>
  `;
  let palProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-PAL_Backend"></span>';

  if (palEnrollment?.enrolled) {
    const done = palEnrollment.completed?.length || 0;
    const progressVal = palEnrollment.progress || 0;
    const xpVal = palEnrollment.xp || 0;
    palBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-PAL_Backend">✅ Enrolled</span>';
    palBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-PAL_Backend" onclick="handleCourseAction(\'PAL_Backend\')">Play Simulators →</button>';
    palProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-PAL_Backend" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-PAL_Backend" style="width:${progressVal}%"></div>
      </div>
    `;
    palProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-PAL_Backend">${done}/9 REST challenges · ${xpVal} XP</span>`;
  }

  // High_level_design Course State
  const hldEnrollment = enrollments.High_level_design;
  let hldBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-High_level_design">New</span>';
  let hldBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-High_level_design" onclick="handleCourseAction(\'High_level_design\')">Enroll Free</button>';
  let hldProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-High_level_design" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-High_level_design" style="width:0%"></div>
    </div>
  `;
  let hldProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-High_level_design"></span>';

  if (hldEnrollment?.enrolled) {
    const done = hldEnrollment.completed?.length || 0;
    const progressVal = hldEnrollment.progress || 0;
    hldBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-High_level_design">✅ Enrolled</span>';
    hldBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-High_level_design" onclick="handleCourseAction(\'High_level_design\')">Continue →</button>';
    hldProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-High_level_design" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-High_level_design" style="width:${progressVal}%"></div>
      </div>
    `;
    hldProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-High_level_design">${done}/18 topics · ${progressVal}%</span>`;
  }

  // Java Course State
  const javaEnrollment = enrollments.java;
  let javaBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-java">New</span>';
  let javaBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-java" onclick="handleCourseAction(\'java\')">Enroll Free</button>';
  let javaProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-java" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-java" style="width:0%"></div>
    </div>
  `;
  let javaProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-java"></span>';

  if (javaEnrollment?.enrolled) {
    const done = javaEnrollment.completed?.length || 0;
    const progressVal = javaEnrollment.progress || 0;
    javaBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-java">✅ Enrolled</span>';
    javaBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-java" onclick="handleCourseAction(\'java\')">Continue →</button>';
    javaProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-java" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-java" style="width:${progressVal}%"></div>
      </div>
    `;
    javaProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-java">${done}/12 lessons · ${progressVal}%</span>`;
  }

  // Java at a glance Course State
  const javaRefEnrollment = enrollments.java_at_a_glance;
  let javaRefBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-java_at_a_glance">New</span>';
  let javaRefBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-java_at_a_glance" onclick="handleCourseAction(\'java_at_a_glance\')">Enroll Free</button>';
  let javaRefProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-java_at_a_glance" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-java_at_a_glance" style="width:0%"></div>
    </div>
  `;
  let javaRefProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-java_at_a_glance"></span>';

  if (javaRefEnrollment?.enrolled) {
    const done = javaRefEnrollment.completed?.length || 0;
    const progressVal = javaRefEnrollment.progress || 0;
    javaRefBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-java_at_a_glance">✅ Enrolled</span>';
    javaRefBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-java_at_a_glance" onclick="handleCourseAction(\'java_at_a_glance\')">Continue →</button>';
    javaRefProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-java_at_a_glance" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-java_at_a_glance" style="width:${progressVal}%"></div>
      </div>
    `;
    javaRefProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-java_at_a_glance">${done} items read · ${progressVal}%</span>`;
  }

  // Blind 75 Course State
  const b75Enrollment = enrollments.blind75;
  let b75BadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-blind75">New</span>';
  let b75BtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-blind75" onclick="handleCourseAction(\'blind75\')">Enroll Free</button>';
  let b75ProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-blind75" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-blind75" style="width:0%"></div>
    </div>
  `;
  let b75ProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-blind75"></span>';

  if (b75Enrollment?.enrolled) {
    const done = b75Enrollment.completed?.length || 0;
    const progressVal = b75Enrollment.progress || 0;
    b75BadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-blind75">✅ Enrolled</span>';
    b75BtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-blind75" onclick="handleCourseAction(\'blind75\')">Continue →</button>';
    b75ProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-blind75" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-blind75" style="width:${progressVal}%"></div>
      </div>
    `;
    b75ProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-blind75">${done}/75 problems · ${progressVal}%</span>`;
  }

  // Interview_prep_full_stack Course State
  const ifsEnrollment = enrollments.Interview_prep_full_stack;
  let ifsBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-Interview_prep_full_stack">New</span>';
  let ifsBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-Interview_prep_full_stack" onclick="handleCourseAction(\'Interview_prep_full_stack\')">Enroll Free</button>';
  let ifsProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-Interview_prep_full_stack" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-Interview_prep_full_stack" style="width:0%"></div>
    </div>
  `;
  let ifsProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-Interview_prep_full_stack"></span>';

  if (ifsEnrollment?.enrolled) {
    const done = ifsEnrollment.completed?.length || 0;
    const progressVal = ifsEnrollment.progress || 0;
    ifsBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-Interview_prep_full_stack">✅ Enrolled</span>';
    ifsBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-Interview_prep_full_stack" onclick="handleCourseAction(\'Interview_prep_full_stack\')">Continue →</button>';
    ifsProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-Interview_prep_full_stack" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-Interview_prep_full_stack" style="width:${progressVal}%"></div>
      </div>
    `;
    ifsProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-Interview_prep_full_stack">${done}/241 questions · ${progressVal}%</span>`;
  }

  // JavaWarmUp Course State
  const jwuEnrollment = enrollments.JavaWarmUp;
  let jwuBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-JavaWarmUp">New · 7–8 YOE</span>';
  let jwuBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-JavaWarmUp" onclick="event.stopPropagation(); handleCourseAction(\'JavaWarmUp\')">Enroll Free</button>';
  let jwuProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-JavaWarmUp" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-JavaWarmUp" style="width:0%"></div>
    </div>
  `;
  let jwuProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-JavaWarmUp"></span>';

  if (jwuEnrollment?.enrolled) {
    const done = jwuEnrollment.completed?.length || 0;
    const progressVal = jwuEnrollment.progress || 0;
    jwuBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-JavaWarmUp">✅ Enrolled</span>';
    jwuBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-JavaWarmUp" onclick="event.stopPropagation(); handleCourseAction(\'JavaWarmUp\')">Continue →</button>';
    jwuProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-JavaWarmUp" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-JavaWarmUp" style="width:${progressVal}%"></div>
      </div>
    `;
    jwuProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-JavaWarmUp">${done}/46 topics · ${progressVal}%</span>`;
  }

  // Java_in_details Course State
  const jdEnrollment = enrollments.Java_in_details;
  let jdBadgeHtml = '<span class="learn-course-badge learn-badge-new" id="learn-badge-Java_in_details">New</span>';
  let jdBtnHtml = '<button class="learn-enroll-btn learn-btn-enroll" id="learn-btn-Java_in_details" onclick="handleCourseAction(\'Java_in_details\')">Enroll Free</button>';
  let jdProgressHtml = `
    <div class="learn-course-progress" id="learn-progress-Java_in_details" style="display:none">
      <div class="learn-course-progress-fill" id="learn-progress-fill-Java_in_details" style="width:0%"></div>
    </div>
  `;
  let jdProgressTextHtml = '<span class="learn-course-progress-text" id="learn-progress-text-Java_in_details"></span>';

  if (jdEnrollment?.enrolled) {
    const done = jdEnrollment.completed?.length || 0;
    const progressVal = jdEnrollment.progress || 0;
    jdBadgeHtml = '<span class="learn-course-badge learn-badge-enrolled" id="learn-badge-Java_in_details">✅ Enrolled</span>';
    jdBtnHtml = '<button class="learn-enroll-btn learn-btn-continue" id="learn-btn-Java_in_details" onclick="handleCourseAction(\'Java_in_details\')">Continue →</button>';
    jdProgressHtml = `
      <div class="learn-course-progress" id="learn-progress-Java_in_details" style="display:block">
        <div class="learn-course-progress-fill" id="learn-progress-fill-Java_in_details" style="width:${progressVal}%"></div>
      </div>
    `;
    jdProgressTextHtml = `<span class="learn-course-progress-text" id="learn-progress-text-Java_in_details">${done}/1270 topics · ${progressVal}%</span>`;
  }

  contentWrap.innerHTML = `
    <!-- HERO -->
    <div class="learn-hero">
      <div class="learn-hero-label">BeCreator Learn</div>
      <div class="learn-hero-title">Level up your skills</div>
      <div class="learn-hero-sub">Structured learning paths with video, audio & quizzes. Track your progress automatically.</div>
      <div class="learn-hero-stats">
        <div class="learn-hero-stat">
          <div class="learn-hero-stat-val">${enrolled}</div>
          <div class="learn-hero-stat-lbl">Enrolled</div>
        </div>
        <div class="learn-hero-stat">
          <div class="learn-hero-stat-val">${completed}</div>
          <div class="learn-hero-stat-lbl">Completed</div>
        </div>
        <div class="learn-hero-stat">
          <div class="learn-hero-stat-val">${streak}${streak > 0 ? '🔥' : ''}</div>
          <div class="learn-hero-stat-lbl">Streak</div>
        </div>
      </div>
    </div>

    <!-- COURSES -->
    <div class="learn-section">
      <div class="learn-section-title">Available Courses</div>

      <!-- JavaWarmUp (7-8 YOE) -->
      <div class="learn-course-card" id="learn-card-JavaWarmUp" style="cursor: pointer;" onclick="handleCourseAction('JavaWarmUp')">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #FF7A3D 0%, #E25C1A 100%); color: #fff;">🔥</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--orange);">JavaWarmUp — Senior &amp; Staff Prep (7–8 YOE)</div>
            ${jwuBadgeHtml}
          </div>
          <div class="learn-course-desc">36 deep-dive interview topics + 10 practical production scenarios: LinkedList, Atomic/CAS, Multi-threading, HashMap, SQL LAG, Kafka EOS, Saga/Outbox, Hibernate N+1, Docker, GCP→AWS Lambda &amp; BigQuery quotas.</div>
          <div class="learn-course-meta">
            <span>🔥 46 Topics &amp; Scenarios</span>
            <span>💻 Production Code + Key Points</span>
            <span>🎯 7–8 YOE Depth</span>
          </div>
          ${jwuProgressHtml}
          <div class="learn-course-footer">
            ${jwuProgressTextHtml}
            ${jwuBtnHtml}
          </div>
        </div>
      </div>

      <!-- PAL: Backend Simulators -->
      <div class="learn-course-card" id="learn-card-PAL_Backend">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #6C63FF 0%, #2D6BE4 100%); color: #fff;">🤖</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--accent);">PAL: Backend Simulators (Play &amp; Learn)</div>
            ${palBadgeHtml}
          </div>
          <div class="learn-course-desc">Game-based Backend engineering with Your PAL! Topic 01 Live: REST APIs guided simulator road across Level 1, Level 2 &amp; Level 3.</div>
          <div class="learn-course-meta">
            <span>🎮 Topic 01: REST APIs</span>
            <span>🛣️ 9-Step Simulator Road</span>
            <span>🤖 20-Topic Roadmap</span>
          </div>
          ${palProgressHtml}
          <div class="learn-course-footer">
            ${palProgressTextHtml}
            ${palBtnHtml}
          </div>
        </div>
      </div>

      <!-- Java_in_details (JDDR) -->
      <div class="learn-course-card" id="learn-card-Java_in_details">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #FF6B6B 0%, #6C63FF 100%); color: #fff;">☕</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--orange);">Java Deep Dive Roadmap (JDDR)</div>
            ${jdBadgeHtml}
          </div>
          <div class="learn-course-desc">Master 1,270 microtopics across 15 modular learning paths: Core Java, OOPs, Modern Java, Collections, Multithreading, JVM Performance, Spring Boot, Security, WebFlux & Microservices.</div>
          <div class="learn-course-meta">
            <span>☕ 1,270 microtopics</span>
            <span>⚡ 15 Modules</span>
            <span>🎯 Complete AI Notes</span>
          </div>
          ${jdProgressHtml}
          <div class="learn-course-footer">
            ${jdProgressTextHtml}
            ${jdBtnHtml}
          </div>
        </div>
      </div>

      <div class="learn-course-card" id="learn-card-High_level_design">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #6C63FF 0%, #00D4AA 100%); color: #fff;">🏗️</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--accent);">High-Level System Design (HLD)</div>
            ${hldBadgeHtml}
          </div>
          <div class="learn-course-desc">Master 18 essential system design modules: CAP theorem, microservices, consistent hashing, rate limiters, Kafka, caching & security.</div>
          <div class="learn-course-meta">
            <span>🏗️ 18 modules</span>
            <span>⚙️ System Scaling</span>
            <span>📝 Interactive Quizzes</span>
          </div>
          ${hldProgressHtml}
          <div class="learn-course-footer">
            ${hldProgressTextHtml}
            ${hldBtnHtml}
          </div>
        </div>
      </div>

      <div class="learn-course-card" id="learn-card-java_at_a_glance">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #FF9A3C 0%, #FF6B6B 100%); color: #fff;">☕</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--orange);">Java at a glance</div>
            ${javaRefBadgeHtml}
          </div>
          <div class="learn-course-desc">Master Java DSA references, data structures, algorithm patterns, complexity cheatsheet, and interview Q&A.</div>
          <div class="learn-course-meta">
            <span>📦 Data Structures</span>
            <span>⚙️ Algo Patterns</span>
            <span>🧠 Quiz & Interview</span>
          </div>
          ${javaRefProgressHtml}
          <div class="learn-course-footer">
            ${javaRefProgressTextHtml}
            ${javaRefBtnHtml}
          </div>
        </div>
      </div>

      <div class="learn-course-card" id="learn-card-blind75">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #6C63FF 0%, #2D6BE4 100%); color: #fff;">🎯</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--accent);">Blind 75 (DSA in Java)</div>
            ${b75BadgeHtml}
          </div>
          <div class="learn-course-desc">Master 75 essential LeetCode Data Structures & Algorithms problems with production-ready Java solutions.</div>
          <div class="learn-course-meta">
            <span>🎯 75 problems</span>
            <span>🏷️ 10 categories</span>
            <span>☕ Java</span>
          </div>
          ${b75ProgressHtml}
          <div class="learn-course-footer">
            ${b75ProgressTextHtml}
            ${b75BtnHtml}
          </div>
        </div>
      </div>

      <div class="learn-course-card" id="learn-card-Interview_prep_full_stack">
        <div class="learn-course-banner" style="background: linear-gradient(135deg, #00D4AA 0%, #2D6BE4 100%); color: #fff;">💼</div>
        <div class="learn-course-body">
          <div class="learn-course-header">
            <div class="learn-course-title" style="color: var(--accent);">Java Full Stack Interview Prep</div>
            ${ifsBadgeHtml}
          </div>
          <div class="learn-course-desc">Master 241 module-wise interview questions across 5 core modules: Spring Boot, Core Java, Database, Backend Microservices & Angular.</div>
          <div class="learn-course-meta">
            <span>💼 241 Q&As</span>
            <span>☕ Full Stack Java</span>
            <span>🎯 5 Modules</span>
          </div>
          ${ifsProgressHtml}
          <div class="learn-course-footer">
            ${ifsProgressTextHtml}
            ${ifsBtnHtml}
          </div>
        </div>
      </div>

    </div>
  </div>
  `;
}

/**
 * Route button clicks or launch the enrollment modal.
 */
function handleCourseAction(courseId) {
  const enrollment = state.learning?.enrollments?.[courseId];
  if (enrollment?.enrolled) {
    if (courseId === 'JavaWarmUp') {
      if (modalIcon) modalIcon.textContent = '🔥';
      if (modalTitle) modalTitle.textContent = 'JavaWarmUp (7–8 YOE)';
      if (modalSub) modalSub.textContent = 'Master 36 high-impact Java, Concurrency, SQL, Kafka, Hibernate, Cloud & Architecture topics plus 10 real-world production scenario labs.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">46</div><div class="learn-modal-stat-lbl">Topics &amp; Labs</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">8</div><div class="learn-modal-stat-lbl">Modules</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'PAL_Backend') {
      window.location.href = `learn/PAL/Backend/index.html`;
    } else if (courseId === 'blind75') {
      window.location.href = `learn/blind75/index.html`;
    } else if (courseId === 'java_at_a_glance') {
      window.location.href = `learn/java-at-a-glance/index.html`;
    } else if (courseId === 'High_level_design') {
      window.location.href = `learn/High_level_design/index.html`;
    } else if (courseId === 'Interview_prep_full_stack') {
      window.location.href = `learn/Interview_prep_full_stack/index.html`;
    } else if (courseId === 'Java_in_details') {
      window.location.href = `learn/Java_in_details/index.html`;
    } else {
      window.location.href = `learn/Java_in_details/index.html`;
    }
  } else {
    // Launch enrollment overlay modal
    pendingLearnCourse = courseId;
    const modalIcon = document.getElementById('learn-modal-icon');
    const modalTitle = document.getElementById('learn-modal-title');
    const modalSub = document.getElementById('learn-modal-sub');
    const modalStats = document.getElementById('learn-modal-stats');

    if (courseId === 'JavaWarmUp') {
      if (modalIcon) modalIcon.textContent = '🔥';
      if (modalTitle) modalTitle.textContent = 'JavaWarmUp (7–8 YOE)';
      if (modalSub) modalSub.textContent = 'Master 36 high-impact Java, Concurrency, SQL, Kafka, Hibernate, Cloud & Architecture topics plus 10 real-world production scenario labs.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">46</div><div class="learn-modal-stat-lbl">Topics &amp; Labs</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">8</div><div class="learn-modal-stat-lbl">Modules</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'PAL_Backend') {
      if (modalIcon) modalIcon.textContent = '🤖';
      if (modalTitle) modalTitle.textContent = 'PAL: Backend Simulators';
      if (modalSub) modalSub.textContent = 'Play & Learn software development interactively with Your PAL! Topic 01 (REST APIs) features a 9-step simulator road across Level 1, Level 2 & Level 3.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">20</div><div class="learn-modal-stat-lbl">Topics</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">3</div><div class="learn-modal-stat-lbl">Levels</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'High_level_design') {
      if (modalIcon) modalIcon.textContent = '🏗️';
      if (modalTitle) modalTitle.textContent = 'High-Level System Design (HLD)';
      if (modalSub) modalSub.textContent = 'Master 18 core system design topics: OSI layers, CAP theorem, microservices, consistent hashing, rate limiters, Kafka, caching & security.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">18</div><div class="learn-modal-stat-lbl">Modules</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">18</div><div class="learn-modal-stat-lbl">Quizzes</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'Java_in_details') {
      if (modalIcon) modalIcon.textContent = '☕';
      if (modalTitle) modalTitle.textContent = 'Java Deep Dive Roadmap (JDDR)';
      if (modalSub) modalSub.textContent = 'Master 1,270 microtopics across 15 modular learning paths with AI-generated notes, gotchas, and interview deep dives.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">1,270</div><div class="learn-modal-stat-lbl">Topics</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">15</div><div class="learn-modal-stat-lbl">Modules</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'java_at_a_glance') {
      if (modalIcon) modalIcon.textContent = '☕';
      if (modalTitle) modalTitle.textContent = 'Java at a glance';
      if (modalSub) modalSub.textContent = 'Complete Java DSA reference, key methods, time complexities, algorithm patterns, and bonus interview Q&A.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">5</div><div class="learn-modal-stat-lbl">Sections</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">24</div><div class="learn-modal-stat-lbl">Topics</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'blind75') {
      if (modalIcon) modalIcon.textContent = '🎯';
      if (modalTitle) modalTitle.textContent = 'Blind 75 (DSA in Java)';
      if (modalSub) modalSub.textContent = 'Master the 75 most essential LeetCode Data Structures & Algorithms problems with full Java solutions.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">75</div><div class="learn-modal-stat-lbl">Problems</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">10</div><div class="learn-modal-stat-lbl">Topics</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    } else if (courseId === 'Interview_prep_full_stack') {
      if (modalIcon) modalIcon.textContent = '💼';
      if (modalTitle) modalTitle.textContent = 'Java Full Stack Interview Prep';
      if (modalSub) modalSub.textContent = 'Master 241 module-wise interview questions covering Spring Boot, Core Java, Database, Backend Microservices & Angular.';
      if (modalStats) {
        modalStats.innerHTML = `
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">241</div><div class="learn-modal-stat-lbl">Questions</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">5</div><div class="learn-modal-stat-lbl">Modules</div></div>
          <div class="learn-modal-stat"><div class="learn-modal-stat-val">Free</div><div class="learn-modal-stat-lbl">Cost</div></div>
        `;
      }
    }

    const modal = document.getElementById('learn-enroll-modal');
    if (modal) modal.classList.add('show');
  }
}

/**
 * Confirms user enrollment, creates the course state, adds a study habit, and navigates.
 */
function confirmLearnEnroll() {
  if (!pendingLearnCourse) return;

  // Initialize learning state structure if needed
  if (!state.learning) state.learning = { enrollments: {} };
  if (!state.learning.enrollments) state.learning.enrollments = {};

  const courseId = pendingLearnCourse;

  state.learning.enrollments[courseId] = {
    enrolled: true,
    enrolledDate: new Date().toISOString().split('T')[0],
    completed: [],
    quizScores: {},
    streak: 0,
    lastStudied: null,
    progress: 0,
    totalTimeMin: 0,
    certificateUnlocked: false
  };

  // Auto-add studying to habits list
  if (!state.habits) state.habits = { categories: [] };
  const skillCat = state.habits.categories?.find(c => c.id === 'skill');
  if (skillCat) {
    const habitName = courseId === 'PAL_Backend' ? '🤖 Play PAL Backend' : courseId === 'blind75' ? '🎯 Study Blind 75' : '☕ Study Java';
    const habitId = `learn-${courseId}`;
    const alreadyExists = skillCat.items?.find(i => i.id === habitId || i.name === habitName);
    if (!alreadyExists) {
      if (!skillCat.items) skillCat.items = [];
      skillCat.items.push({ id: habitId, name: habitName, done: {} });
    }
  }

  saveState();
  closeLearnModal();
  renderLearnContent();
  updateLearnBadge();

  const isJavaWarmUp = courseId === 'JavaWarmUp';
  const isPalBackend = courseId === 'PAL_Backend';
  const isBlind75 = courseId === 'blind75';
  const isHLD = courseId === 'High_level_design';
  const isIFS = courseId === 'Interview_prep_full_stack';
  const isJavaDetails = courseId === 'Java_in_details';
  if (typeof showToast === 'function') {
    showToast(`✅ Enrolled! Starting ${isJavaWarmUp ? 'JavaWarmUp (7–8 YOE)' : isPalBackend ? 'PAL Backend Simulators' : isJavaDetails ? 'Java Deep Dive Roadmap' : isHLD ? 'High-Level Design' : isBlind75 ? 'Blind 75' : 'Java'} journey...`);
  }
  
  setTimeout(() => {
    window.location.href = isJavaWarmUp ? `learn/JavaWarmUp/index.html` : isPalBackend ? `learn/PAL/Backend/index.html` : isJavaDetails ? `learn/Java_in_details/index.html` : isHLD ? `learn/High_level_design/index.html` : isBlind75 ? `learn/blind75/index.html` : isIFS ? `learn/Interview_prep_full_stack/index.html` : `learn/java-at-a-glance/index.html`;
  }, 1000);
}

/**
 * Closes the enrollment modal.
 */
function closeLearnModal() {
  const modal = document.getElementById('learn-enroll-modal');
  if (modal) modal.classList.remove('show');
  pendingLearnCourse = null;
}

/**
 * Updates the progress badge on the dashboard platforms button.
 */
function updateLearnBadge() {
  syncLearnState();
  const enrollments = state.learning?.enrollments || {};
  const activeCourseIds = ['JavaWarmUp', 'PAL_Backend', 'blind75', 'java_at_a_glance', 'High_level_design'];
  const activeEnrolled = activeCourseIds.map(id => enrollments[id]).filter(e => e && e.enrolled);
  const badge = document.getElementById('learn-badge');
  if (!badge) return;

  if (activeEnrolled.length === 0) {
    badge.style.display = 'none';
    return;
  }

  const totalProgress = activeCourseIds.reduce((sum, id) => {
    const e = enrollments[id];
    return sum + (e && e.enrolled ? (e.progress || 0) : 0);
  }, 0);
  const avgProgress = Math.round(totalProgress / activeCourseIds.length);
  badge.style.display = 'block';
  badge.textContent = `${avgProgress}%`;
}

// Explicitly attach to window scope
if (typeof window !== 'undefined') {
  window.openLearnApp = openLearnApp;
  window.closeLearnApp = closeLearnApp;
}

