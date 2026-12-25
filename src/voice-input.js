// Child-friendly browser speech dictation wrapper (Web Speech API, zh-CN).

const UNSUPPORTED_MSG = "当前浏览器暂不支持语音听写，请直接点选卡片或打字哦";

let activeRecognition = null;
let listening = false;
let activeTarget = "";

function getRecognitionCtor() {
  if (typeof globalThis === "undefined") return null;
  return globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
}

export function isVoiceInputSupported() {
  return Boolean(getRecognitionCtor());
}

export function getVoiceDictationState() {
  return { listening, target: activeTarget };
}

export function stopVoiceDictation() {
  const rec = activeRecognition;
  activeRecognition = null;
  listening = false;
  activeTarget = "";
  if (rec) {
    try {
      rec.stop();
    } catch {
      // Ignore already-stopped recognition errors.
    }
  }
}

export function toggleVoiceDictation({ target = "default", onText, onState, onError } = {}) {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    onState?.(false, target);
    onError?.(UNSUPPORTED_MSG);
    return false;
  }

  if (listening && (!target || activeTarget === target)) {
    stopVoiceDictation();
    onState?.(false, target);
    return false;
  }

  if (activeRecognition) {
    stopVoiceDictation();
  }

  let rec;
  try {
    rec = new Ctor();
  } catch {
    onState?.(false, target);
    onError?.(UNSUPPORTED_MSG);
    return false;
  }

  rec.lang = "zh-CN";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  activeRecognition = rec;
  activeTarget = target;

  rec.onstart = () => {
    if (activeRecognition !== rec) return;
    listening = true;
    onState?.(true, target);
  };

  rec.onresult = (event) => {
    if (activeRecognition !== rec) return;
    let finalChunk = "";
    let interimChunk = "";
    for (let i = event.resultIndex || 0; i < (event.results?.length || 0); i++) {
      const res = event.results[i];
      const transcript = String(res?.[0]?.transcript || "").trim();
      if (!transcript) continue;
      if (res.isFinal) finalChunk += transcript;
      else interimChunk += transcript;
    }
    const text = (finalChunk || interimChunk).trim();
    if (text) {
      onText?.(text, Boolean(finalChunk));
    }
  };

  rec.onerror = (event) => {
    if (activeRecognition !== rec) return;
    const code = event?.error || "";
    activeRecognition = null;
    listening = false;
    activeTarget = "";
    onState?.(false, target);
    if (code === "aborted") return;
    const msg =
      code === "not-allowed" || code === "service-not-allowed"
        ? "还没有打开麦克风权限哦，允许权限后就能说话，也可以直接打字或点选卡片。"
        : code === "no-speech"
          ? "小芽刚才没听清，靠近麦克风再说一句试试看吧！"
          : "语音听写遇到一点小波动，可以直接点选卡片或打字哦。";
    onError?.(msg);
  };

  rec.onend = () => {
    if (activeRecognition !== rec) return;
    activeRecognition = null;
    listening = false;
    activeTarget = "";
    onState?.(false, target);
  };

  try {
    rec.start();
    listening = true;
    onState?.(true, target);
    return true;
  } catch {
    activeRecognition = null;
    listening = false;
    activeTarget = "";
    onState?.(false, target);
    onError?.("麦克风暂时忙碌中，请稍后再试或直接打字哦。");
    return false;
  }
}
