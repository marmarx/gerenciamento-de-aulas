const lang = 'pt-BR'                    // default, pt-BR, en-US, fr-FR, de-DE
const displayCurrency = 'BRL'           // default, BRL, USD, GBP, EUR, EUR
const timezone = 'America/Sao_Paulo'    // Temporal.Now.timeZoneId()    // GMT-3    
const weekstart = 1                     // 0: Saturday, 1: Sunday, 2: Monday

document.documentElement.lang = lang

export { lang, displayCurrency, timezone, weekstart }

/*

const languages = {
  'pt-BR': 'Português',
  // 'en-US': 'English',
  // 'de-DE': 'Deutsch',
  // 'es-ES': 'Español',
  // 'it-IT': 'Italiano,
  // 'fr-FR': 'Français',
  // 'zh-CN': '中国人', // China
  // 'ja'   : '日本語',  // Japan
  // 'hi-IN': 'Hindi ',  // India
}

const currencies = {
  'BRL': 'Real Brasileiro (R$)',
  'USD': 'US Dollar ($)',
  'EUR': 'Euro (€)',
  'GBP': 'British Pound (£)',
  'JPY': 'Japanese Yen (¥)',
  'CAD': 'Canadian Dollar ($)',
  'AUD': 'Australian Dollar ($)',
  'CHF': 'Swiss Franc', 
  'CNY': 'Chinese Yuan (¥)',
  'INR': 'Indian Rupee (₹)',
}

const timezones = (() => {
  const timezones = {}
  const tzs = Intl.supportedValuesOf('timeZone')

  return tzs.forEach(tz => {
    // Format label with current GMT offset (e.g., "America/New_York (GMT-5)")
    const offset = new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'shortOffset' })
      .formatToParts(new Date())
      .find(part => part.type === 'timeZoneName')?.value

    const off = offset ? `(${offset  || ''})` : ''

    const content = tz
      .replace(/_/g, ' ')
      .slice()
      .replace(/\//g, ' - ')

    timezones[tz] = `${content}${off}`;
  })
})()

*/