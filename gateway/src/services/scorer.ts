type SignalInput = {
  flags: string[];
  verdict: string;
  token?: string;
  userAgent?: string;
  timestamp?: number;
  ip: string;
};

type ScoreResult = {
  ip: string;
  verdict: string;
  score: number;
  action: 'allow' | 'challenge' | 'block';
  flags: string[];
  timestamp: string;
};

// Weight map — how suspicious is each flag?
const FLAG_WEIGHTS: Record<string, number> = {
  chromeDriver:                  25,
  webdriver:                     25,
  errorTrapPuppeteer:            20,
  errorTrapPlaywrightChrome:     20,
  errorTrapPlaywrightFirefox:    20,
  errorTrapPlaywrightWebKit:     20,
  errorTrapSeleniumChrome:       20,
  errorTrapPhantomJS:            20,
  toStringSpoofed:               15,
  inconsistentChromeObject:      15,
  iframeChromeRuntime:           15,
  inconsistentPermissions:       15,
  wrongChromeOrder:              10,
  inconsistentCloneError:        10,
  fakeCreateElement:             10,
  phantomWindow:                 10,
  playwrightOrientation:         10,
  playwrightWebKit:              10,
  oldSelenium:                   10,
  firefoxDevTools:                5,
  hiddenScroll:                   5,
  noHovermq:                      5,
  webGLDisabled:                  5,
};

export function scoreSignal(input: SignalInput): ScoreResult {
  const { flags, verdict, ip } = input;

  // Sum weights for all triggered flags, cap at 100
  const raw = flags.reduce((sum, flag) => sum + (FLAG_WEIGHTS[flag] || 5), 0);
  const score = Math.min(raw, 100);

  // If bot-detect already said 'bot', floor the score at 50
  const finalScore = verdict === 'bot' ? Math.max(score, 50) : score;

  let action: 'allow' | 'challenge' | 'block';
  if (finalScore >= 80) {
    action = 'block';
  } else if (finalScore >= 50) {
    action = 'challenge';
  } else {
    action = 'allow';
  }

  return {
    ip,
    verdict,
    score: finalScore,
    action,
    flags,
    timestamp: new Date().toISOString(),
  };
}
