// Keep this small, local rule set identical in the browser and the Pages function.
const ptStrongWords = new Set(('idiot idiots idiotic stupid stupidity plonker plonkers fuck fucks fucked fucking fucker fuckers motherfucker motherfuckers motherfucking fuckoff fuckyou fuk fck wtf stfu shit shits shitting shitty bullshit horseshit shite bitch bitches bitching bitchy bastard bastards asshole assholes arsehole arseholes dickhead dickheads dick dicks cunt cunts twat wanker wankers cock cocksucker pussy pussies slut sluts whore whores piss pissed pissing prick pricks douchebag dumbass jackass goddamn damn ass crap bollocks merde putain pute putes connard connards connasse salope salopes enculé enculer bordel foutre foutu batard filsdepute nique niquer niquetamere ntm fdp tagueule'+' scheisse scheiss arschloch fick ficken hurensohn wichser mierda joder puta puto cabron gilipollas').normalize('NFKD').replace(/\p{M}/gu,'').split(' '));
function ptSwear(text){
 const clean=String(text??'').normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}]/gu,'').replace(/ß/g,'ss').replace(/!(?![a-z])/g,' ').replace(/[013457@$!]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'})[c]);
 if((String(text).match(/[\p{L}]+/gu)||[]).some(w=>ptStrongWords.has(w.toLowerCase())))return true;
 const words=clean.match(/[a-z]+/g)||[];
 for(let i=0;i<words.length;i++){
  let token='';
  for(let j=i;j<Math.min(i+16,words.length);j++){
   token+=words[j];
   if(token.length>48)break;
   if(j>i && token.length<4 && words[i].length>1)continue;
   if(/^n+[i!]+g{2,}(?:a+|e+r+|a+h+|u+h+|e+r+z+)[sz]?$/.test(token))return true;
   if(/^(?:i+d+i+o+t+|s+t+u+p+i+d+|p+l+o+n+k+e+r+)s?$/.test(token))return true;
   const reduced=token.replace(/(.)\1+/g,'$1');
   if(ptStrongWords.has(token)||ptStrongWords.has(reduced)||ptStrongWords.has(token.replace(/(.)\1{2,}/g,'$1$1')))return true;
  }
 }
 if(/\bn[i1!]*[i1!*]+[g9*]{2,}(?:[ae*]+r?|uh)[sz]?\b/i.test(String(text)))return true;
 return /\b(?:f\*{1,3}k|f\*ck|sh\*t|b\*tch|a\*\*hole)\b/i.test(String(text));
}
function ptCleanChat(text){return ptSwear(text)?'[Message hidden for language]':String(text??'')}
function ptCustomList(data){
 const ids=data.getAll('services');
 const custom=ids.includes('__other__')?String(data.get('customService')||'').split(/[,\n]/).map(x=>x.trim().replace(/\s+/g,' ')).filter(x=>x&&x!=='__other__'):[];
 if(ids.includes('__other__')&&!custom.length)return [];
 const result=[];
 for(const item of [...ids.filter(s=>s!=='__other__'),...custom]){
  if(!result.some(s=>s.toLowerCase()===item.toLowerCase()))result.push(categories.find(s=>s.toLowerCase()===item.toLowerCase())||item);
 }
 return result;
}
function ptCustomEditor(items){
 return `<div class="more-service-card" ${hasOtherService(items)?'':'hidden'}><label><span>Other jobs or skills</span><textarea name="customService" maxlength="300" rows="2" placeholder="Bike repairs, photography, piano lessons">${escapeHtml(customServicesValue(items))}</textarea><small>Separate multiple skills with commas.</small></label></div>`;
}
function ptProfileLayout(){
 const form=document.querySelector('form[data-form$="-details"]');
 if(!form)return;
 const student=form.dataset.form==='worker-details';
 const other=form.querySelector('[value="__other__"]');
 const box=form.querySelector('.more-service-card');
 const update=()=>{box.hidden=!other.checked;box.querySelector('textarea').required=other.checked};
 other.addEventListener('change',update);update();
 const panel=form.closest('.form-page');
 panel.classList.add('profile-edit');
 const make=(title,open=false)=>{
  const d=document.createElement('details');d.className='profile-group';d.open=open;
  d.innerHTML='<summary>'+title+'</summary><div class="profile-inside"></div>';
  form.insertBefore(d,form.querySelector('.form-actions'));
  return d.lastElementChild;
 };
 const edit=routeMeta.mode==='edit';
 const grid=form.querySelector('.onboarding-grid');
 const personal=make('About you',!edit),offer=make(student?'Skills & services':'Help you need',edit),contact=make('Contact & location');
 const photo=form.querySelector('.photo-uploader');if(photo)personal.append(photo);
 for(const field of [...grid.children]){
  const name=field.querySelector('input,select')?.name;
  (['name','surname','age','languages'].includes(name)?personal:contact).append(field);
 }
 const about=form.querySelector('textarea[name="bio"],textarea[name="about"]');
 personal.append(about.closest('label'));
 offer.append(form.querySelector(':scope > fieldset'),box);
 const skills=form.querySelector('[name="certifications"]');
 if(skills)offer.append(skills.closest('label'));
 (grid.closest('.worker-profile-row')||grid).remove();
 form.addEventListener('invalid',event=>{const d=event.target.closest('details');if(d)d.open=true},true);
 form.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)form.querySelectorAll('details').forEach(other=>{if(d!==other&&other.open&&!other.querySelector(':invalid'))other.open=false})});
}
function ptOtherBinding(){
 const form=document.querySelector('#postJobForm');
 if(!form)return;
 const type=form.elements.category,field=form.elements.otherJob;
 const sync=()=>{const show=type.value==='__other__';field.closest('label').hidden=!show;field.disabled=!show;field.required=show};
 type.addEventListener('change',sync);sync();
 field.oninput=()=>field.setCustomValidity('');
}

const STORAGE_KEY = "partime-marketplace-state-v2";
function postingDate(){const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)}

const categories = [
  "Lawn Care",
  "Pet Care",
  "Tutoring",
  "Errands",
  "Tech Help",
  "Snow Help",
  "Babysitting"
];

const currencies = [
  { code: "CHF", label: "CHF - Swiss Franc" },
  { code: "EUR", label: "EUR - Euro" }
];

const languages = ["English", "Spanish", "French", "German", "Mandarin", "Hindi", "Arabic", "Portuguese", "Other"];

const defaultPhotos = {
  w1: "assets/maya-avatar.png",
  w2: "assets/eli-avatar.png",
  w3: "assets/nia-avatar.png",
  w4: "assets/theo-avatar.png"
};

const API_STATE_ENDPOINT = "/api/state";
const AUTH_EMAIL_ENDPOINT = "/api/auth-email";
const FEEDBACK_EMAIL_ENDPOINT = "/api/feedback";
const SESSION_KEY = "partime-auth-session-v1";
const ONBOARDING_EXPIRES_IN_MS = 30 * 60 * 1000;
const WORKER_AGES = [13,14,15,16,17,18];
const blockedNameWords = [
  "admin",
  "administrator",
  "moderator",
  "support",
  "fuck",
  "fucking",
  "shit",
  "bitch",
  "bastard",
  "asshole",
  "dick",
  "pussy",
  "cunt",
  "whore",
  "slut",
  "porn",
  "sex",
  "nazi",
  "hitler",
  "terrorist",
  "kill",
  "murder",
  "suicide"
];

let view = "landing";
let routeMeta = {};
let helperFilter = "All";
let helperSearch = "";
let helperNotice = "";
let profileModalWorkerId = "";
let logoMenuOpen = false;
let clientNotificationsOpen = false;
let workerNotificationsOpen = false;
let messagesPollingTimer = null;
let messageDrafts = Object.create(null);
let messageSendBusy = false;
let messageSendError = "";
let saveQueue = Promise.resolve();


function hashPassword(password, salt = "") {
  const input = `${salt}:${password}`;
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a:${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

function passwordRecord(password, salt = randomSalt()) {
  return {
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt)
  };
}

function randomSalt() {
  if (window.crypto?.getRandomValues) {
    const bytes = new Uint32Array(2);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (value) => value.toString(16)).join("");
  }
  return `${Date.now()}${Math.random().toString(16).slice(2)}`;
}

function hashString(value) {
  const input = String(value || "");
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function generateVerificationCode() {
  if (window.crypto?.getRandomValues) {
    const bytes = new Uint32Array(1);
    window.crypto.getRandomValues(bytes);
    return String(bytes[0] % 100000000).padStart(8, "0");
  }
  return String(Math.floor(Math.random() * 100000000)).padStart(8, "0");
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  return (
    Object.values(state.clients).find((item) => normalizeEmail(item.email) === normalized) ||
    Object.values(state.workers).find((item) => normalizeEmail(item.email) === normalized) ||
    Object.values(state.parents).find((item) => normalizeEmail(item.email) === normalized) ||
    null
  );
}

function accountRoleForUser(user) {
  if (!user) return "client";
  if (state.clients?.[user.id]) return "client";
  if (state.workers?.[user.id]) return "worker";
  return "parent";
}

function onboardingInfo(user) {
  return user?.uiPreferences?.onboarding || {};
}

function onboardingCompleted(user) {
  return Boolean(user?.uiPreferences?.onboardingCompletedAt);
}

function accountNeedsVerification(user) {
  return Boolean(user && !user.emailVerifiedAt);
}

function requiresOnboarding(user) {
  if (!user) return false;
  if (onboardingCompleted(user)) return false;
  return !String(user.name || "").trim();
}

function isEmailVerificationExpired(sentAt) {
  const time = Date.parse(sentAt || "");
  if (!Number.isFinite(time)) return true;
  return Date.now() - time > ONBOARDING_EXPIRES_IN_MS;
}

function sanitizeOnboardingText(value) {
  return String(value || "").trim();
}

function countryOptions(selected = "") {
  const countries = [
    "Switzerland",
    "France",
    "United Kingdom",
    "United States",
    "Germany",
    "Italy",
    "Spain",
    "Other"
  ];
  const current = selected || "Switzerland";
  return countries
    .map((country) => `<option value="${escapeHtml(country)}" ${country === current ? "selected" : ""}>${escapeHtml(country)}</option>`)
    .join("");
}

function countryCodeForLookup(country) {
  const normalized = String(country || "").trim().toLowerCase();
  const codes = {
    switzerland: "ch",
    france: "fr",
    "united kingdom": "gb",
    "united states": "us",
    germany: "de",
    italy: "it",
    spain: "es"
  };
  return codes[normalized] || "";
}

async function lookupLocalityFromPostalCode(postalCode, country = "Switzerland") {
  const code = sanitizeOnboardingText(postalCode);
  const countryCode = countryCodeForLookup(country);
  if (!code || !countryCode) return "";
  try {
    const response = await fetch(`https://api.zippopotam.us/${countryCode}/${encodeURIComponent(code)}`);
    if (!response.ok) return "";
    const payload = await response.json();
    const place = Array.isArray(payload.places) ? payload.places[0] : null;
    return sanitizeOnboardingText(place?.["place name"] || "");
  } catch {
    return "";
  }
}

function isValidPersonName(value) {
  const normalized = String(value || "").trim();
  if (!normalized) return false;
  if (!/^[\p{L}]+(?:[ -][\p{L}]+)*$/u.test(normalized)) return false;
  const compact = normalized.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  return !blockedNameWords.some((word) => compact.split(/[\s-]+/).includes(word));
}

function icon(name) {
  const icons = {
    eye: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.25 12s3.5-6.75 9.75-6.75S21.75 12 21.75 12 18.25 18.75 12 18.75 2.25 12 2.25 12Z"></path><circle cx="12" cy="12" r="2.75"></circle></svg>`,
    "eye-off": `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18"></path><path d="M10.58 10.58a2 2 0 0 0 2.84 2.84"></path><path d="M9.88 5.47A9.6 9.6 0 0 1 12 5.25C18.25 5.25 21.75 12 21.75 12a15.4 15.4 0 0 1-3.12 4.05"></path><path d="M6.53 6.53C3.78 8.36 2.25 12 2.25 12S5.75 18.75 12 18.75a9.7 9.7 0 0 0 4.13-.9"></path></svg>`
  };
  return icons[name] || "";
}

function passwordFieldMarkup(name, label, autocomplete = "new-password") {
  const fieldId = `field-${name}`;
  return `
    <label class="field" for="${fieldId}">
      <span>${escapeHtml(label)}</span>
      <div class="password-field">
        <input id="${fieldId}" type="password" name="${escapeHtml(name)}" autocomplete="${escapeHtml(autocomplete)}" placeholder="At least 8 characters" required />
        <button class="password-toggle" type="button" data-password-toggle="${fieldId}" aria-label="Show password" aria-pressed="false">
          ${icon("eye")}
        </button>
      </div>
    </label>
  `;
}

function attachPostalLocalityLookup(form) {
  const postalInput = form.querySelector('input[name="postalCode"]');
  const countryInput = form.querySelector('[name="country"]');
  const localityInput = form.querySelector('input[name="locality"]');
  if (!postalInput || !countryInput || !localityInput) return;

  let lookupTicket = 0;
  const runLookup = async () => {
    const postalCode = sanitizeOnboardingText(postalInput.value);
    const country = sanitizeOnboardingText(countryInput.value) || "Switzerland";
    if (!postalCode) return;
    const ticket = ++lookupTicket;
    const locality = await lookupLocalityFromPostalCode(postalCode, country);
    if (ticket !== lookupTicket || !locality) return;
    localityInput.value = locality;
    localityInput.dispatchEvent(new Event("input", { bubbles: true }));
  };

  postalInput.addEventListener("blur", runLookup);
  postalInput.addEventListener("change", runLookup);
  countryInput.addEventListener("change", runLookup);
}

function userPostalCode(user) {
  return onboardingInfo(user).postalCode || "";
}

function userDisplayName(user) {
  const info = onboardingInfo(user);
  return info.preferredName || user?.name || user?.email || "";
}

async function sendVerificationEmail({ to, code, role }) {
  const response = await fetch(AUTH_EMAIL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      to,
      code,
      purpose: "account-verification",
      subject: role === "worker" ? "Verify your ParTime student account" : "Verify your ParTime account",
      label: role === "worker" ? "student" : "client"
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok && payload.status !== "not_configured") {
    throw new Error(payload.error || "We could not send the verification email.");
  }
  if (payload.status === "not_configured") {
    throw new Error(payload.error || "Email sending is not configured yet.");
  }
  return payload;
}

async function sendWebsiteFeedback({ message, senderName = "", senderEmail = "" }) {
  const response = await fetch(FEEDBACK_EMAIL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      senderName,
      senderEmail
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "We could not send your feedback right now.");
  }
  return payload;
}

async function sendPasswordResetEmail({ to, code, role }) {
  const response = await fetch(AUTH_EMAIL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      to,
      code,
      purpose: "password-reset",
      subject: "Reset your ParTime password",
      label: role === "worker" ? "student" : "client"
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok && payload.status !== "not_configured") {
    throw new Error(payload.error || "We could not send the reset email.");
  }
  if (payload.status === "not_configured") {
    throw new Error(payload.error || "Email sending is not configured yet.");
  }
  return payload;
}

function createSignupRecord(role, email, password) {
  const normalizedEmail = normalizeEmail(email);
  const idPrefix = role === "worker" ? "w" : "c";
  const id = `${idPrefix}${Date.now()}${Math.random().toString(16).slice(2, 6)}`;
  const record = {
    id,
    email: normalizedEmail,
    phone: "",
    emailVerificationCode: "",
    emailVerificationSentAt: "",
    emailVerifiedAt: "",
    language: "English",
    location: "",
    uiPreferences: {},
    ...passwordRecord(password)
  };

  if (role === "worker") {
    state.workers[id] = {
      ...record,
      name: "",
      parentEmail: "",
      parentConfirmed: false,
      age: 0,
      school: "",
      bio: "",
      services: [],
      certifications: [],
      photo: "",
      ratings: [],
      nextTimes: []
    };
    state.selectedWorkerId = id;
    return state.workers[id];
  }

  state.clients[id] = {
    ...record,
    name: "",
    typicalServices: [],
    preferredCurrency: "CHF"
  };
  state.selectedClientId = id;
  return state.clients[id];
}

function setOnboardingComplete(user, data = {}) {
  user.uiPreferences = {
    ...(user.uiPreferences || {}),
    onboarding: {
      ...(user.uiPreferences?.onboarding || {}),
      ...data
    },
    onboardingCompletedAt: new Date().toISOString()
  };
}

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || typeof session !== "object") return null;
    if (!session.role && session.id) {
      if (state?.clients && state.clients[session.id]) session.role = "client";
      if (state?.workers && state.workers[session.id]) session.role = "worker";
    }
    return session.role && session.id ? session : null;
  } catch {
    return null;
  }
}

function writeSession(session) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function createDefaultState() {
  return {
    selectedClientId: "",
    selectedWorkerId: "",
    clients: {},
    workers: {},
    parents: {},
    jobs: [],
    conversations: [],
    messages: [],
  };
}

