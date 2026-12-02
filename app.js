const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
$("#year").textContent = new Date().getFullYear();

$("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("show"));
$$('#mainNav a').forEach(a => a.addEventListener("click", () => $("#mainNav").classList.remove("show")));

const stageFilter = $("#stageFilter");
stageFilter.addEventListener("change", () => {
  const value = stageFilter.value;
  let visible = 0;
  $$(".lesson-card").forEach(card => {
    const show = value === "الكل" || card.dataset.stage === value;
    card.hidden = !show;
    if (show) visible++;
  });
  $("#emptyLessons").hidden = visible !== 0;
});
$$("[data-stage-link]").forEach(link => link.addEventListener("click", () => {
  stageFilter.value = link.dataset.stageLink;
  stageFilter.dispatchEvent(new Event("change"));
}));

const modal = $("#modal"), modalContent = $("#modalContent");
function openModal(html) {
  modalContent.innerHTML = html;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
$$("[data-close]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

const lessonDetails = {
  "أساسيات الكلمات":"في هذا الدرس تتعلم مجموعة من الكلمات الإنجليزية الشائعة، ومعانيها، وطريقة استخدامها في جمل بسيطة. أضف فيديو الشرح والملف التدريبي الخاص بالمستر هنا.",
  "Present Simple":"تعرّف على استخدام المضارع البسيط مع العادات والحقائق، وتدرّب على تكوين الجملة المثبتة والمنفية والسؤال. أضف شرح المستر وأمثلة المنهج هنا.",
  "مهارة فهم المقروء":"تدرّب على قراءة النص بهدوء، وتحديد الفكرة الرئيسية، وفهم الكلمات من السياق، واختيار الإجابة المناسبة. أضف تدريبات المرحلة الثانوية هنا."
};
$$("[data-lesson]").forEach(btn => btn.addEventListener("click", () => {
  const name = btn.dataset.lesson;
  openModal(`<span class="eyebrow">LESSON DETAILS</span><h2>${name}</h2><p>${lessonDetails[name]}</p><p class="small-muted">المحتوى المعروض نموذج مبدئي، ويُستبدل بالمادة التعليمية المعتمدة من المستر.</p><button class="btn btn-primary" id="closeLesson">حسنًا</button>`);
  $("#closeLesson").addEventListener("click", closeModal);
}));

const questions = [
  {q:"Choose the correct answer: She ____ to school every day.",a:["go","goes","going"],correct:1},
  {q:"What is the opposite of “easy”?",a:["difficult","simple","quiet"],correct:0},
  {q:"Choose the correct article: I saw ____ elephant.",a:["a","an","the"],correct:1}
];
$("#startQuiz").addEventListener("click", () => {
  const markup = `<span class="eyebrow">QUICK QUIZ</span><h2>اختبار اللغة الإنجليزية</h2><p>اختار إجابة واحدة لكل سؤال، وبعدها اضغط على تصحيح الاختبار.</p>
  <form id="quizForm">${questions.map((q,i)=>`<div class="question"><strong>${i+1}. ${q.q}</strong>${q.a.map((a,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}"> ${a}</label>`).join("")}</div>`).join("")}<button class="btn btn-primary quiz-submit" type="submit">تصحيح الاختبار</button></form><div id="quizResult"></div>`;
  openModal(markup);
  $("#quizForm").addEventListener("submit", e => {
    e.preventDefault();
    let score=0;
    questions.forEach((q,i)=>{const selected=$(`input[name="q${i}"]:checked`,$("#quizForm"));if(selected && Number(selected.value)===q.correct)score++;});
    const percent=Math.round(score/questions.length*100);
    $("#quizResult").innerHTML=`<div class="result"><b>${score} / ${questions.length}</b><strong>${percent}% — ${score===3?"ممتاز!":score===2?"أداء جيد، كمل تدريب.":"بداية كويسة، راجع الدروس وحاول تاني."}</strong><p>ده اختبار تجريبي قصير وليس نتيجة دراسية رسمية.</p></div>`;
    localStorage.setItem("englishPlatformLastQuiz", JSON.stringify({score,total:questions.length,date:new Date().toISOString()}));
  });
});

// Welcome screen and account entry UI
const welcomeScreen = $("#welcomeScreen");
const welcomeAuth = $("#welcomeAuth");
const authForm = $("#welcomeAuthForm");
let authMode = "signup";
function showAuth(mode){
  authMode = mode;
  const signup = mode === "signup";
  $("#authTitle").textContent = signup ? "إنشاء حساب" : "تسجيل الدخول";
  $("#authSubmit").textContent = signup ? "إنشاء حساب" : "تسجيل الدخول";
  $("#authNameLabel").hidden = !signup;
  $("#authName").hidden = !signup;
  $("#authName").required = signup;
  $("#authName").disabled = !signup;
  $("#authPassword").autocomplete = signup ? "new-password" : "current-password";
  $("#authDescription").textContent = signup ? "ابدأ رحلتك التعليمية مع منصة المستر أحمد عبدالجليل." : "سجّل الدخول لمتابعة رحلتك التعليمية.";
  $("#switchAuth").textContent = signup ? "لديك حساب بالفعل؟ تسجيل الدخول" : "ليس لديك حساب؟ إنشاء حساب";
  $("#authNotice").textContent = "واجهة الحسابات جاهزة، لكن إنشاء الحسابات وتسجيل الدخول لن يعملا فعليًا قبل ربط خدمة مصادقة آمنة.";
  authForm.reset();
  welcomeAuth.classList.add("open");
  welcomeAuth.setAttribute("aria-hidden","false");
  setTimeout(()=>$("#authEmail").focus(),50);
}
function closeAuth(){
  welcomeAuth.classList.remove("open");
  welcomeAuth.setAttribute("aria-hidden","true");
}
$("#openSignup").addEventListener("click",()=>showAuth("signup"));
$("#openLogin").addEventListener("click",()=>showAuth("login"));
$("#switchAuth").addEventListener("click",()=>showAuth(authMode==="signup"?"login":"signup"));
$("#closeAuth").addEventListener("click",closeAuth);
$("#closeAuthBackdrop").addEventListener("click",closeAuth);
$("#enterAsGuest").addEventListener("click",()=>{
  document.body.classList.remove("welcome-active");
  welcomeScreen.remove();
});
authForm.addEventListener("submit",event=>{
  event.preventDefault();
  $("#authNotice").textContent = "لم يتم إرسال أي بيانات. يلزم ربط Firebase Authentication أو خدمة مصادقة آمنة لتفعيل الحسابات.";
});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeAuth();});
