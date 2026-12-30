const formatter = new Intl.DateTimeFormat('en-u-ca-gregory-nu-latn', { timeZone: 'Asia/Kolkata', year: 'numeric' })

/** The calendar year in India at a given moment, whatever the device's time zone. */
export function yearInIndia(moment: Date): number {
  return Number(formatter.format(moment))
}
