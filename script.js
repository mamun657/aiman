// super simple Text-to-Speech app using the Web Speech API
(function(){
  if (!('speechSynthesis' in window)) {
    alert('Your browser does not support Speech Synthesis. Use Chrome, Edge, or Safari.');
    return;
  }

  const textEl   = document.getElementById('text');
  const sel      = document.getElementById('voiceSelect');
  const rateEl   = document.getElementById('rate');
  const pitchEl  = document.getElementById('pitch');
  const speakBtn = document.getElementById('speak');
  const pauseBtn = document.getElementById('pause');
  const resumeBtn= document.getElementById('resume');
  const stopBtn  = document.getElementById('stop');

  const utter = new SpeechSynthesisUtterance();
  let voices = [];
  const LS_KEY = 'tts_selected_voice_key';

  // small helpers
  const voiceKey = v => `${v.name}__${v.lang}`;
  function uniqueBy(arr, keyFn){
    const m = new Map();
    arr.forEach(v => m.set(keyFn(v), v));
    return [...m.values()];
  }

  // populate & clean voice list
  function populateVoices() {
    const raw = window.speechSynthesis.getVoices();
    voices = uniqueBy(raw, voiceKey)
              .sort((a,b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));

    sel.innerHTML = '';
    voices.forEach((v, i) => {
      const opt = document.createElement('option');
      opt.value = i.toString();
      opt.textContent = `${v.name} — ${v.lang}${v.default ? ' (default)' : ''}`;
      sel.appendChild(opt);
    });

    // choose saved voice → OS language → first
    let chosen = null;
    const saved = localStorage.getItem(LS_KEY);
    if (saved) chosen = voices.find(v => voiceKey(v) === saved);
    if (!chosen) {
      const lang = (navigator.language || '').toLowerCase();
      chosen = voices.find(v => v.lang.toLowerCase().startsWith(lang));
    }
    if (!chosen) chosen = voices[0];

    if (chosen) {
      utter.voice = chosen;
      sel.value = String(voices.indexOf(chosen));
    }
  }

  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;

  // controls
  sel.addEventListener('change', e => {
    const v = voices[parseInt(e.target.value, 10)];
    utter.voice = v;
    localStorage.setItem(LS_KEY, voiceKey(v));
  });

  rateEl.addEventListener('input', () => utter.rate  = parseFloat(rateEl.value));
  pitchEl.addEventListener('input',() => utter.pitch = parseFloat(pitchEl.value));

  speakBtn.addEventListener('click', () => {
    const msg = textEl.value.trim();
    if (!msg) return;
    if (speechSynthesis.speaking) speechSynthesis.cancel();
    utter.text = msg;
    speechSynthesis.speak(utter);
  });

  pauseBtn.addEventListener('click', () => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) speechSynthesis.pause();
  });

  resumeBtn.addEventListener('click', () => {
    if (speechSynthesis.paused) speechSynthesis.resume();
  });

  stopBtn.addEventListener('click', () => speechSynthesis.cancel());
})();