function conversationIdForJob(jobId) {
  return `conv_${String(jobId || "").replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}

function readNotificationSeenAt(role, userId) {
  const user = role === "client" ? getClient(userId) : role === "worker" ? getWorker(userId) : null;
  const saved=Date.parse(user?.notificationSeenAt)||0;
  try{return Math.max(saved,Number(localStorage.getItem(`partime-notification-seen-${role}-${userId}`))||0)}
  catch{return saved}
}

function writeNotificationSeenAt(role, userId, value = new Date().toISOString()) {
  const user = role === "client" ? getClient(userId) : role === "worker" ? getWorker(userId) : null;
  if (!user) return "";
  const timestamp = new Date(value).toISOString();
  if (user.notificationSeenAt === timestamp) return timestamp;
  user.notificationSeenAt = timestamp;
  try {
    localStorage.setItem(`partime-notification-seen-${role}-${userId}`,String(Date.parse(timestamp)));
  } catch {
    // ignore
  }
  return timestamp;
}

function ensureConversationForJobId(jobId) {
  const job = state.jobs.find((item) => item.id === jobId);
  if (!job) return null;
  const acceptedWorkerId = job.acceptedWorkerId || (job.applications || []).find((item) => item.status === "Accepted")?.workerId || "";
  if (!acceptedWorkerId) return null;
  job.acceptedWorkerId = acceptedWorkerId;
  return ensureConversationForJob(job);
}

function openConversationForJob(jobId) {
  const conversation = getConversationForJob(jobId) || ensureConversationForJobId(jobId);
  return conversation || null;
}

function ensureConversationForJob(job) {
  if (!job || !job.acceptedWorkerId || !job.clientId) return null;
  state.conversations = Array.isArray(state.conversations) ? state.conversations : [];
  let conversation = state.conversations.find((item) => item.jobId === job.id);
  if (conversation) {
    conversation.clientId = job.clientId;
    conversation.workerId = job.acceptedWorkerId;
    conversation.updatedAt = conversation.updatedAt || job.updatedAt || job.createdAt || new Date().toISOString();
    conversation.lastMessageAt = conversation.lastMessageAt || conversation.updatedAt;
    return conversation;
  }

  conversation = {
    id: conversationIdForJob(job.id),
    jobId: job.id,
    clientId: job.clientId,
    workerId: job.acceptedWorkerId,
    createdAt: job.acceptedAt || job.completedAt || job.createdAt || new Date().toISOString(),
    updatedAt: job.acceptedAt || job.completedAt || job.createdAt || new Date().toISOString(),
    clientLastReadAt: "",
    workerLastReadAt: ""
  };
  state.conversations.unshift(conversation);
  return conversation;
}

function normalizeMessagingState() {
  state.conversations = Array.isArray(state.conversations) ? state.conversations : [];
  state.messages = Array.isArray(state.messages) ? state.messages : [];

  const conversationMap = new Map();
  state.conversations = state.conversations
    .filter((conversation) => conversation && conversation.id && conversation.jobId && conversation.clientId && conversation.workerId)
    .map((conversation) => {
      const normalized = {
        id: String(conversation.id),
        jobId: String(conversation.jobId),
        clientId: String(conversation.clientId),
        workerId: String(conversation.workerId),
        createdAt: conversation.createdAt || conversation.updatedAt || new Date().toISOString(),
        updatedAt: conversation.updatedAt || conversation.createdAt || new Date().toISOString(),
        clientLastReadAt: conversation.clientLastReadAt || "",
        workerLastReadAt: conversation.workerLastReadAt || ""
      };
      conversationMap.set(normalized.id, normalized);
      return normalized;
    });

  for (const job of state.jobs || []) {
    if (job.acceptedWorkerId && job.clientId) {
      const existing = state.conversations.find((conversation) => conversation.jobId === job.id);
      if (!existing) {
        const conversation = {
          id: conversationIdForJob(job.id),
          jobId: job.id,
          clientId: job.clientId,
          workerId: job.acceptedWorkerId,
          createdAt: job.acceptedAt || job.completedAt || job.createdAt || new Date().toISOString(),
          updatedAt: job.acceptedAt || job.completedAt || job.createdAt || new Date().toISOString(),
          clientLastReadAt: "",
          workerLastReadAt: ""
        };
        state.conversations.push(conversation);
        conversationMap.set(conversation.id, conversation);
      }
    }
  }

  state.messages = state.messages
    .filter((message) => message && message.id && message.conversationId && message.senderId && message.content)
    .filter((message) => {
      const conversation = conversationMap.get(message.conversationId);
      if (!conversation) return false;
      const allowedSenders = new Set([conversation.clientId, conversation.workerId]);
      return allowedSenders.has(String(message.senderId));
    })
    .map((message) => ({
      id: String(message.id),
      conversationId: String(message.conversationId),
      senderId: String(message.senderId),
      senderRole: message.senderRole || "",
      content: ptCleanChat(message.content),
      createdAt: message.createdAt || new Date().toISOString()
    }));

  const lastMessageByConversation = new Map();
  for (const message of state.messages) {
    const previous = lastMessageByConversation.get(message.conversationId);
    if (!previous || new Date(message.createdAt) > new Date(previous.createdAt)) {
      lastMessageByConversation.set(message.conversationId, message);
    }
  }

  state.conversations = state.conversations.map((conversation) => {
    const latestMessage = lastMessageByConversation.get(conversation.id);
    if (latestMessage && new Date(latestMessage.createdAt) > new Date(conversation.updatedAt || 0)) {
      return {
        ...conversation,
        updatedAt: latestMessage.createdAt
      };
    }
    return conversation;
  });
}

function getConversationById(conversationId) {
  return (state.conversations || []).find((conversation) => conversation.id === conversationId);
}

function getConversationForJob(jobId) {
  return (state.conversations || []).find((conversation) => conversation.jobId === jobId);
}

function getConversationJob(conversation) {
  if (!conversation) return null;
  return (state.jobs || []).find((job) => job.id === conversation.jobId) || null;
}

function getConversationParticipants(conversation) {
  const job = getConversationJob(conversation);
  const client = conversation ? getClient(conversation.clientId) : null;
  const worker = conversation ? getWorker(conversation.workerId) : null;
  return { job, client, worker };
}

function getConversationMessages(conversationId) {
  return (state.messages || [])
    .filter((message) => message.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

function getAccessibleConversations(sessionRole, sessionUserId) {
  if (!sessionRole || !sessionUserId) return [];
  const conversations = (state.conversations || []).filter((conversation) => {
    if (sessionRole === "client") return conversation.clientId === sessionUserId;
    if (sessionRole === "worker") return conversation.workerId === sessionUserId;
    return false;
  });
  return conversations
    .map((conversation) => ({
      ...conversation,
      unreadCount: conversationUnreadCount(conversation, sessionRole, sessionUserId)
    }))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
}

function conversationUnreadCount(conversation, role, userId) {
  if (!conversation) return 0;
  const lastReadAt = role === "client" ? conversation.clientLastReadAt : conversation.workerLastReadAt;
  const unread = getConversationMessages(conversation.id).filter((message) => {
    if (message.senderId === userId) return false;
    if (!lastReadAt) return true;
    return new Date(message.createdAt) > new Date(lastReadAt);
  });
  return unread.length;
}

function conversationPreview(conversation, sessionRole, sessionUserId) {
  const messages = getConversationMessages(conversation.id);
  if (!messages.length) return "Say hello to open the conversation.";
  const latest = messages[messages.length - 1];
  const senderLabel = latest.senderId === sessionUserId ? "You" : sessionRole === "client" ? "Student" : "Client";
  const text=ptCleanChat(latest.content);
  const preview=text.length>70?text.slice(0,67)+'…':text;
  return `${senderLabel}: ${preview}`;
}

function conversationPartnerName(conversation, sessionRole) {
  if (!conversation) return "Conversation";
  if (sessionRole === "client") {
    return getWorker(conversation.workerId)?.name || "Student";
  }
  if (sessionRole === "worker") {
    return getClient(conversation.clientId)?.name || "Client";
  }
  const { client, worker } = getConversationParticipants(conversation);
  return client?.name || worker?.name || "Conversation";
}

function conversationUnreadTimestamp(conversation, role) {
  return role === "client" ? conversation?.clientLastReadAt || "" : conversation?.workerLastReadAt || "";
}

function buildMessageNotificationsForRole(role, user) {
  const seenAt = readNotificationSeenAt(role, user.id);
  return getAccessibleConversations(role, user.id)
    .flatMap((conversation) => {
      const { job, client, worker } = getConversationParticipants(conversation);
      const latestMessage = getConversationMessages(conversation.id).slice(-1)[0];
      if (!latestMessage || latestMessage.senderId === user.id) return [];
      const partner = role === "client" ? worker : client;
      const conversationReadAt = conversationUnreadTimestamp(conversation, role);
      const lastSeen = Math.max(seenAt, conversationReadAt ? new Date(conversationReadAt).getTime() : 0);
      const unread = new Date(latestMessage.createdAt).getTime() > lastSeen;
      return [
        {
          id: `message-${conversation.id}-${latestMessage.id}`,
          title: `${partner ? partner.name : "Conversation"} sent a message`,
          detail: `${job ? job.title : "Accepted job"} • ${conversationPreview(conversation, role, user.id)}`,
          createdAt: latestMessage.createdAt,
          unread,
          action: "open-conversation",
          conversationId: conversation.id
        }
      ];
    })
    .filter(Boolean);
}

function markConversationRead(conversationId) {
  const session = readSession();
  const conversation = getConversationById(conversationId);
  if (!session || !conversation) return;
  const unreadCount = conversationUnreadCount(conversation, session.role, session.id);
  if (!unreadCount) return false;
  const now = new Date().toISOString();
  if (session.role === "client" && conversation.clientId === session.id) {
    conversation.clientLastReadAt = now;
  }
  if (session.role === "worker" && conversation.workerId === session.id) {
    conversation.workerLastReadAt = now;
  }
  conversation.updatedAt = conversation.updatedAt || now;
  void saveState();
  return true;
}

let refreshInFlight=false, activeWrites=0, changeNumber=0;
let lastCheck="", lastScreen="";
function sessionKey(s){return s ? s.role+":"+s.id : ""}
function useServerState(data){
  const session=readSession();
  if(session?.role==="client")data.selectedClientId=session.id;
  if(session?.role==="worker")data.selectedWorkerId=session.id;
  state=data;
  normalizeMessagingState();
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch{}
}
async function readServerState(){
  const response=await fetch(API_STATE_ENDPOINT,{signal:AbortSignal.timeout(12000),cache:"no-store",headers:{Accept:"application/json"}});
  if(!response.ok)throw Error("Refresh failed");
  const data=(await response.json()).state;
  if(!data?.clients||!data.workers||!Array.isArray(data.jobs))throw Error("Incomplete response");
  return data;
}
function showSyncStatus(message){
  const status=document.getElementById("request-status");
  if(status)status.textContent=message;
}
function refreshBlocked(){
  return document.hidden||activeWrites||bookingBusy||messageSendBusy||profileModalWorkerId||
    document.querySelector(".booking-dialog")||document.querySelector(".rating-panel textarea")?.value;
}
async function refreshRequests(force=false){
  const session=readSession(),screen=view,version=changeNumber;
  if(!session||refreshInFlight||refreshBlocked())return;
  const relevant=screen==="notifications"||screen==="client-dashboard"||screen==="worker-dashboard"||screen==="messages";
  if(!relevant)return;
  refreshInFlight=true;
  const stale=()=>screen!==view||version!==changeNumber||refreshBlocked()||sessionKey(session)!==sessionKey(readSession());
  try{
    let stamp="";
    if(screen!=="messages"){
      const check=await fetch(API_STATE_ENDPOINT,{method:"HEAD",signal:AbortSignal.timeout(10000),cache:"no-store"});
      if(stale())return;
      stamp=check.headers.get("X-Job-Revision")||"";
      if(!force&&stamp&&stamp===lastCheck)return;
    }
    const data=await readServerState();
    if(stale()||!(session.role==="client"?data.clients:data.workers)[session.id])return;
    const digest=s=>JSON.stringify([s.jobs.map(j=>[j.id,j.status,j.acceptedWorkerId,j.applications.map(a=>[a.workerId,a.status,a.appliedAt,a.respondedAt])]),s.messages,s.conversations]);
    const changed=digest(data)!==digest(state);
    if(changed){
      const form=document.getElementById("postJobForm");
      const focused=document.activeElement;
      const editing=form?.contains(focused);
      const fields=[...(form?.elements||[])].filter(f=>f.name).map(f=>[f.name,f.value,f.checked]);
      const selection=editing?[focused.selectionStart,focused.selectionEnd]:null;
      if(!editing&&focused?.matches('input,textarea,select'))return;
      if([...document.querySelectorAll('.rating-panel textarea')].some(f=>f.value))return;
      const draft=document.getElementById("messageForm")?.querySelector('textarea');
      if(draft?.value)return;
      useServerState(data);
      render();
      const next=document.getElementById("postJobForm");
      if(next){
        for(const [name,value,checked] of fields){
          const field=next.elements.namedItem(name);
          if(field){field.value=value;if(field.type==="checkbox")field.checked=checked}
        }
        next.elements.category.dispatchEvent(new Event("change",{bubbles:true}));
        if(editing){
          const input=next.elements.namedItem(focused.name);
          input?.focus({preventScroll:true});
          if(selection[0]!=null)input?.setSelectionRange(...selection);
        }
      }
    }
    lastCheck=stamp;
    showSyncStatus(changed?"Requests updated":force?"You’re up to date":"Checking automatically");
  }catch{
    lastCheck="";
    if(!stale())showSyncStatus("Couldn’t refresh requests. Retrying…");
  }finally{refreshInFlight=false}
}
function syncMessagesPolling(){
  const key=view+sessionKey(readSession());
  if(lastScreen===key)return;
  lastScreen=key;lastCheck="";
  clearInterval(messagesPollingTimer);
  if(!["client-dashboard","worker-dashboard","notifications","messages"].includes(view))return;
  messagesPollingTimer=window.setInterval(()=>refreshRequests(),6000);
  queueMicrotask(()=>refreshRequests(true));
}
window.addEventListener("focus",()=>refreshRequests(true));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshRequests(true)});

async function submitApplication(job,worker){
  const session=readSession();
  if(session?.role!=="worker"||session.id!==worker.id||job.status!=="Open")throw Error("Invalid job");
  activeWrites++;changeNumber++;
  try{
    await saveQueue;
    const response=await fetch(API_STATE_ENDPOINT,{
      signal:AbortSignal.timeout(15000),method:"PATCH",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({jobId:job.id,workerId:worker.id})
    });
    if(!response.ok)throw Error("Could not apply");
    const result=await response.json();
    if(result.workerId!==worker.id||result.jobId!==job.id||!result.appliedAt)throw Error("No receipt");
    if(sessionKey(session)!==sessionKey(readSession()))return;
    const current=state.jobs.find(j=>j.id===job.id);
    if(current&&!current.applications.some(a=>a.workerId===worker.id)){
      current.applications.push({workerId:worker.id,amount:job.pay,currency:job.currency,payType:job.payType,status:"Applied",appliedAt:result.appliedAt});
    }
    helperNotice="Application sent. The client can review it in Job requests.";
  }finally{activeWrites--;lastCheck=""}
}

let state = createDefaultState();

function loadLocalState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

async function loadState(){
  try{useServerState(await readServerState());return state}
  catch{return loadLocalState()||createDefaultState()}
}

async function saveState() {
  changeNumber++;activeWrites++;lastCheck="";
  state.updatedAt = new Date().toISOString();
  normalizeMessagingState();
  const snapshot = JSON.stringify(state);
  try {
    localStorage.setItem(STORAGE_KEY, snapshot);
  } catch (error) {
    // Ignore local cache failures.
  }

  saveQueue = saveQueue
    .then(() =>
      fetch(API_STATE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: snapshot
      })
    )
    .catch(() => false).finally(()=>{activeWrites--});

  return saveQueue;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function formatMoney(value, currency = "CHF") {
  const amount = Number(value || 0);
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0
    }).format(amount);
  } catch (error) {
    return `${currency} ${amount.toFixed(hasCents ? 2 : 0)}`;
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T12:00:00`));
}

function dateTimeLabel(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getClient(id = state.selectedClientId) {
  return state.clients[id];
}

function getWorker(id = state.selectedWorkerId) {
  return state.workers[id];
}

function getLinkedAccount() {
  return null;
}

function getApplicationsForWorker(workerId) {
  return state.jobs
    .flatMap((job) =>
      job.applications
        .filter((application) => application.workerId === workerId)
        .map((application) => ({ job, application }))
    )
    .sort((a, b) => new Date(b.application.appliedAt) - new Date(a.application.appliedAt));
}

function jobTotal(job) {
  const total = job.payType === "Hourly" ? Number(job.pay || 0) * Number(job.estimatedHours || 1) : Number(job.pay || 0);
  return Math.round(total * 100) / 100;
}

function totalsForJobs(jobs) {
  return jobs.reduce((totals, job) => {
    const currency = job.currency || "CHF";
    totals[currency] = (totals[currency] || 0) + jobTotal(job);
    return totals;
  }, {});
}

function formatTotals(totals) {
  const entries = Object.entries(totals);
  if (!entries.length) return formatMoney(0, "CHF");
  return entries.map(([currency, amount]) => formatMoney(amount, currency)).join(" + ");
}

function workerEarningsTotals(workerId) {
  return totalsForJobs(state.jobs.filter((job) => job.status === "Completed" && job.acceptedWorkerId === workerId));
}

function paymentLabel(job) {
  const base = `${formatMoney(job.pay, job.currency)}${job.payType === "Hourly" ? "/hr" : ""}`;
  if (job.payType === "Hourly") {
    return `${base} | ${formatMoney(jobTotal(job), job.currency)} est.`;
  }
  return base;
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function categoryOptions(selected = "") {
  return categories
    .map(
      (category) =>
        `<option value="${escapeHtml(category)}" ${category === selected ? "selected" : ""}>${escapeHtml(category)}</option>`
    )
    .join("");
}

function currencyOptions(selected = "CHF") {
  const active = currencies.some(({ code }) => code === selected) ? selected : "CHF";
  return currencies
    .map(
      ({ code, label }) =>
        `<option value="${escapeHtml(code)}" ${code === active ? "selected" : ""}>${escapeHtml(label)}</option>`
    )
    .join("");
}

function normalizeLanguages(selected = []) {
  if (Array.isArray(selected)) {
    return selected.map((value) => String(value).trim()).filter(Boolean);
  }
  return String(selected || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function languageCheckboxes(selected = []) {
  const active = new Set(normalizeLanguages(selected));
  return languages
    .map(
      (language) => `
        <label class="check-tile">
          <input type="checkbox" name="languages" value="${escapeHtml(language)}" ${active.has(language) ? "checked" : ""} />
          <span>${escapeHtml(language)}</span>
        </label>
      `
    )
    .join("");
}

function languageDisplay(selected = []) {
  return normalizeLanguages(selected).join(", ");
}

function serviceCheckboxes(selectedServices = [], includeOther = false) {
  const selected = new Set(selectedServices);
  const hasCustomService = selectedServices.some((service) => !categories.includes(service) && service !== "__other__");
  const otherChecked = includeOther && (selected.has("__other__") || hasCustomService);
  const items = categories.map(
    (category) => `
      <label class="check-tile">
        <input type="checkbox" name="services" value="${escapeHtml(category)}" ${
          selected.has(category) ? "checked" : ""
        } />
        <span>${escapeHtml(category)}</span>
      </label>
    `
  );

  if (includeOther) {
    items.push(`
      <label class="check-tile">
        <input type="checkbox" name="services" value="__other__" ${otherChecked ? "checked" : ""} />
        <span>Other</span>
      </label>
    `);
  }

  return items.join("");
}

function customServicesValue(selectedServices = []) {
  return selectedServices.filter((service) => !categories.includes(service) && service !== "__other__").join(", ");
}

function hasOtherService(selectedServices = []) {
  return selectedServices.some((service) => !categories.includes(service) && service !== "__other__");
}

function chipList(items, className = "") {
  return items.map((item) => `<span class="chip ${className}">${escapeHtml(item)}</span>`).join("");
}

function renderAvatar(worker, size = "") {
  const className = `avatar ${size}`.trim();
  return `
    <div class="${className}">
      <img ${worker.photo ? `src="${escapeHtml(worker.photo)}"` : ""} alt="" />
      <span>${escapeHtml(initials(worker.name))}</span>
    </div>
  `;
}

function profileButton(worker, className = "") {
  return `
    <button class="profile-link ${className}" data-action="open-profile" data-worker-id="${worker.id}">
      ${escapeHtml(worker.name)}
    </button>
  `;
}

function starsText(stars) {
  const rounded = Math.max(1, Math.min(5, Math.round(Number(stars || 0))));
  return "★".repeat(rounded);
}

function ratingSummary(worker) {
  const ratings = worker.ratings || [];
  if (ratings.length < 5) return `★ Rating hidden (${ratings.length}/5 ratings)`;
  const average = ratings.reduce((sum, rating) => sum + Number(rating.stars || 0), 0) / ratings.length;
  return `★ ${average.toFixed(1)} / 5 (${ratings.length} ratings)`;
}

function formatNotificationTime(value) {
  return dateTimeLabel(value || new Date().toISOString());
}

function buildClientNotifications(client) {
  const seenAt = readNotificationSeenAt("client", client.id);
  const jobRequestItems = state.jobs
    .filter((job) => job.clientId === client.id)
    .flatMap((job) =>
      (job.applications || [])
        .filter((application) => application.status === "Applied")
        .map((application) => {
          const worker = getWorker(application.workerId);
          return {
            id: `client-${job.id}-${application.workerId}-${application.appliedAt}`,
            title: `${worker ? worker.name : "A student"} requested ${job.title}`,
            detail: `${job.category} • ${formatDate(job.date)} • ${paymentLabel(job)}`,
            createdAt: application.appliedAt || job.createdAt,
            unread: new Date(application.appliedAt || job.createdAt).getTime() > seenAt,
            action: "open-request",
            jobId: job.id,
            workerId: application.workerId
          };
        })
    );

  const messageItems = buildMessageNotificationsForRole("client", client);

  return [...jobRequestItems, ...messageItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function buildWorkerNotifications(worker) {
  const seenAt = readNotificationSeenAt("worker", worker.id);
  const acceptedItems = state.jobs
    .filter((job) => job.acceptedWorkerId === worker.id && job.status!=="Canceled")
    .map((job) => {
      const client = getClient(job.clientId);
      const acceptedApplication = (job.applications || []).find((application) => application.workerId === worker.id && application.status === "Accepted");
      return {
        id: `worker-accepted-${job.id}`,
        title: `Accepted for ${job.title}`,
        detail: `${client ? client.name : "A client"} approved your request`,
        createdAt: acceptedApplication?.acceptedAt || job.completedAt || job.createdAt,
        unread: new Date(acceptedApplication?.acceptedAt || job.completedAt || job.createdAt).getTime() > seenAt,
        action: "open-conversation",
        conversationId: getConversationForJob(job.id)?.id || ""
      };
    });

  const deniedItems=getApplicationsForWorker(worker.id).filter(({application})=>application.status==="Denied").map(({job,application})=>{
   const when=application.respondedAt||application.appliedAt;
   return {id:"denied-"+job.id,title:"Application declined",detail:job.title,createdAt:when,unread:Date.parse(when)>seenAt};
  });
  const ratingItems = (worker.ratings || []).map((rating) => ({
    id: `worker-rating-${rating.jobId}-${rating.clientId}-${rating.createdAt}`,
    title: `New ${starsText(rating.stars)} rating`,
    detail: rating.comment ? rating.comment : "No comment was left",
    createdAt: rating.createdAt,
    unread: new Date(rating.createdAt).getTime() > seenAt
  }));

  const messageItems = buildMessageNotificationsForRole("worker", worker);

  return [...acceptedItems, ...deniedItems, ...ratingItems, ...messageItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function renderNotificationPanel(title, items, emptyMessage) {
  const unreadCount = items.filter((item) => item.unread).length;
  return `
    <section class="notification-panel">
      <div class="panel-heading">
        <h2>${escapeHtml(title)}</h2>
        <span class="pill">${unreadCount} new · ${items.length} total</span>
      </div>
      <div class="notification-list">
        ${
          items.length
            ? items
                .slice(0, 6)
                .map(
                  (item) => `
                    ${
                      item.action
                        ? `
                          <button class="notification-item ${item.unread ? "is-unread" : ""}" type="button" data-action="${escapeHtml(item.action)}" ${item.conversationId ? `data-conversation-id="${escapeHtml(item.conversationId)}"` : ""}>
                            <strong>${escapeHtml(item.title)}</strong>
                            <span>${escapeHtml(item.detail)}</span>
                            <small>${escapeHtml(formatNotificationTime(item.createdAt))}</small>
                          </button>
                        `
                        : `
                          <article class="notification-item ${item.unread ? "is-unread" : ""}">
                            <strong>${escapeHtml(item.title)}</strong>
                            <span>${escapeHtml(item.detail)}</span>
                            <small>${escapeHtml(formatNotificationTime(item.createdAt))}</small>
                          </article>
                        `
                    }
                  `
                )
                .join("")
            : renderEmpty(emptyMessage)
        }
      </div>
    </section>
  `;
}

function sameDayConflict(workerId, candidateJob) {
  return getApplicationsForWorker(workerId).some(({ job, application }) => {
    const activeApplication = application.status === "Applied" || application.status === "Accepted";
    return job.id !== candidateJob.id && job.date === candidateJob.date && !["Completed","Canceled"].includes(job.status) && activeApplication;
  });
}

function addActivityEvent() {}

function displayNameFromEmail(email) {
  const localPart = String(email || "")
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .trim();
  if (!localPart) return "User";
  return `User ${localPart
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")}`;
}

function createLinkedAccount(worker) {
  return null;
}

function pathForView(nextView, meta = {}) {
  if (nextView === "messages" && meta.conversationId) return `/messages/${encodeURIComponent(meta.conversationId)}`;
  if (nextView === "notifications") return "/notifications";
  if (nextView === "review") return "/review";
  if (nextView === "client-dashboard") return "/client";
  if (nextView === "worker-dashboard") return "/student";
  if (nextView === "forgot-password") return "/forgot-password";
  if (nextView === "settings") return "/settings";
  if (nextView === "login") return "/login";
  if (nextView === "create-account") return "/create-account";
  return "/";
}

function routeFromLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const conversationMatch = pathname.match(/^\/messages\/([^/]+)$/);
  if (conversationMatch) {
    return { view: "messages", meta: { conversationId: decodeURIComponent(conversationMatch[1]) } };
  }
  if (pathname === "/messages") return { view: "messages", meta: {} };
  if (pathname === "/notifications") return { view: "notifications", meta: {} };
  if (pathname === "/review") return { view: "review", meta: {} };
  if (pathname === "/client") return { view: "client-dashboard", meta: {} };
  if (pathname === "/student") return { view: "worker-dashboard", meta: {} };
  if (pathname === "/forgot-password") return { view: "forgot-password", meta: {} };
  if (pathname === "/settings") return { view: "settings", meta: {} };
  if (pathname === "/login") return { view: "login", meta: {} };
  if (pathname === "/create-account") return { view: "create-account", meta: {} };
  return { view: "landing", meta: {} };
}

function applyRouteFromLocation(replace = false) {
  const route = routeFromLocation();
  view = route.view;
  routeMeta = route.meta || {};
  if (replace) {
    window.history.replaceState({ view, meta: routeMeta }, "", window.location.pathname + window.location.search + window.location.hash);
  }
}

function navigate(nextView, meta = {}) {
  view = nextView;
  routeMeta = meta;
  logoMenuOpen = false;
  clientNotificationsOpen = false;
  workerNotificationsOpen = false;
  const nextPath = pathForView(nextView, meta);
  if (window.location.pathname !== nextPath) {
    window.history.pushState({ view: nextView, meta }, "", nextPath);
  } else {
    window.history.replaceState({ view: nextView, meta }, "", nextPath);
  }
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function render() {
  const app = document.querySelector("#app");
  app.innerHTML = `
    ${ptNav()}
    <main>
      ${ptScreen()}
    </main>
    ${renderProfileModal()}
  `;
  bindCommonEvents();
  bindViewEvents();
  bindNeighbourhood();
  ptBind();
  ptProfileLayout();
  ptOtherBinding();
  bindDecisions();
  const profile=document.querySelector('.profile-modal');
  if(profile){profile.querySelector('.modal-close').focus();profile.onkeydown=e=>{if(e.key==='Escape')profile.querySelector('.modal-close').click()}}
  syncMessagesPolling();
}

function renderProfileModal() {
  if (!profileModalWorkerId) return "";
  const worker = getWorker(profileModalWorkerId);
  if (!worker) return "";
  return `
    <div class="modal-backdrop" data-action="close-profile">
      <section class="profile-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(worker.name)} profile">
        <button class="modal-close" data-action="close-profile" aria-label="Close profile">×</button>
        <div class="profile-modal-head">
          ${renderAvatar(worker, "large")}
          <div>
            <p class="eyebrow">Student profile</p>
            <h2>${escapeHtml(worker.name)}</h2>
            <span class="profile-rating">${escapeHtml(ratingSummary(worker))}</span>
          </div>
        </div>
        <div class="pt-profile-body">
          <p class="pt-place">${[worker.location,languageDisplay(worker.languages||worker.language)].filter(Boolean).map(escapeHtml).join(" · ")}</p>
          <p>${escapeHtml(worker.bio)}</p>
          <h3>What I can help with</h3>
          <div class="chip-row">${chipList(worker.services,"blue")}</div>
          <details><summary>More about me</summary>
            <p>${[worker.school,worker.age?worker.age+' years old':''].filter(Boolean).map(escapeHtml).join(" · ")}</p>
            ${worker.certifications?.length?`<h3>Training & skills</h3><div class="chip-row">${chipList(worker.certifications,"soft")}</div>`:''}
          </details>
        </div>
      </section>
    </div>
  `;
}

function ptHelp(title,description){
 return `<details class="pt-help"><summary>${title}</summary><p>${description}</p></details>`;
}
function bookingParty(job,session){
 return Boolean(job && session && job.status==='In Progress' && job.acceptedWorkerId &&
  ((session.role==='worker' && job.acceptedWorkerId===session.id)||(session.role==='client' && job.clientId===session.id)));
}
function cancelLink(job){
 return bookingParty(job,readSession())?`<button type="button" class="cancel-job" data-cancel="${escapeHtml(job.id)}">Cancel job</button>`:'';
}
function cancelText(job,session,reason){
 const other=session.role==='client'?getWorker(job.acceptedWorkerId):getClient(job.clientId);
 const actor=session.role==='client'?'client':'student';
 const safeName=other?.name&&!ptSwear(other.name)?'Dear '+other.name:'Hello';
 const title=ptSwear(job.title)?'your booking':'the booking for “'+job.title+'”';
 return `${safeName},\n\nWe regret to inform you that the ${actor} has cancelled ${title} scheduled for ${formatDate(job.date)}.\n\nReason provided: ${reason.trim()}\n\nThe booking is now closed. We apologise for any inconvenience and thank you for your understanding.\n\nKind regards,\nParTime`;
}
function reasonIssue(value){
 const reason=value.trim();
 if(reason.length>350||!/(?:\p{L}[^\p{L}]*){3}/u.test(reason))return 'Please give a brief reason for cancelling.';
 return ptSwear(reason)?'Please rephrase your reason without offensive language.':'';
}
function cancelBooking(job,session,reason){
 if(!bookingParty(job,session)||reasonIssue(reason))throw Error('Invalid cancellation');
 const content=cancelText(job,session,reason);
 if(ptSwear(content))throw Error('Please rephrase the reason.');
 const chat=ensureConversationForJob(job),now=new Date().toISOString();
 const app=job.applications.find(a=>a.workerId===job.acceptedWorkerId);
 if(!app)throw Error('Missing application');
 job.status='Canceled';job.jobCarriedOut=false;
 job.completionNote=reason.trim();
 app.status='Canceled';app.respondedAt=now;
 state.messages.push({id:'cancel_'+chat.id,conversationId:chat.id,senderId:session.id,senderRole:session.role,content,createdAt:now});
 chat.updatedAt=chat.lastMessageAt=now;
 chat[session.role==='worker'?'workerLastReadAt':'clientLastReadAt']=now;
 return chat.id;
}
function denyStudent(job,workerId,session){
 const app=job?.applications.find(a=>a.workerId===workerId);
 if(session?.role!=='client'||job?.clientId!==session.id||job.status!=='Open'||app?.status!=='Applied')throw Error('Invalid application');
 app.status='Denied';app.respondedAt=new Date().toISOString();
}
let bookingBusy=false;
async function commitDecision(change){
 if(bookingBusy)throw Error('Please wait.');
 bookingBusy=true;
 const before=JSON.stringify(state);
 try{
  const result=change();
  const response=await saveState();
  if(response===false||response?.ok===false)throw Error('Could not save this decision.');
  return result;
 }catch(error){
  state=JSON.parse(before);
  try{localStorage.setItem(STORAGE_KEY,before)}catch{}
  throw error;
 }finally{bookingBusy=false}
}
function showCancel(job){
 const session=readSession();
 if(!bookingParty(job,session)||document.querySelector('.booking-dialog'))return;
 const dialog=document.createElement('dialog');
 dialog.className='booking-dialog';
 dialog.setAttribute('aria-labelledby','booking-title');
 dialog.innerHTML=`<form><h2 id="booking-title">Cancel this job?</h2>
 <p><strong>${escapeHtml(job.title)}</strong> · ${formatDate(job.date)}</p>
 <label>Reason for cancelling<textarea required maxlength="350" rows="3" placeholder="For example, my school schedule has changed."></textarea></label>
 <small>Your reason will be shared in the job chat. Leave out private details.</small>
 <details open><summary>Message to the ${session.role==='worker'?'client':'student'}</summary><p class="cancel-copy"></p></details>
 <p role="alert"></p><div><button type="button" class="secondary">Keep job</button><button class="cancel-job" type="submit">Cancel &amp; send</button></div></form>`;
 document.body.append(dialog);
 const form=dialog.querySelector('form'),reason=form.querySelector('textarea'),send=form.querySelector('[type=submit]'),keep=form.querySelector('[type=button]'),error=form.querySelector('[role=alert]');
 const refresh=()=>{
  const issue=reasonIssue(reason.value);
  error.textContent=reason.value?issue:'';
  send.disabled=!!issue;
  dialog.querySelector('.cancel-copy').textContent=cancelText(job,session,issue?'[Your reason]':reason.value);
 };
 reason.oninput=refresh;refresh();
 keep.onclick=()=>dialog.close();
 dialog.oncancel=e=>{if(bookingBusy)e.preventDefault()};
 dialog.onclose=()=>dialog.remove();
 form.onsubmit=async e=>{
  e.preventDefault();
  if(reasonIssue(reason.value)||bookingBusy)return;
  send.disabled=keep.disabled=reason.disabled=true;
  let id;
  try{id=await commitDecision(()=>cancelBooking(state.jobs.find(j=>j.id===job.id),readSession(),reason.value))}
  catch{error.textContent='Cancellation was not confirmed. Check the booking before trying again.';send.disabled=keep.disabled=reason.disabled=false;return}
  dialog.close();navigate('messages',{conversationId:id});
  const stream=document.querySelector('.message-stream');if(stream)stream.scrollTop=stream.scrollHeight;
 };
 dialog.showModal();reason.focus();
}
function bindDecisions(){
 document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>showCancel(state.jobs.find(j=>j.id===b.dataset.cancel)));
 document.querySelectorAll('[data-deny]').forEach(b=>b.onclick=async()=>{
  if(bookingBusy)return;
  b.disabled=true;
  try{await commitDecision(()=>denyStudent(state.jobs.find(j=>j.id===b.dataset.deny),b.dataset.worker,readSession()))}
  catch{b.disabled=false;b.textContent='Retry denial';return}
  render();
 });
}

function ptNav(){
 const s=readSession();
 const home=s?.role==='client'?'client-dashboard':'worker-dashboard';
 const dashboard=s && (s.role==='worker'?getWorker(s.id):getClient(s.id));
 return `<header class="topbar pt-nav">
 <button class="pt-logo" data-view="landing" aria-label="ParTime home">ParTime<i>/</i></button>
 <nav aria-label="Main navigation">${dashboard?
 `<button data-view="${home}">Dashboard</button><button data-action="open-messages">Messages</button><button data-action="open-notifications">Updates</button><button data-view="settings">Settings</button><button data-action="logout">Sign out</button>`:
 view==='login'?`<button data-view="create-account" class="primary">Create account ↗</button>`:`<button data-view="login" class="primary">Sign in ↗</button>`}
 </nav></header>`;
}
function ptScreen(){
 const page=renderView();
 if(view==='landing')return page;
 const auth=['create-account','login','forgot-password'].includes(view);
 const signup=view.startsWith('onboard-');
 let stage=page.includes('-details"')?2:page.includes('-verify"')?1:0;
 const rail=signup && routeMeta.mode!=='edit'?`<ol class="pt-rail" aria-label="Account setup">${['Account','Email check','Profile'].map((s,i)=>`<li ${stage===i?'aria-current="step"':''} class="${i<=stage?'done':''}">${i<stage?'✓ ':''}${s}</li>`).join('')}</ol>`:'';
 const art=auth||(signup&&stage<2);
 return `<div class="pt-app ${art?'pt-pair':''} ${view==='login'||view==='forgot-password'?'pt-evening':''}">
 <div class="pt-page">${rail}${page}</div>
 ${art?`<aside class="pt-scenery" aria-hidden="true">${ptPoster()}</aside>`:''}</div>`;
}
function ptDashIntro(client){
 const labels=client?['Job posts','Post a job','Requests']:['Find work','Applications'];
 return `<nav class="pt-shortcuts" aria-label="Dashboard sections">${labels.map((label,i)=>`<button type="button" data-section="${i}">${label} ↓</button>`).join('')}</nav>
 ${client?ptHelp('How do I choose a student?','Check the requests under each post. Open a name to review the student’s skills. Accept one application to start a conversation. Deny closes that application immediately. Either party can cancel an accepted job and share the reason in chat. Approve completion only after the job is done.'):ptHelp('What happens when I apply?','Apply sends your profile to the client at the listed rate. Choose carefully, as an open application can block other jobs on that date. If accepted, you can message the client. Confirm the plan with a parent or trusted adult before going.')}`;
}
function ptSettings(){
 const role=readSession()?.role;
 return `<section class="settings-shell"><p class="eyebrow">Preferences</p><h1>Settings</h1>
 <div class="settings-grid"><article class="panel"><h2>Motion</h2><p>Pause the cable car and moving illustrations. Your choice applies across ParTime on this device.</p><button type="button" id="pt-pref" class="secondary"></button></article>
 <article class="panel"><h2>Your profile</h2><p>Update the services you ${role==='client'?'need':'offer'}, your languages and the area where you ${role==='client'?'hire':'work'}.</p><button class="primary" data-view="onboard-${role==='client'?'client':'worker'}" data-stage="details" data-mode="edit">Edit profile ↗</button></article>
 <article class="panel"><h2>Feedback</h2><p>Tell the team where you got stuck or what would make your next visit easier.</p><button class="secondary" data-view="review">Give feedback</button></article></div></section>`;
}
function ptBind(){
 const el=s=>document.querySelector(s);
 const pref=el('#pt-pref');
 function applyMotion(){
  document.body.classList.toggle('pt-static',ptMotionPaused);
  if(pref)pref.textContent=ptMotionPaused?'Enable animations':'Pause animations';
  try{localStorage.setItem('pt-motion',String(ptMotionPaused))}catch{}
 }
 if(pref)pref.onclick=()=>{ptMotionPaused=!ptMotionPaused;applyMotion()};
 el('#pt-pause')?.addEventListener('click',applyMotion);
 document.body.classList.toggle('pt-static',ptMotionPaused);
 if(pref)pref.textContent=ptMotionPaused?'Enable animations':'Pause animations';
 const parts=document.querySelectorAll('.dashboard-shell > .dashboard-section,.dashboard-shell > .two-column > .panel');
 document.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{
  const target=parts[+b.dataset.section];
  if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({behavior:ptMotionPaused?'instant':'smooth'})}
 });
 const form=el('#postJobForm');
 if(form){
  const f=form.elements;
  const update=()=>{
   const hourly=f.payType.value==='Hourly';
   f.estimatedHours.closest('label').hidden=!hourly;
   f.estimatedHours.disabled=!hourly;
   const amount=Number(f.pay.value)*(hourly?Number(f.estimatedHours.value):1);
   el('#pt-price').textContent=(hourly?'Estimated total · ':'Fixed total · ')+formatMoney(amount,f.currency.value);
  };
  form.addEventListener('input',update);form.addEventListener('change',update);update();
 }
}

function renderView() {
  if (view === "login") return renderLogin();
  if (view === "forgot-password") return renderForgotPassword();
  if (view === "create-account") return renderCreateAccount();
  if (view === "onboard-client") return renderClientOnboarding();
  if (view === "onboard-worker") return renderWorkerOnboarding();
  if (view === "client-dashboard") return renderClientDashboard();
  if (view === "worker-dashboard") return renderWorkerDashboard();
  if (view === "notifications") return renderNotificationsView();
  if (view === "messages") return renderMessagesView();
  if (view === "review") return renderReviewPage();
  if (view === "settings") return renderSettings();
  return renderLanding();
}

function renderReviewPage() {
  const session = readSession();
  const currentUser = session?.role === "client" ? getClient(session.id) : session?.role === "worker" ? getWorker(session.id) : null;
  const success = routeMeta.feedbackSent ? "Thank you. Your feedback has been sent." : "";
  return `
    <section class="feedback-shell">
      <div class="feedback-card panel">
        <div class="feedback-copy">
          <p class="eyebrow">ParTime feedback</p>
          <h1>Share feedback</h1>
          <p class="muted">Your notes help make ParTime clearer, safer, and easier for the Ecolint - La Chataigneraie community to use.</p>
        </div>
        <form class="feedback-form" id="feedbackForm">
          ${success ? `<div class="form-success">${escapeHtml(success)}</div>` : ""}
          <label>
            <span>Your feedback</span>
            <textarea name="message" rows="8" placeholder="Write what felt helpful, confusing, missing, or anything you would like improved." required></textarea>
          </label>
          <div class="feedback-meta-grid">
            <label>
              <span>Name</span>
              <input type="text" name="senderName" placeholder="Optional" value="${escapeHtml(currentUser?.name || "")}" />
            </label>
            <label>
              <span>Email</span>
              <input type="email" name="senderEmail" placeholder="Optional" value="${escapeHtml(currentUser?.email || "")}" />
            </label>
          </div>
          <div class="form-actions">
            <button class="primary" type="submit">Send feedback</button>
            <button class="secondary" type="button" data-view="landing">Back to home</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderNotificationsView() {
  const session = readSession();
  if (!session) {
    return `
      <section class="messages-shell messages-shell--locked">
        <div class="access-page panel">
          <p class="eyebrow">Notifications</p>
          <h1>Sign in to view notifications</h1>
          <p class="muted">Please sign in to see your latest updates.</p>
          <div class="action-row">
            <button class="primary" data-view="login">Sign in</button>
            <button class="secondary" data-view="landing">Home</button>
          </div>
        </div>
      </section>
    `;
  }

  const returnTo = routeMeta.returnTo || pathForView(session.role === "client" ? "client-dashboard" : "worker-dashboard", {});
  const notifications = session.role === "client" ? buildClientNotifications(getClient(session.id)) : buildWorkerNotifications(getWorker(session.id));

  return `
    <section class="messages-shell notifications-shell">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Notifications</p>
          <h1>Latest updates</h1>
          <p class="muted">Check application decisions, messages and ratings. Opening this screen marks updates as seen.</p>
        </div>
        <div class="section-actions">
          <button class="secondary small" type="button" data-action="go-back-from-notifications" data-return-to="${escapeHtml(returnTo)}">Back</button>
        </div>
      </div>

      <div class="notifications-page panel">
        <div class="panel-heading">
          <h2>${session.role === "client" ? "Client notifications" : "Student notifications"}</h2>
          <span class="pill">${notifications.length} total</span>
        </div>
        <div class="notification-list notification-list--page">
          ${
            notifications.length
              ? notifications
                  .map(
                    (item) => `
                      ${
                        item.action
                          ? `
                            <button class="notification-item ${item.unread ? "is-unread" : ""}" type="button" data-action="${escapeHtml(item.action)}" ${item.jobId ? `data-job-id="${escapeHtml(item.jobId)}"` : ""} ${item.workerId ? `data-worker-id="${escapeHtml(item.workerId)}"` : ""} ${item.conversationId ? `data-conversation-id="${escapeHtml(item.conversationId)}"` : ""}>
                              <strong>${escapeHtml(item.title)}</strong>
                              <span>${escapeHtml(item.detail)}</span>
                              <small>${escapeHtml(formatNotificationTime(item.createdAt))}</small>
                            </button>
                          `
                          : `
                            <article class="notification-item ${item.unread ? "is-unread" : ""}">
                              <strong>${escapeHtml(item.title)}</strong>
                              <span>${escapeHtml(item.detail)}</span>
                              <small>${escapeHtml(formatNotificationTime(item.createdAt))}</small>
                            </article>
                          `
                      }
                    `
                  )
                  .join("")
              : renderEmpty("No notifications yet.")
          }
        </div>
      </div>
    </section>
  `;
}

function renderSettings(){return ptSettings()}
const neighbourhoodJobs = [
 ['Lawn Care','Give a garden a spring clean','Rake leaves, water the flower beds and tidy the paths.','120','22','#d7f09c'],
 ['Pet Care','Take a dog for a walk','Pick up the lead and take a friendly pup for a loop around the park.','60','20','#ffdaa5'],
 ['Tutoring','Make fractions click','Help a younger student practise maths with a few examples from their homework.','90','24','#b5dec1'],
 ['Errands','Pick up the shopping','Collect a prepaid grocery order and bring it to a neighbour.','30','18','#c5ebbe'],
 ['Tech Help','Set up a printer','Connect a printer to a home computer and show its owner how to print a page.','60','25','#a6dbc9'],
 ['Snow Help','Clear a path','Shovel fresh snow from the front steps and sprinkle grit on the path.','90','22','#bcf0e7'],
 ['Babysitting','Plan a story afternoon','Read a favourite book and set up a drawing activity while a parent works nearby.','120','20','#ffe18d']
];
function ptPoster(){
 const pines=(n,y,s)=>Array.from({length:n},(_,i)=>'<use href="#fir" transform="translate('+i*760/(n-1)+' '+(y+30*Math.sin(i*.23))+') scale('+s*(.4+Math.abs(Math.cos(i*23)))+')"/>').join('');
 return `<svg preserveAspectRatio="xMidYMid slice" class="pt-print" role="img" aria-label="Cable car above a Swiss lakeside town in the Alps" viewBox="0 0 760 800" xmlns="http://www.w3.org/2000/svg">
 <defs><path id="fir" d="M0 0l-14 29 7-3-12 24 9-3-14 28h19v26H5V75h19L10 47l9 3L7 26l7 3Z"/>
 <pattern id="lines" width="4" height="6" patternUnits="userSpaceOnUse"><path stroke="#fff" opacity=".35" d="M0 0H4"/></pattern>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" stitchTiles="stitch"/></filter></defs>
 <path fill="var(--sky)" d="M0 0h760v800H0z"/>
 <circle class="pt-sun" cx="500" cy="280" r="173" fill="var(--sun)"/>
 <g fill="#fff9dd" class="pt-cloud"><path d="M-45 284l145-13 48-19 115 6-33 10 89 10ZM448 174l100-7 65-22 65 3 20 10 100 5Z"/></g>
 <path fill="#86b59b" d="M0 325l95-82 87 90 126-113 130 152 90-83 51 18 84-114 97 106v315H0Z"/>
 <path fill="#fff4d5" d="M0 325l95-82-29 61 31-14-9 44 42-28 25 44-58-19-44 19ZM156 357l152-137-32 80 19-18-11 63 46-85 108 112-96-60-33 60-53-22 8-23ZM550 350l113-157-16 87 28-32 53 96-68-53-44 61 5-39Z"/>
 <path fill="#488f6e" d="M0 273l90 107 44-13 143 81 91-75 82 35 73-57 46 22 191-90v320H0Z"/>
 <path fill="url(#lines)" d="M0 273l90 107 44-13 143 81 91-75 82 35 73-57 46 22 191-90v320H0Z"/>
 <path fill="#143c31" d="M0 404l84-14 200 102 64 3 134-41 41-5 105-55 132-15v187H0Z"/>
 <path fill="var(--lake)" d="M0 510H760V800H0Z"/>
 <path fill="#ffeeb8" d="M365 521h264l-99 10 61 5-170 4 60-10ZM410 557h118l-32 8h-78ZM251 592h220l-100 9ZM603 579h119l-107 5Z"/>
 <g fill="#fff3d9"><path d="M440 614l29-52v52Zm34-35 17 35h-17Z"/><path fill="#11382e" d="M435 618h65l-9 7h-48Z"/></g>
 <path fill="#377453" d="M0 508l130 29 200 98 216 84 214-123v204H0Z"/>
 <g fill="#19533f">${pines(31,660,.9)}</g>
 <g fill="#092f26"><path d="M0 580l208 87 169 82 383-57v110H0Z"/><use href="#fir" transform="translate(40 425) scale(3.1)"/><use href="#fir" transform="translate(118 527) scale(2)"/><use href="#fir" transform="translate(716 465) scale(3)"/><use href="#fir" transform="translate(630 557) scale(2.2)"/></g>
 <g stroke="#11382e" fill="none" stroke-width="4"><path d="M-20 295 788 12M-20 281 788 -2"/><path d="M510 235q15-8 27 6 5-15 23-17m-1 35q10-9 21 0 5-13 18-11"/></g>
 <g class="pt-tram"><g transform="translate(228 208)"><path fill="none" stroke="#092f26" stroke-width="11" d="M-32 12 38-13M0 0l-25 62 25 31"/>
 <path fill="#fb522c" stroke="#092f26" stroke-width="7" d="M-88 98-57 83 57 84 86 98 97 209 58 229H-56l-43-20Z"/>
 <path fill="#092f26" d="M-87 108h169l8 67-178-1Z"/><path stroke="#fb522c" stroke-width="6" d="M-51 103v77M46 103v77M-4 103v77"/><path fill="#a9d7ed" d="M-79 115h21v42ZM-43 115h30l-30 48ZM3 115h33L3 159Z"/>
 <path fill="#fff7e8" d="M-7 184H6v10h10v12H6v10H-7v-10h-10v-12h10Z"/></g></g>
 <path filter="url(#grain)" opacity=".14" d="M0 0h760v800H0Z" pointer-events="none"/></svg>`;
}
const ptIcons=[
'M25 84V48Q16 23 63 13Q76 67 25 67M25 65L53 28M32 58Q48 33 80 46Q75 81 33 72M34 72L65 55',
'M18 68Q12 56 39 42Q50 33 61 46Q90 69 71 77Q64 81 49 74Q25 86 18 68ZM17 34a7 10 0 1 0 .1 0M36 13a7 10 0 1 0 .1 0M58 13a7 10 0 1 0 .1 0M78 32a7 10 0 1 0 .1 0',
'M48 79Q30 65 8 70V19Q29 14 48 26Q69 13 88 19V70Q65 66 48 79V26M18 34L36 38M18 46L36 50M59 38L77 34M59 50L77 46',
'M19 32H77L84 83H12ZM34 44V25a14 14 0 0 1 28 0V44',
'M14 65V18H82V65ZM14 65L5 77H91L82 65M39 33L28 42L39 51M57 33L68 42L57 51',
'M48 6V90M11 26L85 70M11 70L85 26M34 15L48 28L62 15M34 81L48 68L62 81M12 42L30 38L28 18M68 78L66 58L84 55M12 55L30 58L28 78M68 18L66 38L84 42',
'M47 8L74 24L47 40L20 24ZM20 24V54L47 71L74 54V24M47 40V71M10 65L47 88L85 65'];
ptIcons.push("M48 13V83M13 48H83");
function ptIcon(i){return '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="'+ptIcons[i]+'" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/></svg>'}
const ptTimes=['Sat · 10:00','Mon · 16:30','Wed · 15:00','Fri · 16:00','Tue · 17:00','Sun · 10:00','Thu · 16:30'];
function renderRoadmap(){
 const stages=[
  ['Set up your account',
   'Choose <b>Student account</b> if you’re 13–18. Verify your email, select your age and add your skills. For tutoring, mention the subjects and school years you know best.',
   'Choose <b>Client account</b> to hire a student. Verify your email, add your area and select the services you need. Choose <b>Other</b> if your task isn’t listed.'],
  ['Find a time that fits',
   'Browse <b>Find work</b> for nearby jobs. A Wednesday maths lesson starts at 15:00. Can you get there after school and still make it home on time? Check the duration and pay, too.',
   'Select <b>Post a job</b>. For example, ask for an hour of help with fractions on Wednesday. Include the area, start time and what to prepare. Set an hourly rate or a fixed fee.'],
  ['Make a match',
   'Discuss the plan with a trusted adult. If it works for you, tap <b>Apply</b>. Track the request under <b>Applications</b>. Wait for the parent to accept before making travel plans.',
   'Open <b>Job requests</b> and read the applicants’ profiles. Look for experience explaining maths. Accept the student who fits the task. <b>Deny</b> closes an application straight away.'],
  ['Confirm the plan in chat',
   'Once accepted, open <b>Messages</b>. Ask which exercises to bring and confirm the time, meeting place and final pay. Share the plan with a trusted adult before you go.',
   'Open the job chat and confirm where you’ll meet, who will be there and how you’ll pay. Share specific meeting details here instead of putting them in the public listing.'],
  ['Finish the job',
   'After the lesson, tell the parent what you covered and what needs more practice. Check that you’ve received the agreed pay. The job moves to your completed history once the parent approves it.',
   'Check how the lesson went and pay the student as agreed. Select <b>Approve completion</b>, then open <b>Completed &amp; cancelled jobs</b> to rate the student from one to five stars.']
 ];
 return `<section id="pt-how" aria-labelledby="road-title" data-focus="both">
 <div class="road-wrap">
 <small>Getting started &nbsp; / &nbsp; 05 steps</small>
 <h2 id="road-title">How ParTime works</h2>
 <p class="road-intro">Follow a Wednesday maths lesson from the first job post to the last question. See what happens on each side of the booking.</p>
 <div class="road-switch" role="group" aria-label="Show roadmap for">
 ${[['both','Both sides'],['student','Students'],['parent','Parents']].map(([k,label])=>`<button type="button" data-road="${k}" aria-pressed="${k==='both'}">${label}</button>`).join('')}
 </div>
 <ol class="road-list">
 ${stages.map(([title,student,parent],i)=>`<li>
 <h3><span aria-hidden="true">0${i+1}</span>${title}</h3>
 <div class="road-pair">
 <article class="road-student"><h4>Student</h4><p>${student}</p></article>
 <article class="road-parent"><h4>Parent <span>· Client</span></h4><p>${parent}</p></article>
 </div>
 ${i===3?`<details><summary>What if either of us needs to cancel?</summary><p>Open the accepted job and select <b>Cancel job</b>. Write a short reason without private details, review the message and choose <b>Cancel &amp; send</b>. ParTime closes the booking and sends the other person your reason in the job chat.</p></details>`:''}
 </li>`).join('')}
 </ol>
 <div class="pt-bar"><button class="pt-solid" data-jump="jobs">Explore jobs ↓</button><button data-view="create-account">Create account ↗</button></div>
 </div></section>`;
}

function renderLanding(){
 return `<div class="pt">
 <section class="pt-intro"><div class="pt-copy">
 <small>La Châtaigneraie &nbsp; / &nbsp; Ecolint</small>
 <h1>After school.<br><i>On your time.</i></h1>
 <p>Find a local job that fits between classes, practice and the rest of your week.</p>
 <div class="pt-bar"><button class="pt-solid" data-jump="pt-how">How it works ↓</button><button data-view="create-account">Get started ↗</button></div></div>
 <div class="pt-art">${ptPoster()}<div class="pt-controls"><button id="pt-light">Switch to dusk</button><button id="pt-pause">Pause motion</button></div></div></section>
 ${renderRoadmap()}
 <section id="jobs"><small>Explore jobs / Pick a skill</small><h2>What’s your thing?</h2>
 <div class="pt-grid"><div class="pt-list">${neighbourhoodJobs.map(([name],i)=>`<button data-job="${i}">${ptIcon(i)}${name}<span>↗</span></button>`).join('')}</div>
 <article id="pt-detail"><div aria-live="polite" id="pt-description"></div><button id="pt-save"></button> <button data-jump="week">View week ↓</button></article></div>
 <div class="pt-other-tip"><div><h3>Something else?</h3><p>Bike repairs, photography or music lessons? Choose Other in your profile and type in the skills you offer. Clients can post custom jobs too.</p></div><button data-view="create-account">Get started ↗</button></div></section>
 <section id="week"><small>Schedule builder / Sample jobs</small><h2>Make it fit.</h2><p>Pick the days you have free. These estimates use sample rates. Actual pay may change at the client’s discretion.</p>
 <div class="pt-week">${[1,4,2,6,3,0,5].map(i=>`<button data-day="${i}"><small>${ptTimes[i]}</small>${ptIcon(i)}<b>${neighbourhoodJobs[i][0]}</b><span>${neighbourhoodJobs[i][3]/60} h</span></button>`).join('')}</div>
 <div class="pt-bar"><strong id="pt-summary" aria-live="polite"></strong><button id="pt-clear">Clear week</button></div></section>
 <section id="estimate" class="pt-grid"><div><small>Pay calculator</small><h2>Do the maths.</h2><p id="pt-context"></p><p>These rates are examples. Clients set the actual pay and may change their offer. Confirm the amount before accepting.</p></div>
 <div class="pt-calc"><label>Hourly rate <output id="pt-rate-label"></output><input id="pt-rate" type="range" min="5" max="60"></label>
 <label>Time <output id="pt-time-label"></output><input id="pt-time" type="range" min="30" max="300" step="30"></label>
 <small>Estimated pay</small><strong id="pt-total" aria-live="polite"></strong></div></section>
 <section id="pt-practice" class="pt-grid"><div><small>Application practice</small><h2>Your first message.</h2><p>Someone needs maths help on Wednesday at 15:00. Which reply would you send?</p></div>
 <div><button data-reply="0">“Hi, is this still available?”</button><button data-reply="1">“I can do Wednesday at 15:00. I’ve helped my brother with fractions. Which topics should I prepare?”</button><button data-reply="2">“I’m good at maths. When do you need me?”</button><p id="pt-feedback" aria-live="polite">Try a reply to get feedback. Nothing is sent.</p></div></section>
 <section id="pt-faq"><small>Questions</small><h2>Before you start</h2>
 ${[['Who can find work here?','ParTime is for students aged 13 to 18 in the Ecolint – La Châtaigneraie community.'],['What if I have no experience?','Start with something you already do for family or friends. Give one specific example and be honest about what you can take on.'],['What should I check before accepting?','Talk through the task, pay, travel and meeting place with a parent or trusted adult. Pass on anything that makes you uncomfortable.'],['Are these real job listings?','The homepage examples are for planning. Sign in to see jobs posted by the community.'],['Is every job paid by the hour?','Clients can offer a fixed amount or an hourly rate. Check the listing before applying.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
 <section class="pt-end"><h2>Ready when you are.</h2><div class="pt-bar"><button class="pt-solid" data-view="create-account">Create account ↗</button><button data-view="login">Sign in</button><button data-jump="jobs">Back to jobs ↑</button></div></section></div>`;
}
let ptMotionPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const choice=localStorage.getItem('pt-motion');if(choice!==null)ptMotionPaused=choice==='true'}catch{}
function bindNeighbourhood(){
 const root=document.querySelector('.pt');
 if(!root)return;
 const get=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
 all('[data-jump]').forEach(b=>b.onclick=()=>get('#'+b.dataset.jump).scrollIntoView({behavior:ptMotionPaused?'instant':'smooth'}));
 const rate=get('#pt-rate'),time=get('#pt-time');
 function total(){
  get('#pt-rate-label').textContent='CHF '+rate.value;
  get('#pt-time-label').textContent=time.value/60+' h';
  get('#pt-total').textContent='CHF '+Number((rate.value*time.value/60).toFixed(2));
 }
 rate.oninput=time.oninput=total;
 const cards=all('[data-job]'),week=new Set(),save=get('#pt-save');
 let current=1;
 function syncWeek(){
  let hours=0,sum=0;
  for(const i of week){let h=neighbourhoodJobs[i][3]/60;hours+=h;sum+=h*neighbourhoodJobs[i][4]}
  get('#pt-summary').textContent=hours+' h  /  CHF '+sum;
  all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(week.has(+b.dataset.day))));
  save.textContent=week.has(current)?'Remove from week −':'Add to week +';
  save.setAttribute('aria-pressed',String(week.has(current)));
 }
 function toggle(i){if(week.has(i))week.delete(i);else week.add(i);syncWeek()}
 save.onclick=()=>toggle(current);
 all('[data-day]').forEach(b=>b.onclick=()=>toggle(+b.dataset.day));
 get('#pt-clear').onclick=()=>{week.clear();syncWeek()};
 function choose(i){
  current=i;
  const [name,title,task,minutes,pay,bg]=neighbourhoodJobs[i];
  cards.forEach((c,k)=>c.setAttribute('aria-pressed',String(k===i)));
  get('#pt-detail').style.background=bg;
  get('#pt-description').innerHTML=`<small>Sample job · ${ptTimes[i]}</small>${ptIcon(i)}<h3>${title}</h3><p>${task}</p><b>${minutes/60} h &nbsp; / &nbsp; CHF ${pay} per hour</b><div class="pt-terms">Example rate only. Clients set their own rates, which may change.</div>`;
  get('#pt-context').textContent='Starting with the '+name.toLowerCase()+' example.';
  rate.value=pay;time.value=minutes;total();syncWeek();
 }
 cards.forEach((b,i)=>b.onclick=()=>choose(i));choose(1);
 get('#pt-light').onclick=e=>{e.currentTarget.textContent=root.classList.toggle('dusk')?'Switch to day':'Switch to dusk'};
 all('[data-reply]').forEach((b,i)=>b.onclick=()=>{
  all('[data-reply]').forEach(r=>r.setAttribute('aria-pressed',String(r===b)));
  get('#pt-feedback').textContent=['A friendly start. Add when you’re free and one example of how you can help.','Strong choice. You confirmed the time, gave a relevant example and asked a useful question.','The time is already in the listing. Confirm it works for you and mention a topic you know well.'][i]
 });
 const road=get('#pt-how');
 const choices=all('[data-road]');
 choices.forEach(button=>button.onclick=()=>{
  road.dataset.focus=button.dataset.road;
  choices.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
 });
 const pause=get('#pt-pause');
 function motion(){
  root.classList.toggle('still',ptMotionPaused);
  pause.textContent=ptMotionPaused?'Play motion':'Pause motion';
  pause.setAttribute('aria-pressed',String(ptMotionPaused));
 }
 pause.onclick=()=>{ptMotionPaused=!ptMotionPaused;motion()};motion();
}

function renderLogin() {
  const loginNotice = routeMeta.loginNotice || "";
  return `
    <section class="auth-layout auth-layout--single auth-layout--login">
      <div class="auth-panel auth-panel--login">
        <p class="eyebrow">La Châtaigneraie / Ecolint</p>
        <h1>Sign in</h1>
        <p class="muted">Use the email you registered with. Your account opens directly to your student or client dashboard.</p>
        ${loginNotice ? `<div class="form-success">${escapeHtml(loginNotice)}</div>` : ""}
        <form class="stack-form" id="loginForm">
          <label>
            <span>Email</span>
            <input type="email" name="email" placeholder="name@example.com" autocomplete="username" required />
          </label>
          ${passwordFieldMarkup("password","Password","current-password").replace("At least 8 characters","Enter your password")}
          <button class="primary full" type="submit">Sign in ↗</button>
        </form>
        <div class="auth-action-stack">
          <button class="secondary full" type="button" data-view="create-account">Create account</button>
          <button class="text-link auth-forgot-link" type="button" data-view="forgot-password">Forgot password?</button>
        </div>
      </div>
    </section>
  `;
}

function renderForgotPassword() {
  const resetEmail = routeMeta.email || "";
  const resetNotice = routeMeta.resetNotice || "";
  return `
    <section class="auth-layout auth-layout--single auth-layout--login">
      <div class="auth-panel auth-panel--login">
        <p class="eyebrow">La Châtaigneraie / Ecolint</p>
        <h1>Reset password</h1>
        <p class="muted">We’ll send a reset code and let you set a new password for the account that matches your email.</p>
        ${resetNotice ? `<div class="form-success">${escapeHtml(resetNotice)}</div>` : ""}
        <form class="stack-form" id="forgotPasswordForm">
          <label>
            <span>Email</span>
            <input type="email" name="email" value="${escapeHtml(resetEmail)}" required />
          </label>
          <button class="secondary full" type="button" data-action="send-reset-code">Send reset code</button>
          <label>
            <span>Reset code</span>
            <input type="text" name="resetCode" inputmode="numeric" maxlength="8" placeholder="Enter your code" />
          </label>
          <label>
            <span>New password</span>
            <input type="password" name="password" minlength="8" required />
          </label>
          <label>
            <span>Confirm password</span>
            <input type="password" name="confirmPassword" minlength="8" required />
          </label>
          <button class="primary full" type="submit">Update password</button>
        </form>
        <div class="auth-action-stack">
          <button class="text-link auth-forgot-link" type="button" data-view="login">Back to sign in</button>
        </div>
      </div>
    </section>
  `;
}

function renderCreateAccount() {
  return `
    <section class="auth-layout auth-layout--single">
      <div class="auth-panel">
        <p class="eyebrow">New account</p>
        <h1>Create account</h1>
        <p class="muted">Choose what you want to do. Next, verify your email and set up your profile.</p>
        <div class="account-choices account-choices--stackable">
          <button class="account-card account-card--client" data-view="onboard-client" data-stage="register" type="button">
            <span class="account-card-label">${ptIcon(3)} Client account</span>
            <strong>Hire a student ↗</strong>
            <small>Set a rate, compare applications and message the student you choose.</small>
          </button>
          <button class="account-card account-card--worker" data-view="onboard-worker" data-stage="register" type="button">
            <span class="account-card-label">${ptIcon(2)} Student account</span>
            <strong>Find work ↗</strong>
            <small>Choose your skills, browse nearby jobs and track your earnings.</small>
          </button>
        </div>
      </div>
    </section>
  `;
}

function renderClientOnboarding() {
  const client = getClient() || findUserByEmail(routeMeta.email || "");
  const stage =
    routeMeta.stage ||
    (!client ? "register" : !client.emailVerificationSentAt ? "register" : !client.emailVerifiedAt ? "verify" : !onboardingCompleted(client) ? "details" : "details");
  if (stage === "register") return renderClientRegistrationScreen();
  if (stage === "details") return renderClientDetailsForm();
  return renderClientVerificationScreen();
}

function renderClientRegistrationScreen() {
  return `
    <section class="form-page">
      <div class="section-heading">
        <p class="eyebrow">Client sign up</p>
        <h1>Create your account</h1>
        <p class="muted">Choose an email you can open now. You’ll need the eight-digit code we send to finish signing up.</p>
      </div>
      <form class="profile-form" id="clientOnboardingForm" data-form="client-register">
        <div class="verification-card">
          <label>
            <span>Email</span>
            <input type="email" name="email" value="" placeholder="name@example.com" autocomplete="username" required />
          </label>
          ${passwordFieldMarkup("password", "Create password", "new-password")}
          <div class="verification-status">
            Already registered? <button class="text-link" type="button" data-view="login">Sign in</button> · <button class="text-link" type="button" data-view="create-account">Change account type</button>
          </div>
        </div>
        <div class="form-actions onboarding-actions">
          <button class="primary" type="submit">Send verification code ↗</button>
        </div>
      </form>
    </section>
  `;
}

function renderClientVerificationScreen() {
  const client = getClient(routeMeta.userId) || getClient() || findUserByEmail(routeMeta.email || "");
  return `
    <section class="form-page">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Client sign up</p>
          <h1>Verify your email</h1>
          <p class="muted">Enter the eight digits from your email. If they haven’t arrived, check your spam folder or request a new code.</p>
        </div>
        <div class="section-actions">
          <button class="secondary small" type="button" data-view="create-account">Back</button>
        </div>
      </div>
      <div class="verification-layout verification-layout--vertical">
        <form class="profile-form" id="clientOnboardingForm" data-form="client-verify">
          <label>
            <span>Verification code</span>
            <input
              type="text"
              name="emailVerificationCode"
              inputmode="numeric"
              maxlength="8"
              placeholder="Enter the 8 digit code"
              required
            />
          </label>
          <div class="verification-status ${client.emailVerifiedAt ? "is-confirmed" : ""}">
            ${client.emailVerifiedAt ? "Email verified. Continue to your profile details." : "Enter the code you received by email."}
          </div>
          <div class="form-actions onboarding-actions verification-actions">
            <button class="secondary small" type="button" data-action="send-client-email-code">Resend code</button>
            <button class="primary" type="button" data-action="verify-client-email-code">Verify code</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderClientDetailsForm() {
  const client = getClient(routeMeta.userId) || getClient() || findUserByEmail(routeMeta.email || "");
  const isProfileEdit = routeMeta.mode === "edit";
  const onboarding = onboardingInfo(client);
  return `
    <section class="form-page">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Client profile</p>
          <h1>${isProfileEdit ? "Edit your profile" : "Finish your setup"}</h1>
          <p class="muted">${isProfileEdit ? "Update the details below whenever you want." : "Choose your area and the services you need. Your preferred currency sets the default on new posts."}</p>
        </div>
        <div class="section-actions">
          ${isProfileEdit ? `<button class="secondary small" type="button" data-action="back-from-profile-edit">Back</button>` : ""}
        </div>
      </div>
      <form class="profile-form" id="clientOnboardingForm" data-form="client-details">
        <div class="onboarding-progress" aria-hidden="true">
          <span class="onboarding-progress__label">Profile details</span>
          <div class="onboarding-progress__track"><span class="onboarding-progress__bar" style="width:100%"></span></div>
        </div>
        <div class="form-grid onboarding-grid">
          <label>
            <span>Preferred name</span>
            <input type="text" name="name" placeholder="First Last" value="${escapeHtml(onboarding.preferredName || client.name || "")}" required />
          </label>
          <label>
            <span>Last name</span>
            <input type="text" name="surname" value="${escapeHtml(onboarding.surname || client.surname || "")}" required />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value="${escapeHtml(client.email)}" readonly />
          </label>
          <label>
            <span>Phone number</span>
            <input type="tel" name="phone" value="${escapeHtml(client.phone || "")}" placeholder="Optional" />
          </label>
          <label>
            <span>Country of residence</span>
            <select name="country" required>${countryOptions(onboarding.country || client.country)}</select>
          </label>
          <label>
            <span>Postal code</span>
            <input type="text" name="postalCode" value="${escapeHtml(userPostalCode(client))}" placeholder="Enter your postal code" required />
          </label>
          <label>
            <span>Locality</span>
            <input type="text" name="locality" value="${escapeHtml(client.location)}" placeholder="Detected from your postal code" required />
          </label>
          <label>
            <span>Preferred currency</span>
            <select name="preferredCurrency" required>${currencyOptions(client.preferredCurrency || "CHF")}</select>
          </label>
          <fieldset class="form-grid__full">
            <legend>What languages do you speak?</legend>
            <div class="check-grid">${languageCheckboxes(client.languages || client.language)}</div>
          </fieldset>
        </div>
        <fieldset>
          <legend>Services you are interested in</legend>
          <div class="check-grid">${serviceCheckboxes(client.typicalServices,true)}</div>
        </fieldset>
        ${ptCustomEditor(client.typicalServices)}
        <label>
          <span>About you</span>
          <textarea name="about" rows="3" placeholder="Tell helpers a little about your household and what you need">${escapeHtml(onboarding.about || "")}</textarea>
        </label>
        <div class="form-actions">
          <button class="primary" type="submit">${isProfileEdit ? "Save changes" : "Finish setup"}</button>
        </div>
      </form>
    </section>
  `;
}

function renderWorkerOnboarding() {
  const worker = getWorker() || findUserByEmail(routeMeta.email || "");
  const stage =
    routeMeta.stage ||
    (!worker ? "register" : !worker.emailVerificationSentAt ? "register" : !worker.emailVerifiedAt ? "verify" : !onboardingCompleted(worker) ? "details" : "details");
  if (stage === "register") return renderWorkerRegistrationScreen();
  if (stage === "details") return renderWorkerDetailsForm();
  return renderWorkerVerificationScreen();
}

function renderWorkerRegistrationScreen() {
  return `
    <section class="form-page">
      <div class="section-heading">
        <p class="eyebrow">Student sign up</p>
        <h1>Create your account</h1>
        <p class="muted">Choose an email you can open now. You’ll need the eight-digit code we send to finish signing up.</p>
      </div>
      <form class="profile-form" id="workerOnboardingForm" data-form="worker-register">
        <div class="verification-card">
          <label>
            <span>Email</span>
            <input type="email" name="email" value="" placeholder="name@example.com" autocomplete="username" required />
          </label>
          ${passwordFieldMarkup("password", "Create password", "new-password")}
          <div class="verification-status">
            Already registered? <button class="text-link" type="button" data-view="login">Sign in</button> · <button class="text-link" type="button" data-view="create-account">Change account type</button>
          </div>
        </div>
        <div class="form-actions onboarding-actions">
          <button class="primary" type="submit">Send verification code ↗</button>
        </div>
      </form>
    </section>
  `;
}

function renderWorkerVerificationScreen() {
  const worker = getWorker(routeMeta.userId) || getWorker() || findUserByEmail(routeMeta.email || "");
  return `
    <section class="form-page">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Student sign up</p>
          <h1>Verify your email</h1>
          <p class="muted">Enter the eight digits from your email. If they haven’t arrived, check your spam folder or request a new code.</p>
        </div>
        <div class="section-actions">
          <button class="secondary small" type="button" data-view="create-account">Back</button>
        </div>
      </div>
      <div class="verification-layout verification-layout--vertical">
        <form class="profile-form" id="workerOnboardingForm" data-form="worker-verify">
          <label>
            <span>Verification code</span>
            <input
              type="text"
              name="emailVerificationCode"
              inputmode="numeric"
              maxlength="8"
              placeholder="Enter the 8 digit code"
              required
            />
          </label>
          <div class="verification-status ${worker.emailVerifiedAt ? "is-confirmed" : ""}">
            ${worker.emailVerifiedAt ? "Email verified. Continue to your profile details." : "Enter the code you received by email."}
          </div>
          <div class="form-actions onboarding-actions verification-actions">
            <button class="secondary small" type="button" data-action="send-worker-email-code">Resend code</button>
            <button class="primary" type="button" data-action="verify-worker-email-code">Verify code</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderWorkerDetailsForm() {
  const worker = getWorker(routeMeta.userId) || getWorker() || findUserByEmail(routeMeta.email || "");
  const isProfileEdit = routeMeta.mode === "edit";
  const onboarding = onboardingInfo(worker);
  return `
    <section class="form-page">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Student profile</p>
          <h1>${isProfileEdit ? "Edit your profile" : "Finish your setup"}</h1>
          <p class="muted">${isProfileEdit ? "Update the details below whenever you want." : "Choose your area and skills to highlight matching jobs. Leave contact details and your exact address out of your bio."}</p>
        </div>
        <div class="section-actions">
          ${isProfileEdit ? `<button class="secondary small" type="button" data-action="back-from-profile-edit">Back</button>` : ""}
        </div>
      </div>
      <form class="profile-form" id="workerOnboardingForm" data-form="worker-details">
        <div class="onboarding-progress" aria-hidden="true">
          <span class="onboarding-progress__label">Profile details</span>
          <div class="onboarding-progress__track"><span class="onboarding-progress__bar" style="width:100%"></span></div>
        </div>
        <div class="worker-profile-row">
          <div class="photo-uploader">
            ${renderAvatar(worker, "large")}
            <label class="file-button">
              <span>Upload photo</span>
              <input type="file" name="photo" id="photoInput" accept="image/*" />
            </label>
          </div>
          <div class="form-grid onboarding-grid">
            <label>
              <span>Preferred name</span>
              <input type="text" name="name" placeholder="First Last" value="${routeMeta.mode === "edit" ? escapeHtml(worker.name) : escapeHtml(onboarding.preferredName || "")}" required />
            </label>
            <label>
              <span>Age</span>
              <select name="age" required>
                <option value="">Choose your age</option>
                ${WORKER_AGES.map(n=>`<option value="${n}" ${!onboarding.ageRange && Number(worker.age)===n?'selected':''}>${n}</option>`).join('')}
              </select>
            </label>
            <label>
              <span>Email</span>
              <input type="email" value="${escapeHtml(worker.email)}" readonly />
            </label>
            <label>
              <span>Phone number</span>
              <input type="tel" name="phone" value="${escapeHtml(worker.phone || "")}" placeholder="Optional" />
            </label>
            <label>
              <span>Country of residence</span>
              <select name="country" required>${countryOptions(onboarding.country || worker.country)}</select>
            </label>
            <label>
              <span>Postal code</span>
              <input type="text" name="postalCode" value="${escapeHtml(userPostalCode(worker))}" placeholder="Enter your postal code" required />
            </label>
            <label>
              <span>Locality</span>
              <input type="text" name="locality" value="${escapeHtml(worker.location)}" placeholder="Detected from your postal code" required />
            </label>
            <fieldset class="form-grid__full">
              <legend>What languages do you speak?</legend>
              <div class="check-grid">${languageCheckboxes(worker.languages || worker.language)}</div>
            </fieldset>
          </div>
        </div>
        <label>
          <span>Short bio</span>
          <textarea name="bio" rows="4" required>${escapeHtml(worker.bio)}</textarea>
        </label>
        <fieldset>
          <legend>Services offered</legend>
          <div class="check-grid">${serviceCheckboxes(worker.services, true)}</div>
        </fieldset>
        ${ptCustomEditor(worker.services)}
        <label>
          <span>Certifications and skills (optional)</span>
          <input type="text" name="certifications" value="${escapeHtml(worker.certifications.join(", "))}" />
        </label>
        <div class="form-actions">
          <button class="primary" type="submit">${isProfileEdit ? "Save changes" : "Finish setup"}</button>
        </div>
      </form>
    </section>
  `;
}

function renderClientDashboard() {
  const client = getClient();
  const clientJobs = state.jobs
    .filter((job) => job.clientId === client.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const activeJobs = clientJobs.filter(job=>!["Completed","Canceled"].includes(job.status));
  const past=clientJobs.filter(job=>["Completed","Canceled"].includes(job.status));
  const clientNotifications = buildClientNotifications(client);
  const clientUnreadCount = clientNotifications.filter((item) => item.unread).length;

  return `
    <section class="dashboard-shell">
      <div class="dashboard-heading"><div class="pt-ridge" aria-hidden="true">${ptPoster()}</div>
        <div>
          <p class="eyebrow">Client dashboard</p>
          <h1>Welcome, ${escapeHtml(client.name)}</h1>
          <p aria-live="polite">${escapeHtml(client.location)} · ${activeJobs.length} active posts · ${clientJobs.reduce((n,j)=>n+j.applications.filter(a=>a.status==="Applied").length,0)} pending requests</p>
        </div>
      <div class="dashboard-actions">
          <button class="icon-button" type="button" data-action="open-messages" aria-label="Open messages">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v13H9l-6 4zM7 9h10M7 12h7"/></svg>
          </button>
          <button class="icon-button" type="button" data-action="open-notifications" aria-label="Client notifications">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16l-2-5V9a6 6 0 0 0-12 0v3ZM10 20q2 3 4 0"/></svg>
            ${clientUnreadCount ? `<span class="icon-badge">${clientUnreadCount}</span>` : ""}
          </button>
          <button class="secondary" data-view="onboard-client" data-stage="details" data-mode="edit">Edit profile</button>
        </div>
      </div>

      ${ptDashIntro(true)}
      <section class="dashboard-section">
        <div class="panel-heading">
          <h2>Active job posts</h2>
          <span>${activeJobs.length} active</span>
        </div>
        <div class="job-list">
          ${activeJobs.map(renderClientJobCard).join("") || renderEmpty("No active jobs posted yet.")}
        </div>
      </section>

      <div class="two-column">
        <section class="panel">
          <div class="panel-heading">
            <h2>Post a job</h2>
            <span class="pill">Public feed</span>
          </div>
          <p class="pt-note">Include the task and start time in the title. Use messages for the exact meeting point once you’ve chosen a student.</p><form class="stack-form" id="postJobForm">
            <label>
              <span>Title</span>
              <input type="text" name="title" placeholder="Example: Walk the dog after school" required />
            </label>
            <label class="themed-select-label">
              <span>Job type</span>
              <select name="category" required>${categoryOptions("Lawn Care")}<option value="__other__">Other</option></select>
            </label>
            <label hidden><span>Job type</span><input name="otherJob" maxlength="60" placeholder="For example, bike repairs" disabled>
            </label>
            <div class="form-grid compact">
              <label>
                <span>Date</span>
                <input type="date" name="date" min="${postingDate()}" value="${postingDate()}" required />
              </label>
              <label>
                <span>Pay type</span>
                <select name="payType" required>
                  <option value="Fixed">Fixed price</option>
                  <option value="Hourly">Hourly rate</option>
                </select>
              </label>
              <label>
                <span>Amount</span>
                <input type="number" name="pay" min="0" step="0.01" value="40" required />
              </label>
              <label>
                <span>Currency</span>
            <select name="currency" required>${currencyOptions(client.preferredCurrency || "CHF")}</select>
              </label>
              <label>
                <span>Estimated hours</span>
                <input type="number" name="estimatedHours" min="0.25" step="0.25" value="2" required />
              </label>
            </div>
            <label class="negotiable-bubble">
              <input type="checkbox" name="negotiable" />
              <span>Negotiable</span>
            </label>
            <output id="pt-price" aria-live="polite"></output><button class="primary full" type="submit">Post job</button>
          </form>
        </section>

        <section class="panel">
          <div class="panel-heading">
            <h2>Job requests</h2>
            <button type="button" id="refresh-requests" class="secondary small">Refresh requests</button>
          </div>
          <p class="pt-note" role="status" id="request-status">Checking automatically</p>
          ${renderClientRequestInbox(clientJobs)}
        </section>
      </div>
      ${past.length?`<section class="dashboard-section"><div class="panel-heading"><h2>Completed &amp; cancelled jobs</h2></div><div class="job-list">${past.map(renderClientJobCard).join("")}</div></section>`:''}
    </section>
  `;
}

function renderClientRequestInbox(clientJobs) {
  const requests = clientJobs
    .flatMap((job) =>
      (job.applications || [])
        .filter((application) => application.status === "Applied")
        .map((application) => ({
          job,
          application,
          worker: getWorker(application.workerId)
        }))
    )
    .sort((a, b) => new Date(b.application.appliedAt) - new Date(a.application.appliedAt));

  if (!requests.length) {
    return renderEmpty("Student requests will appear here.");
  }

  return `
    <div class="request-list request-list--compact">
      ${requests
        .map(
          ({ job, application, worker }) => `
            <article class="request-item">
              ${renderAvatar(worker)}
              <div>
                ${profileButton(worker)}
                <span>${escapeHtml(job.title)} • ${escapeHtml(job.category)}</span>
                <small>Requested ${formatNotificationTime(application.appliedAt)}</small>
                <button class="cancel-job" type="button" data-deny="${escapeHtml(job.id)}" data-worker="${escapeHtml(worker.id)}">Deny</button>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderClientJobCard(job) {
  const acceptedWorker = job.acceptedWorkerId ? getWorker(job.acceptedWorkerId) : null;

  return `
    <article class="job-card ${statusClass(job.status)}">
      <div class="job-topline">
        <div>
          <div class="pt-category">${ptIcon(categories.includes(job.category)?categories.indexOf(job.category):7)}</div><h3>${escapeHtml(job.title)}</h3>
          <div class="chip-row">
            <span class="chip blue">${escapeHtml(job.category)}</span>
            <span class="chip">${formatDate(job.date)}</span>
            <span class="chip">${escapeHtml(job.location)}</span>
            <span class="chip status">${escapeHtml(job.status)}</span>
            <span class="chip">${escapeHtml(job.payType)}</span>
            ${job.negotiable ? `<span class="chip negotiable">Negotiable</span>` : ""}
          </div>
        </div>
        <strong class="pay">${escapeHtml(paymentLabel(job))}</strong>
      </div>

      ${
        acceptedWorker
          ? `
            <div class="accepted-strip">
              ${renderAvatar(acceptedWorker)}
              <div>
                ${profileButton(acceptedWorker)}
                <span>${job.status === "Canceled" ? "Booking cancelled" : job.status === "Completed" ? "Completed this job" : "Accepted and in progress"}</span>
                <small>${escapeHtml(ratingSummary(acceptedWorker))}</small>
              </div>
              <div class="accepted-strip__actions">
                ${cancelLink(job)}
                ${
                  job.status === "In Progress"
                    ? `<button class="primary small" data-action="complete-job" data-job-id="${job.id}">Approve completion</button>`
                    : ""
                }
                <button class="secondary small" type="button" data-action="open-conversation" data-job-id="${escapeHtml(job.id)}">
                  Message
                </button>
              </div>
            </div>
          `
          : ""
      }

      ${acceptedWorker && job.status === "Completed" ? renderRatingPanel(job, acceptedWorker) : ""}

      <div class="job-subsection">
        <h4>Applications</h4>
        ${
          job.applications.length
            ? job.applications.map((application) => renderApplicationRow(job, application)).join("")
            : `<p class="muted">No applications yet.</p>`
        }
      </div>

    </article>
  `;
}

function renderRatingPanel(job, worker) {
  const existing = (worker.ratings || []).find((rating) => rating.jobId === job.id && rating.clientId === job.clientId);
  if (existing) {
    return `
      <div class="rating-panel">
        <strong>Client rating</strong>
        <span>${escapeHtml(starsText(existing.stars))} Rated ${existing.stars} / 5. Public profile: ${escapeHtml(ratingSummary(worker))}</span>
        ${existing.comment ? `<p class="rating-comment-copy">${escapeHtml(existing.comment)}</p>` : ""}
      </div>
    `;
  }

  return `
    <div class="rating-panel">
      <strong>Rate this student</strong>
      <span>Average rating becomes public after 5 ratings.</span>
      <div class="star-row" aria-label="Rate student">
        ${[1, 2, 3, 4, 5]
          .map(
            (stars) => `
              <button type="button" aria-label="Rate ${stars} out of 5" class="star-button" data-action="rate-worker" data-job-id="${job.id}" data-worker-id="${worker.id}" data-stars="${stars}">
                ${stars} ★
              </button>
            `
          )
          .join("")}
      </div>
      <label class="rating-comment-field">
        <span>Optional comment</span>
        <textarea name="ratingComment" rows="2" placeholder="Write a short note about the work"></textarea>
      </label>
    </div>
  `;
}

function renderApplicationRow(job, application) {
  const worker = getWorker(application.workerId);
  const client = getClient(job.clientId);
  const canAccept = job.status === "Open" && application.status === "Applied";

  const canMessage = Boolean(job.acceptedWorkerId === worker.id || application.status === "Accepted");
  return `
    <div class="application-row">
      ${renderAvatar(worker)}
      <div class="application-copy">
        ${profileButton(worker)}
        <span>${escapeHtml(worker.age)} years old, ${escapeHtml(worker.school)}. Speaks ${escapeHtml(languageDisplay(worker.languages || worker.language))}.</span>
        <small>Applied ${dateTimeLabel(application.appliedAt)} at ${escapeHtml(paymentLabel(job))}. ${escapeHtml(ratingSummary(worker))}</small>
      </div>
      <span class="pill">${escapeHtml(application.status)}</span>
      <div class="application-actions">
        ${canAccept?`<button class="cancel-job" type="button" data-deny="${escapeHtml(job.id)}" data-worker="${escapeHtml(worker.id)}">Deny</button>`:''}
        ${
          canMessage
            ? `<button class="secondary small" type="button" data-action="open-conversation" data-job-id="${escapeHtml(job.id)}">Message</button>`
            : ""
        }
        ${canAccept ? `<button class="primary small" data-action="accept-application" data-job-id="${job.id}" data-worker-id="${worker.id}">Accept</button>` : ""}
      </div>
    </div>
  `;
}

function renderWorkerDashboard() {
  const worker = getWorker();
  const applications = getApplicationsForWorker(worker.id);
  const inProgress = state.jobs.filter((job) => job.status === "In Progress" && job.acceptedWorkerId === worker.id);
  const feedJobs = getFilteredFeedJobs(worker.id);

  const workerNotifications = buildWorkerNotifications(worker);
  const workerUnreadCount = workerNotifications.filter((item) => item.unread).length;

  return `
    <section class="dashboard-shell">
      <div class="dashboard-heading"><div class="pt-ridge" aria-hidden="true">${ptPoster()}</div>
        <div class="worker-heading">
          ${renderAvatar(worker, "large")}
          <div>
            <p class="eyebrow">Student dashboard</p>
            <h1>${escapeHtml(worker.name)}</h1>
            <p>${escapeHtml(worker.location)}. ${escapeHtml(worker.age)} years old. Speaks ${escapeHtml(languageDisplay(worker.languages || worker.language))}.</p>
            <span class="profile-rating">${escapeHtml(ratingSummary(worker))}</span>
          </div>
        </div>
        <div class="dashboard-actions">
          <button class="icon-button" type="button" data-action="open-messages" aria-label="Open messages">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v13H9l-6 4zM7 9h10M7 12h7"/></svg>
          </button>
          <button class="icon-button" type="button" data-action="open-notifications" aria-label="Student notifications">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16l-2-5V9a6 6 0 0 0-12 0v3ZM10 20q2 3 4 0"/></svg>
            ${workerUnreadCount ? `<span class="icon-badge">${workerUnreadCount}</span>` : ""}
          </button>
          <button class="secondary" data-action="open-profile" data-worker-id="${escapeHtml(worker.id)}">View profile</button>
          <button class="secondary" data-view="onboard-worker" data-stage="details" data-mode="edit">Edit profile</button>
        </div>
      </div>

      ${ptDashIntro(false)}<div class="metric-grid">
        <article class="metric-card">
          <span>Lifetime earned</span>
          <strong>${formatTotals(workerEarningsTotals(worker.id))}</strong>
        </article>
        <article class="metric-card">
          <span>Applications</span>
          <strong>${applications.length}</strong>
        </article>
        <article class="metric-card">
          <span>In progress</span>
          <strong>${inProgress.length}</strong>
        </article>
        <article class="metric-card">
          <span>Completed</span>
          <strong>${applications.filter(({job})=>job.status==="Completed"&&job.acceptedWorkerId===worker.id).length}</strong>
        </article>
      </div>

      ${inProgress.length ? `<div class="pt-upcoming"><h2>Coming up</h2>${inProgress.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(j=>`<div><strong>${escapeHtml(j.title)}</strong><span>${formatDate(j.date)}</span><button class="secondary small" data-action="open-conversation" data-job-id="${escapeHtml(j.id)}">Message ↗</button>${cancelLink(j)}</div>`).join("")}</div>`:""}
      ${helperNotice ? `<div class="notice-banner">${escapeHtml(helperNotice)}</div>` : ""}

      <section class="dashboard-section">
        <div class="panel-heading">
          <div>
            <h2>Available jobs nearby</h2>
            <span>${feedJobs.length} matching jobs</span>
          </div>
        </div>
        <p class="pt-note">A strong match means the job is in your area and uses a skill on your profile. Hourly totals are estimates.</p><div class="feed-toolbar">
          <label>
            <span>Search</span>
            <input type="search" id="jobSearch" value="${escapeHtml(helperSearch)}" placeholder="Search title, type, or location" />
          </label>
          <label class="themed-select-label">
            <span>Filter category</span>
            <select id="jobFilter">
              <option value="All">All categories</option><option value="__other__" ${helperFilter==="__other__"?"selected":""}>Other jobs</option>
              ${categories
                .map(
                  (category) => `
                    <option value="${escapeHtml(category)}" ${helperFilter === category ? "selected" : ""}>${escapeHtml(category)}</option>
                  `
                )
                .join("")}
            </select>
          </label>
        </div>
        <div class="job-grid">
          ${feedJobs.map((job) => renderWorkerJobCard(job, worker)).join("") || renderEmpty("No jobs to show. Try a different category or check back for new posts.")}
        </div>
      </section>

      <section class="dashboard-section">
        <div class="panel-heading">
          <h2>My applications</h2>
          <span>${applications.length} total</span>
        </div>
        <p class="pt-note">Check your application status here. Once accepted, use Message to confirm the details.</p><div class="timeline-list">
          ${
            applications
              .map(
                ({ job, application }) => `
                  <article class="timeline-item">
                    <span class="timeline-dot ${statusClass(job.status)}"></span>
                    <div>
                      <strong>${escapeHtml(job.title)}</strong>
                      <span>${escapeHtml(job.status==="Canceled" && job.acceptedWorkerId===worker.id?"Cancelled":job.status === "Completed" && job.acceptedWorkerId === worker.id ? "Completed" : application.status)}. ${escapeHtml(job.category)}. ${escapeHtml(paymentLabel(job))}</span>
                      <small>Applied ${dateTimeLabel(application.appliedAt)}</small>
                    </div>
                    ${
                      job.acceptedWorkerId === worker.id || application.status === "Accepted"
                        ? `<button class="secondary small" type="button" data-action="open-conversation" data-job-id="${escapeHtml(job.id)}">Message</button>`
                        : ""
                    }
                  </article>
                `
              )
              .join("") || renderEmpty("Applications will appear here.")
          }
        </div>
      </section>

    </section>
  `;
}

function renderMessagesView() {
  const session = readSession();
  if (!session) {
    return `
      <section class="messages-shell messages-shell--locked">
        <div class="access-page panel">
          <p class="eyebrow">Messages</p>
          <h1>Sign in to open messages</h1>
          <p class="muted">This conversation stays private. Please sign in to continue.</p>
          <div class="action-row">
            <button class="primary" data-view="login">Sign in</button>
            <button class="secondary" data-view="landing">Home</button>
          </div>
        </div>
      </section>
    `;
  }

  const conversations = getAccessibleConversations(session.role, session.id);
  const activeConversationId = routeMeta.conversationId || conversations[0]?.id || "";
  const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId) || conversations[0] || null;
  const activeMessages = activeConversation ? getConversationMessages(activeConversation.id) : [];
  const { job, client, worker } = activeConversation ? getConversationParticipants(activeConversation) : {};
  const partner = session.role === "client" ? worker : client;
  const previewName = partner ? partner.name : "Conversation";
  if (routeMeta.conversationId && !activeConversation) {
    return `
      <section class="messages-shell messages-shell--locked">
        <div class="access-page panel">
          <p class="eyebrow">Messages</p>
          <h1>Conversation unavailable</h1>
          <p class="muted">You do not have access to this conversation, or it does not exist.</p>
          <div class="action-row">
            <button class="primary" data-action="go-back-from-messages">Back</button>
            <button class="secondary" data-view="${session.role === "client" ? "client-dashboard" : "worker-dashboard"}">Dashboard</button>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="messages-shell">
      <div class="section-heading section-heading--with-actions">
        <div>
          <p class="eyebrow">Messages</p>
          <h1>Messages</h1>
          <p class="muted">Chat opens when an application is accepted. Confirm the time, task and pay here before the job starts.</p>
        </div>
        <div class="section-actions">
          <button class="secondary small" type="button" data-action="go-back-from-messages">Back</button>
        </div>
      </div>

      <div class="messages-layout">
        <aside class="messages-list panel">
          <div class="panel-heading">
            <h2>Conversations</h2>
            <span class="pill">${conversations.length}</span>
          </div>
          <div class="conversation-list">
            ${
              conversations.length
                ? conversations
                    .map((conversation) => {
                      const { job: conversationJob } = getConversationParticipants(conversation);
                      const selected = conversation.id === activeConversation?.id;
                      const unreadCount = conversation.unreadCount || 0;
                      const otherName = conversationPartnerName(conversation, session.role);
                      const avatarSource =
                        session.role === "client"
                          ? getWorker(conversation.workerId) || { name: otherName, photo: "" }
                          : getClient(conversation.clientId) || { name: otherName, photo: "" };
                      return `
                        <button class="conversation-item ${selected ? "is-selected" : ""} ${unreadCount ? "is-unread" : ""}" type="button" data-action="open-conversation" data-conversation-id="${escapeHtml(conversation.id)}">
                          ${renderAvatar(avatarSource)}
                          <div>
                            <strong>${escapeHtml(otherName)}</strong>
                            <span>${escapeHtml(conversationJob?.title || "Accepted job")}</span>
                            <small>${escapeHtml(conversationPreview(conversation, session.role, session.id))}</small>
                          </div>
                          ${unreadCount ? `<span class="pill tiny">${unreadCount}</span>` : ""}
                        </button>
                      `;
                    })
                    .join("")
                : renderEmpty("No accepted job chats yet. Once a client accepts a student, the conversation appears here.")
            }
          </div>
        </aside>

        <section class="messages-thread panel ${activeConversation ? "" : "messages-thread--empty"}">
          ${
            activeConversation
              ? `
                <div class="panel-heading">
                  <div class="conversation-head">
                    ${renderAvatar(partner || { name: previewName, photo: "" })}
                    <div>
                      <h2>${escapeHtml(previewName)}</h2>
                      <span>${escapeHtml(job?.title || "Accepted job")} · ${escapeHtml(job?.category || "")}</span>
                    </div>
                  </div>
                  <div class="booking-controls"><span class="pill">${escapeHtml(job?.status || "Open")}</span>${cancelLink(job)}</div>
                </div>
                <div class="message-stream" aria-live="polite">
                  ${
                    activeMessages.length
                      ? activeMessages
                          .map((message) => {
                            const sentByMe = message.senderId === session.id;
                            return `
                              <article class="message-bubble ${String(message.id).startsWith('cancel_')?'booking-notice':''} ${sentByMe ? "sent" : "received"}">
                                <p>${escapeHtml(ptCleanChat(message.content))}</p>
                                <small>${escapeHtml(dateTimeLabel(message.createdAt))}</small>
                              </article>
                            `;
                          })
                          .join("")
                      : `
                        <div class="empty-state empty-state--message">
                          Start the conversation with a short hello.
                        </div>
                      `
                  }
                </div>
                <form class="message-composer" data-conversation-id="${escapeHtml(activeConversation.id)}" id="messageForm">
                  <label>
                    <span>Message</span>
                    <textarea name="message" rows="3" aria-describedby="languageHint" placeholder="Write a message">${escapeHtml(messageDrafts[activeConversation.id] || "")}</textarea>
                  </label>
                  <div role="status" id="languageHint" hidden></div>
                  ${messageSendError ? `<div class="form-error">${escapeHtml(messageSendError)}</div>` : ""}
                  <div class="message-composer__actions">
                    <span class="muted">Keep it respectful. Swearing is filtered. Shift + Enter adds a line.</span>
                    <button class="primary" type="submit" ${messageSendBusy ? "disabled" : ""}>${messageSendBusy ? "Sending..." : "Send"}</button>
                  </div>
                </form>
              `
              : `
                <div class="empty-state empty-state--message">
                  Select an accepted job to open the private conversation.
                </div>
              `
          }
        </section>
      </div>
    </section>
  `;
}

function getFilteredFeedJobs(workerId) {
  const normalizedSearch = helperSearch.trim().toLowerCase();
  return state.jobs
    .filter((job) => job.status === "Open")
    .filter((job) => helperFilter === "All" || (helperFilter==="__other__"?!categories.includes(job.category):job.category===helperFilter))
    .filter((job) => {
      if (!normalizedSearch) return true;
      const client = getClient(job.clientId);
      return [job.title, job.category, job.location, client.name]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderWorkerJobCard(job, worker) {
  const client = getClient(job.clientId);
  const application = job.applications.find((item) => item.workerId === worker.id);
  const isSuggested = worker.services.some(s=>s.toLowerCase()===job.category.toLowerCase()) && worker.location === job.location;
  const hasConflict = !application && sameDayConflict(worker.id, job);

  return `
    <article class="job-card feed-card">
      <div class="job-topline">
        <div>
          <div class="pt-category">${ptIcon(categories.includes(job.category)?categories.indexOf(job.category):7)}</div><h3>${escapeHtml(job.title)}</h3>
          <div class="chip-row">
            <span class="chip blue">${escapeHtml(job.category)}</span>
            <span class="chip">${formatDate(job.date)}</span>
            <span class="chip">${escapeHtml(job.location)}</span>
            <span class="chip">${escapeHtml(job.payType)}</span>
            ${job.negotiable ? `<span class="chip negotiable">Negotiable</span>` : ""}
          </div>
        </div>
        <strong class="pay">${escapeHtml(paymentLabel(job))}</strong>
      </div>
      <p class="muted">Posted by ${escapeHtml(client.name)}. ${job.applications.length} applicant${job.applications.length === 1 ? "" : "s"}.</p>
      ${isSuggested ? `<span class="match-badge">Strong match</span>` : ""}
      ${hasConflict ? `<p class="conflict-note">Same-day conflict with another application.</p>` : ""}
      <div class="card-actions">
        ${
          application
            ? `<button class="secondary full" disabled>${escapeHtml(application.status)}</button>`
            : hasConflict
              ? `<button class="secondary full" disabled>Date conflict</button>`
              : `<button class="primary full" data-action="apply-job" data-job-id="${job.id}">Apply</button>`
        }
      </div>
    </article>
  `;
}

function renderSafetyMonitor() {
  return "";
}

function renderEmpty(message) {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function bindCommonEvents() {
  document.querySelectorAll("[data-action='toggle-logo-menu']").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      logoMenuOpen = !logoMenuOpen;
      clientNotificationsOpen = false;
      workerNotificationsOpen = false;
      render();
    });
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.view;
      const meta = {};
      if (button.dataset.role) meta.role = button.dataset.role;
      if (button.dataset.stage) meta.stage = button.dataset.stage;
      if (button.dataset.mode) meta.mode = button.dataset.mode;
      if (!meta.stage && String(next || "").startsWith("onboard-")) meta.stage = "register";
      navigate(next, meta);
    });
  });

  document.querySelectorAll("[data-action='open-profile']").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      profileModalWorkerId = button.dataset.workerId;
      render();
    });
  });

  document.querySelectorAll("[data-action='open-conversation']").forEach((button) => {
    button.addEventListener("click", () => {
      const conversationId = button.dataset.conversationId || "";
      const jobId = button.dataset.jobId || "";
      const session = readSession();
      if (!session) return;
      const conversation = conversationId ? getConversationById(conversationId) : jobId ? openConversationForJob(jobId) : null;
      if (!conversation) return;
      const nextConversationId = conversation.id;
      const returnTo = routeMeta.returnTo || pathForView(view, routeMeta);
      routeMeta = { conversationId: nextConversationId, returnTo };
      navigate("messages", { conversationId: nextConversationId, returnTo });
      if (markConversationRead(nextConversationId)) {
        render();
      }
      if (session.role === "client") writeNotificationSeenAt("client", session.id);
      if (session.role === "worker") writeNotificationSeenAt("worker", session.id);
    });
  });

  document.querySelectorAll("[data-action='open-notifications']").forEach((button) => {
    button.addEventListener("click", () => {
      const session = readSession();
      if (!session) return;
      const returnTo = pathForView(view, routeMeta);
      routeMeta = { returnTo };
      navigate("notifications", { returnTo });
    });
  });

  document.querySelectorAll("[data-action='open-messages']").forEach((button) => {
    button.addEventListener("click", () => {
      const session = readSession();
      if (!session) return;
      const returnTo = pathForView(view, routeMeta);
      routeMeta = { returnTo };
      navigate("messages", { returnTo });
    });
  });

  document.querySelectorAll("[data-action='open-request']").forEach((button) => {
    button.addEventListener("click", () => {
      const session = readSession();
      if (!session) return;
      if (session.role === "client") navigate("client-dashboard");
      if (session.role === "worker") navigate("worker-dashboard");
    });
  });

  document.querySelectorAll("[data-action='close-profile']").forEach((element) => {
    element.addEventListener("click", (event) => {
      if (event.target !== element && !element.classList.contains("modal-close")) return;
      profileModalWorkerId = "";
      render();
    });
  });

  document.querySelectorAll("[data-action='logout']").forEach((button) => {
    button.addEventListener("click", () => {
      clearSession();
      helperNotice = "";
      routeMeta = { role: "client" };
      navigate("login", { role: "client" });
    });
  });

  document.querySelectorAll("[data-action='back-from-profile-edit']").forEach((button) => {
    button.addEventListener("click", () => {
      const session = readSession();
      if (session?.role === "worker") {
        navigate("worker-dashboard");
        return;
      }
      if (session?.role === "client") {
        navigate("client-dashboard");
        return;
      }
      if (view === "onboard-worker") {
        routeMeta = { ...routeMeta, stage: "verify" };
        render();
        return;
      }
      routeMeta = { ...routeMeta, stage: "verify" };
      render();
    });
  });

  document.querySelectorAll("[data-action='go-back-from-messages']").forEach((button) => {
    button.addEventListener("click", () => {
      if (routeMeta.returnTo) {
        window.history.back();
        return;
      }
      const session = readSession();
      navigate(session?.role === "worker" ? "worker-dashboard" : "client-dashboard");
    });
  });

  document.querySelectorAll("[data-action='go-back-from-notifications']").forEach((button) => {
    button.addEventListener("click", () => {
      const returnTo = button.dataset.returnTo || routeMeta.returnTo || "";
      if (window.history.length > 1) {
        window.history.back();
        return;
      }
      const session = readSession();
      navigate(returnTo || (session?.role === "worker" ? "worker-dashboard" : "client-dashboard"));
    });
  });
}

function bindViewEvents() {
  if (view === "login") bindLogin();
  if (view === "forgot-password") bindForgotPassword();
  if (view === "onboard-client") bindClientOnboarding();
  if (view === "onboard-worker") bindWorkerOnboarding();
  if (view === "client-dashboard") bindClientDashboard();
  if (view === "worker-dashboard") bindWorkerDashboard();
  if (view === "notifications") bindNotificationsView();
  if (view === "messages") bindMessagesView();
  if (view === "review") bindReviewPage();
}

function bindReviewPage() {
  const form = document.querySelector("#feedbackForm");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const message = String(formData.get("message") || "").trim();
    const senderName = String(formData.get("senderName") || "").trim();
    const senderEmail = normalizeEmail(formData.get("senderEmail"));
    if (message.length < 5) {
      showFormError(form, "Please write a little more feedback before sending.");
      return;
    }
    const submitButton = form.querySelector("button[type='submit']");
    if (submitButton) submitButton.disabled = true;
    try {
      await sendWebsiteFeedback({ message, senderName, senderEmail });
      routeMeta = { feedbackSent: true };
      navigate("review", { feedbackSent: true });
    } catch (error) {
      if (submitButton) submitButton.disabled = false;
      showFormError(form, error.message || "We could not send your feedback right now.");
    }
  });
}

function bindNotificationsView() {
  const session = readSession();
  if (!session) return;
  writeNotificationSeenAt(session.role, session.id);
}

function bindLogin() {
  document.querySelector("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const user = findUserByEmail(email);
    if (!user) {
      showFormError(event.currentTarget, "We could not find that email.");
      return;
    }
    if (accountNeedsVerification(user)) {
      showFormError(event.currentTarget, "Please verify your email before signing in.");
      return;
    }

    const salt = user.passwordSalt || "";
    if (hashPassword(password, salt) !== user.passwordHash) {
      showFormError(event.currentTarget, "That password does not match this account.");
      return;
    }

    const role = accountRoleForUser(user);
    writeSession({ role, id: user.id });
    if (role === "client") {
      state.selectedClientId = user.id;
      state.selectedWorkerId = "";
    }
    if (role === "worker") {
      state.selectedWorkerId = user.id;
      state.selectedClientId = "";
    }
    if (requiresOnboarding(user)) {
      navigate(role === "worker" ? "onboard-worker" : "onboard-client", { stage: "details" });
      return;
    }
    navigate(role === "worker" ? "worker-dashboard" : "client-dashboard");
  });
}

function bindForgotPassword() {
  const form = document.querySelector("#forgotPasswordForm");
  if (!form) return;
  let resetTarget = null;

  document.querySelector("[data-action='send-reset-code']").addEventListener("click", async () => {
    const email = normalizeEmail(new FormData(form).get("email"));
    if (!email) {
      showFormError(form, "Please add your email first.");
      return;
    }

    const user =
      Object.values(state.clients).find((item) => item.email.toLowerCase() === email.toLowerCase()) ||
      Object.values(state.workers).find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      showFormError(form, "We could not find that email.");
      return;
    }

    resetTarget = user;
    user.passwordResetCode = generateVerificationCode();
    user.passwordResetSentAt = new Date().toISOString();
    await saveState();
    try {
      await sendPasswordResetEmail({ to: email, code: user.passwordResetCode, role: accountRoleForUser(user) });
    } catch (error) {
      user.passwordResetCode = "";
      user.passwordResetSentAt = "";
      await saveState();
      showFormError(form, error.message || "We could not send the reset email.");
      return;
    }
    routeMeta = { ...routeMeta, email, resetNotice: "Reset code sent. Check your email and use the code on this page." };
    render();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const resetCode = String(formData.get("resetCode") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");
    const user =
      resetTarget ||
      Object.values(state.clients).find((item) => item.email.toLowerCase() === email.toLowerCase()) ||
      Object.values(state.workers).find((item) => item.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      showFormError(form, "We could not find that email.");
      return;
    }
    if (!user.passwordResetCode) {
      showFormError(form, "Send the reset code first.");
      return;
    }
    if (isEmailVerificationExpired(user.passwordResetSentAt)) {
      showFormError(form, "That reset code has expired. Please send a new one.");
      return;
    }
    if (resetCode !== user.passwordResetCode) {
      showFormError(form, "That reset code does not match.");
      return;
    }
    if (password.length < 8) {
      showFormError(form, "Please make your password at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      showFormError(form, "Your password entries do not match.");
      return;
    }

    Object.assign(user, passwordRecord(password));
    user.passwordResetCode = "";
    user.passwordResetSentAt = "";
    saveState();
    routeMeta = { loginNotice: "Password updated. Please sign in with your new password." };
    navigate("login", { loginNotice: "Password updated. Please sign in with your new password." });
  });
}

function bindClientOnboarding() {
  const form = document.querySelector("#clientOnboardingForm");
  if (!form) return;
  const stage = routeMeta.stage || (form.dataset.form === "client-register" ? "register" : form.dataset.form === "client-details" ? "details" : "verify");
  const client = getClient(routeMeta.userId) || getClient() || findUserByEmail(routeMeta.email || "");
  if (stage === "details") attachPostalLocalityLookup(form);

  const setEmailFromForm = (formData) => {
    const nextEmail = normalizeEmail(formData.get("email"));
    if (nextEmail && client.email !== nextEmail) {
      client.emailVerificationCode = "";
      client.emailVerificationSentAt = "";
      client.emailVerifiedAt = "";
    }
    if (nextEmail) client.email = nextEmail;
    return client;
  };

  if (stage === "register") {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const email = normalizeEmail(formData.get("email"));
      const password = String(formData.get("password") || "");
      if (!email) {
        showFormError(form, "Please add the email first.");
        return;
      }
      if (password.length < 8) {
        showFormError(form, "Please make your password at least 8 characters long.");
        return;
      }
      const existing = findUserByEmail(email);
      if (existing && accountRoleForUser(existing) !== "client") {
        showFormError(form, "That email is already used for a different account.");
        return;
      }
      if (existing && existing.emailVerifiedAt) {
        showFormError(form, "That email already has a verified account. Please sign in.");
        return;
      }
      const draft = existing || createSignupRecord("client", email, password);
      state.selectedClientId = draft.id;
      state.selectedWorkerId = "";
      draft.email = email;
      Object.assign(draft, passwordRecord(password));
      draft.emailVerificationCode = generateVerificationCode();
      draft.emailVerificationSentAt = new Date().toISOString();
      draft.emailVerifiedAt = "";
      saveState();
      try {
        await sendVerificationEmail({ to: email, code: draft.emailVerificationCode, role: "client" });
      } catch (error) {
        showFormError(form, error.message || "We could not send the verification email.");
        return;
      }
      navigate("onboard-client", { stage: "verify", email, userId: draft.id });
    });
    return;
  }

  if (stage === "verify") {
    const sendCodeButton = document.querySelector("[data-action='send-client-email-code']");
    if (sendCodeButton) {
      sendCodeButton.addEventListener("click", async () => {
        const draft = setEmailFromForm(new FormData(form));
        if (!draft.email) {
          showFormError(form, "Please add the email first.");
          return;
        }
        draft.emailVerificationCode = generateVerificationCode();
        draft.emailVerificationSentAt = new Date().toISOString();
        draft.emailVerifiedAt = "";
        saveState();
        try {
          await sendVerificationEmail({ to: draft.email, code: draft.emailVerificationCode, role: "client" });
        } catch (error) {
          showFormError(form, error.message || "We could not send the verification email.");
          return;
        }
        render();
      });
    }

    const verifyCodeButton = document.querySelector("[data-action='verify-client-email-code']");
    if (verifyCodeButton) {
      verifyCodeButton.addEventListener("click", () => {
        const formData = new FormData(form);
        const draft = setEmailFromForm(formData);
        const code = String(formData.get("emailVerificationCode") || "").trim();
        if (!draft.emailVerificationCode) {
          showFormError(form, "Send the email code first.");
          return;
        }
        if (isEmailVerificationExpired(draft.emailVerificationSentAt)) {
          showFormError(form, "That verification code has expired. Please send a new one.");
          return;
        }
        if (code !== draft.emailVerificationCode) {
          showFormError(form, "That email code does not match.");
          return;
        }
        draft.emailVerifiedAt = new Date().toISOString();
        draft.emailVerificationCode = "";
        saveState();
        writeSession({ role: "client", id: draft.id });
        state.selectedClientId = draft.id;
        state.selectedWorkerId = "";
        navigate("onboard-client", { stage: "details", email: draft.email, userId: draft.id });
      });
    }
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const services = ptCustomList(formData);
    if (!services.length) {
      showFormError(form, "Please choose at least one service.");
      return;
    }
    const languagesSelected = formData.getAll("languages");
    if (!languagesSelected.length) {
      showFormError(form, "Please choose at least one language.");
      return;
    }
    const draft = setEmailFromForm(formData);
    const postalCode = sanitizeOnboardingText(formData.get("postalCode"));
    const country = sanitizeOnboardingText(formData.get("country")) || "Switzerland";
    let locality = sanitizeOnboardingText(formData.get("locality"));
    if (!locality && postalCode) {
      locality = await lookupLocalityFromPostalCode(postalCode, country);
    }
    if (!locality) {
      showFormError(form, "Please enter a valid postal code so we can detect your locality.");
      return;
    }
    const preferredName = sanitizeOnboardingText(formData.get("name"));
    const surname = sanitizeOnboardingText(formData.get("surname"));
    if (!isValidPersonName(preferredName) || !isValidPersonName(surname)) {
      showFormError(form, "Please enter a valid name. Names can only contain letters, spaces, and hyphens (-).");
      return;
    }
    draft.name = `${preferredName} ${surname}`.trim();
    draft.phone = sanitizeOnboardingText(formData.get("phone"));
    draft.country = country;
    draft.location = locality;
    draft.preferredCurrency = String(formData.get("preferredCurrency") || "CHF");
    draft.languages = normalizeLanguages(formData.getAll("languages"));
    draft.language = languageDisplay(draft.languages);
    draft.typicalServices = services;
    setOnboardingComplete(draft, {
      preferredName,
      surname,
      country,
      postalCode,
      locality,
      about: sanitizeOnboardingText(formData.get("about")),
      languages: draft.languages,
      interests: draft.typicalServices,
      preferredCurrency: draft.preferredCurrency
    });
    saveState();
    const session = readSession();
    if (session?.role === "client" && session.id === draft.id) {
      navigate("client-dashboard");
    } else if (routeMeta.mode === "edit") {
      navigate("client-dashboard");
    } else {
      writeSession({ role: "client", id: draft.id });
      navigate("client-dashboard");
    }
  });
}

function bindWorkerOnboarding() {
  const form = document.querySelector("#workerOnboardingForm");
  if (!form) return;
  const stage = routeMeta.stage || (form.dataset.form === "worker-register" ? "register" : form.dataset.form === "worker-details" ? "details" : "verify");
  const photoInput = document.querySelector("#photoInput");
  const preview = document.querySelector(".photo-uploader img");
  const worker = getWorker(routeMeta.userId) || getWorker() || findUserByEmail(routeMeta.email || "");
  if (stage === "details") attachPostalLocalityLookup(form);
  const syncDraftWorker = (formData) => {
    const nextEmail = normalizeEmail(formData.get("email"));
    if (nextEmail && worker.email !== nextEmail) {
      worker.emailVerificationCode = "";
      worker.emailVerificationSentAt = "";
      worker.emailVerifiedAt = "";
    }
    if (nextEmail) worker.email = nextEmail;
    return worker;
  };

  if (stage === "register") {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const email = normalizeEmail(formData.get("email"));
      const password = String(formData.get("password") || "");
      if (!email) {
        showFormError(form, "Please add the student email first.");
        return;
      }
      if (password.length < 8) {
        showFormError(form, "Please make your password at least 8 characters long.");
        return;
      }
      const existing = findUserByEmail(email);
      if (existing && accountRoleForUser(existing) !== "worker") {
        showFormError(form, "That email is already used for a different account.");
        return;
      }
      if (existing && existing.emailVerifiedAt) {
        showFormError(form, "That email already has a verified account. Please sign in.");
        return;
      }
      const draft = existing || createSignupRecord("worker", email, password);
      state.selectedWorkerId = draft.id;
      state.selectedClientId = "";
      draft.email = email;
      Object.assign(draft, passwordRecord(password));
      draft.emailVerificationCode = generateVerificationCode();
      draft.emailVerificationSentAt = new Date().toISOString();
      draft.emailVerifiedAt = "";
      saveState();
      try {
        await sendVerificationEmail({ to: email, code: draft.emailVerificationCode, role: "worker" });
      } catch (error) {
        showFormError(form, error.message || "We could not send the verification email.");
        return;
      }
      navigate("onboard-worker", { stage: "verify", email, userId: draft.id });
    });
    return;
  }

  if (stage === "verify") {
    const sendWorkerEmailButton = document.querySelector("[data-action='send-worker-email-code']");
    if (sendWorkerEmailButton) {
      sendWorkerEmailButton.addEventListener("click", async () => {
        const draft = syncDraftWorker(new FormData(form));
        if (!draft.email) {
          showFormError(form, "Please add the student email first.");
          return;
        }
        draft.emailVerificationCode = generateVerificationCode();
        draft.emailVerificationSentAt = new Date().toISOString();
        draft.emailVerifiedAt = "";
        saveState();
        try {
          await sendVerificationEmail({ to: draft.email, code: draft.emailVerificationCode, role: "worker" });
        } catch (error) {
          showFormError(form, error.message || "We could not send the verification email.");
          return;
        }
        render();
      });
    }

    const verifyWorkerEmailButton = document.querySelector("[data-action='verify-worker-email-code']");
    if (verifyWorkerEmailButton) {
      verifyWorkerEmailButton.addEventListener("click", () => {
        const formData = new FormData(form);
        const draft = syncDraftWorker(formData);
        const code = String(formData.get("emailVerificationCode") || "").trim();
        if (!draft.emailVerificationCode) {
          showFormError(form, "Send the student email code first.");
          return;
        }
        if (isEmailVerificationExpired(draft.emailVerificationSentAt)) {
          showFormError(form, "That verification code has expired. Please send a new one.");
          return;
        }
        if (code !== draft.emailVerificationCode) {
          showFormError(form, "That student email code does not match.");
          return;
        }
        draft.emailVerifiedAt = new Date().toISOString();
        draft.emailVerificationCode = "";
        saveState();
        writeSession({ role: "worker", id: draft.id });
        state.selectedWorkerId = draft.id;
        state.selectedClientId = "";
        navigate("onboard-worker", { stage: "details", email: draft.email, userId: draft.id });
      });
    }
    return;
  }

  if (photoInput && preview) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        preview.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const languagesSelected = formData.getAll("languages");
    if (!languagesSelected.length) {
      showFormError(form, "Please choose at least one language.");
      return;
    }
    const selectedServices = ptCustomList(formData);
    if(!selectedServices.length){showFormError(form,"Choose a service or enter a skill under Other.");return}
    const draft = syncDraftWorker(formData);
    const age=Number(formData.get("age"));
    if(!WORKER_AGES.includes(age)){showFormError(form,"Select your age, from 13 to 18.");return}
    const postalCode = sanitizeOnboardingText(formData.get("postalCode"));
    const country = sanitizeOnboardingText(formData.get("country")) || "Switzerland";
    let locality = sanitizeOnboardingText(formData.get("locality"));
    if (!locality && postalCode) {
      locality = await lookupLocalityFromPostalCode(postalCode, country);
    }
    if (!locality) {
      showFormError(form, "Please enter a valid postal code so we can detect your locality.");
      return;
    }
    if (!draft.emailVerifiedAt) {
      showFormError(form, "Please finish email verification before saving the account.");
      return;
    }
    if (!draft.services.length && !selectedServices.length) {
      showFormError(form, "Please choose at least one service or write one in More.");
      return;
    }

    const file = photoInput?.files?.[0];
    const commitWorker = (photo) => {
      draft.name = sanitizeOnboardingText(formData.get("name"));
      draft.phone = sanitizeOnboardingText(formData.get("phone"));
      draft.age = age;
      draft.country = country;
      draft.location = locality;
      draft.school = sanitizeOnboardingText(formData.get("school"));
      draft.language = languageDisplay(normalizeLanguages(formData.getAll("languages")));
      draft.languages = normalizeLanguages(formData.getAll("languages"));
      draft.bio = sanitizeOnboardingText(formData.get("bio"));
      draft.services = selectedServices;
      draft.certifications = formData
        .get("certifications")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (photo) draft.photo = photo;
      setOnboardingComplete(draft, {
        preferredName: draft.name,
        age, ageRange:undefined,
        country,
        postalCode,
        locality,
        languages: draft.languages,
        interests: draft.services,
        about: draft.bio
      });
      saveState();
      const session = readSession();
      if (session?.role !== "worker" || session.id !== draft.id) {
        writeSession({ role: "worker", id: draft.id });
      }
      navigate("worker-dashboard");
    };

    if (!file) {
      commitWorker();
      return;
    }

    const reader = new FileReader();
    reader.onload = () => commitWorker(reader.result);
    reader.readAsDataURL(file);
  });
}

function showFormError(form, message) {
  if(/(service|skill|other)/i.test(message)){const d=form.querySelector(".more-service-card")?.closest("details");if(d)d.open=true}
  const existing = form.querySelector(".form-error");
  if (existing) existing.remove();
  form.querySelectorAll(".field-error").forEach((field) => {
    field.classList.remove("field-error");
    field.removeAttribute("aria-invalid");
  });
  form.insertAdjacentHTML("afterbegin", `<div class="form-error">${escapeHtml(message)}</div>`);
  const normalized = String(message || "").toLowerCase();
  if (normalized.includes("password")) {
    const passwordFields = Array.from(form.querySelectorAll('input[name="password"], input[name="confirmPassword"]'));
    passwordFields.forEach((field) => {
      field.classList.add("field-error");
      field.setAttribute("aria-invalid", "true");
    });
    const focusTarget =
      normalized.includes("do not match")
        ? form.querySelector('input[name="confirmPassword"]') || form.querySelector('input[name="password"]')
        : form.querySelector('input[name="password"]');
    focusTarget?.focus();
    return;
  }
  if(form.querySelector('.profile-group')){const err=form.querySelector('.form-error');err.tabIndex=-1;err.focus();return}
  const focusTarget = form.querySelector('input[name="email"], input[name="name"], input[name="surname"]') || form.querySelector("input, textarea, select");
  focusTarget?.focus();
}

function bindClientDashboard() {
  document.getElementById("refresh-requests").onclick=()=>refreshRequests(true);
  document.querySelector("#postJobForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const client = getClient();
    const payType = formData.get("payType");
    let category=formData.get('category');
    if(category==='__other__'){
      const typed=String(formData.get('otherJob')||'').trim().replace(/\s+/g,' ');
      if(!typed||['__other__','other','all'].includes(typed.toLowerCase())){
        const field=event.currentTarget.elements.otherJob;
        field.setCustomValidity('Enter a specific job type, such as bike repairs.');field.reportValidity();return;
      }
      category=categories.find(c=>c.toLowerCase()===typed.toLowerCase())||typed;
    }
    const newJob = {
      id: `j${Date.now()}`,
      clientId: client.id,
      title: formData.get("title").trim(),
      category,
      date: formData.get("date"),
      pay: Number(formData.get("pay")),
      payType,
      currency: formData.get("currency"),
      estimatedHours: payType === "Hourly" ? Number(formData.get("estimatedHours") || 1) : 1,
      negotiable: formData.get("negotiable") === "on",
      location: client.location,
      status: "Open",
      createdAt: new Date().toISOString(),
      applications: []
    };
    const form=event.currentTarget;
    const submit=form.querySelector('[type=submit]');
    submit.disabled=true;
    try{await commitDecision(()=>state.jobs.unshift(newJob))}
    catch{
      submit.disabled=false;
      showFormError(form,"Job not confirmed. Refresh requests and retry before sharing it.");
      return;
    }
    render();
  });

  document.querySelectorAll("[data-action='accept-application']").forEach((button) => {
    button.addEventListener("click", async () => {
      const job = state.jobs.find((item) => item.id === button.dataset.jobId);
      const worker = getWorker(button.dataset.workerId);
      const session = readSession();
      if(!job||job.status!=="Open"||job.clientId!==session?.id||!job.applications.some(a=>a.workerId===worker.id&&a.status==="Applied")||bookingBusy)return;
      let conversation;
      try{
        conversation=await commitDecision(()=>{
      job.status = "In Progress";
      job.acceptedWorkerId = worker.id;
      const conversation = ensureConversationForJob(job);
      job.applications = job.applications.map((application) => ({
        ...application,
        status: application.workerId === worker.id ? "Accepted" : application.status==="Denied"?"Denied":"Not selected",
        acceptedAt: application.workerId === worker.id ? new Date().toISOString() : application.acceptedAt
      }));
      return conversation;
        });
      }catch{
        button.textContent="Refresh requests and retry";
        await refreshRequests(true);
        return;
      }
      if (session && session.role === "client" && conversation) {
        navigate("messages", { conversationId: conversation.id, returnTo: "/client" });
        return;
      }
      render();
    });
  });

  document.querySelectorAll("[data-action='complete-job']").forEach((button) => {
    button.addEventListener("click", () => {
      const job = state.jobs.find((item) => item.id === button.dataset.jobId);
      const worker = getWorker(job.acceptedWorkerId);
      if(bookingBusy||job.status!=="In Progress"||job.clientId!==readSession()?.id)return;
      job.status = "Completed";
      job.completedAt = new Date().toISOString();
      saveState();
      render();
    });
  });

  document.querySelectorAll("[data-action='rate-worker']").forEach((button) => {
    button.addEventListener("click", () => {
      const job = state.jobs.find((item) => item.id === button.dataset.jobId);
      const worker = getWorker(button.dataset.workerId);
      const ratingPanel = button.closest(".rating-panel");
      const commentField = ratingPanel?.querySelector("textarea[name='ratingComment']");
      worker.ratings = worker.ratings || [];
      const alreadyRated = worker.ratings.some((rating) => rating.jobId === job.id && rating.clientId === job.clientId);
      if (alreadyRated) return;
      worker.ratings.push({
        jobId: job.id,
        clientId: job.clientId,
        stars: Number(button.dataset.stars),
        comment: commentField ? commentField.value.trim() : "",
        createdAt: new Date().toISOString()
      });
      job.ratingSubmitted = true;
      saveState();
      render();
    });
  });

}

function bindWorkerDashboard() {
  const searchInput = document.querySelector("#jobSearch");
  const filterInput = document.querySelector("#jobFilter");

  searchInput.addEventListener("input", (event) => {
    helperSearch = event.target.value;
    render();
    const nextSearch = document.querySelector("#jobSearch");
    if (nextSearch) {
      nextSearch.focus();
      nextSearch.setSelectionRange(helperSearch.length, helperSearch.length);
    }
  });

  filterInput.addEventListener("change", (event) => {
    helperFilter = event.target.value;
    render();
  });

  document.querySelectorAll("[data-action='apply-job']").forEach((button) => {
    button.addEventListener("click", async () => {
      const job = state.jobs.find((item) => item.id === button.dataset.jobId);
      const worker = getWorker();
      const alreadyApplied = job.applications.some((application) => application.workerId === worker.id);
      if (alreadyApplied) return;
      if (sameDayConflict(worker.id, job)) {
        helperNotice = "You already have an application or accepted job on that date.";
        render();
        return;
      }

      button.disabled=true;
      button.textContent="Sending…";
      try{await submitApplication(job,worker)}
      catch{helperNotice="Application not confirmed. Check your connection and try again."}
      if(view==="worker-dashboard"&&readSession()?.id===worker.id){
        render();
        document.querySelector(".notice-banner")?.scrollIntoView({block:"nearest"});
      }
    });
  });
}

function bindMessagesView() {
  const session = readSession();
  if (!session) return;

  const form = document.querySelector("#messageForm");
  const conversationId = form?.dataset.conversationId || routeMeta.conversationId || "";
  if (conversationId && markConversationRead(conversationId)) {
    render();
    return;
  }
  if (!form) return;

  const textarea = form.querySelector("textarea[name='message']");
  if (!textarea) return;
  const checkChat=()=>{
    const blocked=ptSwear(textarea.value);
    const hint=form.querySelector('#languageHint');
    hint.hidden=!blocked;
    hint.textContent=blocked?'Please rephrase your message without swearing. Your draft is still here.':'';
    textarea.setAttribute('aria-invalid',String(blocked));
    form.querySelector('button[type="submit"]').disabled=blocked||messageSendBusy;
    return !blocked;
  };
  checkChat();
  textarea.addEventListener("input", () => {
    checkChat();
    messageDrafts[conversationId] = textarea.value;
  });

  textarea.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (messageSendBusy || !checkChat()) return;
    const content = textarea.value.trim();
    if (!content) {
      messageSendError = "Write a message first.";
      render();
      return;
    }

    const conversation = getConversationById(conversationId);
    if (!conversation) {
      messageSendError = "That conversation is not available.";
      render();
      return;
    }

    const allowed =
      (session.role === "client" && conversation.clientId === session.id) ||
      (session.role === "worker" && conversation.workerId === session.id);
    if (!allowed) {
      messageSendError = "You can only message in your own accepted job threads.";
      render();
      return;
    }

    messageSendBusy = true;
    messageSendError = "";
    render();

    const now = new Date().toISOString();
    state.messages.push({
      id: `msg_${Date.now()}_${hashString(content).slice(0, 8)}`,
      conversationId,
      senderId: session.id,
      senderRole: session.role,
      content,
      createdAt: now
    });
    conversation.updatedAt = now;
    if (session.role === "client") conversation.clientLastReadAt = now;
    if (session.role === "worker") conversation.workerLastReadAt = now;
    messageDrafts[conversationId] = "";

    try {
      await saveState();
      messageSendBusy = false;
      render();
    } catch {
      messageSendBusy = false;
      messageSendError = "We could not send that message right now.";
      render();
    }
  });
}

async function bootstrap() {
  state = (await loadState()) || createDefaultState();
  applyRouteFromLocation(true);
  const session = readSession();
  const publicViews = new Set(["landing", "login", "create-account", "forgot-password", "onboard-client", "onboard-worker", "messages"]);
  if (view === "messages" && !session) {
    // keep the deep-link page visible without exposing chat data
  } else if (session) {
    const role = session.role || "client";
    const target = session.id;
    if (role === "client" && state.clients[target]) {
      state.selectedClientId = target;
      if (view === "landing" || view === "login" || view === "create-account" || view === "settings") {
        view = "client-dashboard";
      }
    } else if (role === "worker" && state.workers[target]) {
      state.selectedWorkerId = target;
      if (view === "landing" || view === "login" || view === "create-account" || view === "settings") {
        view = "worker-dashboard";
      }
    } else {
      clearSession();
      if (view !== "messages") view = "login";
    }
  } else if (view === "review") {
    routeMeta = { loginNotice: "Please sign in to leave a review." };
    view = "login";
  } else if (!publicViews.has(view)) {
    view = "landing";
  }

  window.addEventListener("popstate", () => {
    applyRouteFromLocation(false);
    render();
  });

  render();
}

bootstrap();
function enhanceSignupFields() {
  const signupForms = document.querySelectorAll('[data-form="client-details"], [data-form="worker-details"]');
  signupForms.forEach((form) => {
    if (form.dataset.signupEnhanced === "true") return;
    form.dataset.signupEnhanced = "true";

    const nameField = form.querySelector('input[name="name"]');
    const nameValue = String(nameField?.value || "").trim();
    const isEditing = routeMeta?.mode === "edit";
    if (nameField && !isEditing) {
      if (!nameValue || nameValue === "First Last") {
        nameField.value = "";
      }
      nameField.placeholder = "First Last";
      nameField.autocomplete = "name";
    }

    const passwordFields = form.querySelectorAll('input[type="password"]');
    passwordFields.forEach((field) => {
      if (field.parentElement?.classList.contains("password-field")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "password-field";
      field.parentNode.insertBefore(wrapper, field);
      wrapper.appendChild(field);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "password-toggle";
      button.setAttribute("aria-label", "Show password");
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = `${icon("eye")}`;
      wrapper.appendChild(button);
    });
  });
}

function bindSignupEnhancements() {
  enhanceSignupFields();

  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (!form.matches('[data-form="client-details"], [data-form="worker-details"]')) return;
      const nameField = form.querySelector('input[name="name"]');
      const name = String(nameField?.value || "").trim();
      if (!nameField || !isValidPersonName(name)) {
        event.preventDefault();
        event.stopPropagation();
        if (nameField) {
          nameField.classList.add("field-error");
          nameField.setAttribute("aria-invalid", "true");
        }
        showFormError(form, "Please enter a valid name. Names can only contain letters, spaces, and hyphens (-).");
      }
    },
    true,
  );

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.name !== "name") return;
    if (target.closest('[data-form="client-details"], [data-form="worker-details"]')) {
      target.classList.remove("field-error");
      target.removeAttribute("aria-invalid");
    }
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-password-toggle]");
    if (!button) return;
    const fieldId = button.getAttribute("data-password-toggle");
    const input = fieldId ? document.getElementById(fieldId) : null;
    if (!(input instanceof HTMLInputElement)) return;
    const visible = input.type === "text";
    input.type = visible ? "password" : "text";
    button.setAttribute("aria-pressed", String(!visible));
    button.setAttribute("aria-label", visible ? "Show password" : "Hide password");
    button.innerHTML = visible ? `${icon("eye")}` : `${icon("eye-off")}`;
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindSignupEnhancements, { once: true });
} else {
  bindSignupEnhancements();
}
