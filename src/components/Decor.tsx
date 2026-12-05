import type { Sample } from '../lib/types'
import { FINGERS, TENPRINT_BLOCKS, cellPos } from '../lib/samples'

const SERIF = "'IBM Plex Serif', 'Noto Serif Bengali', serif"
const SANS = "'IBM Plex Sans', 'Noto Sans Bengali', 'Noto Sans Devanagari', sans-serif"
const MONO = "'IBM Plex Mono', monospace"
const INK = '#2B2824'
const BLUE = '#22306E'

function Guilloche({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const paths = Array.from({ length: 11 }, (_, k) => {
    let d = ''
    for (let xx = 0; xx <= w; xx += 3) {
      const yy = y + h / 2 + Math.sin(xx / 17 + k * 0.57) * h * 0.34 * Math.cos(xx / 61 + k * 0.9)
      d += `${xx === 0 ? 'M' : 'L'}${(x + xx).toFixed(1)} ${yy.toFixed(1)}`
    }
    return d
  })
  return (
    <g stroke="#B5C197" strokeWidth={0.6} fill="none" opacity={0.85}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  )
}

const SIG_A = 'M60 668 C 70 640, 84 638, 90 660 S 104 692, 116 660 S 134 634, 144 662 S 160 686, 176 650 M 66 682 C 106 676, 150 674, 192 668'
const SIG_B = 'M334 664 C 342 646, 356 640, 360 656 C 364 676, 378 676, 384 652 C 390 632, 404 640, 402 662 S 420 680, 444 648 M 336 680 C 372 674, 420 672, 456 670'

function Silhouette({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#E4DED2" stroke="#B9B1A2" />
      <circle cx={x + w / 2} cy={y + h * 0.38} r={w * 0.2} fill="#BDB4A4" />
      <path d={`M${x + w * 0.16} ${y + h} C ${x + w * 0.2} ${y + h * 0.66}, ${x + w * 0.8} ${y + h * 0.66}, ${x + w * 0.84} ${y + h} Z`} fill="#BDB4A4" />
    </g>
  )
}

function Footer({ text }: { text: string }) {
  return (
    <g>
      <line x1={40} x2={560} y1={804} y2={804} stroke="#D6CEBF" />
      <text x={300} y={822} textAnchor="middle" fontFamily={MONO} fontSize={8.5} fill="#7A7366">
        {text}
      </text>
    </g>
  )
}

function Conveyance({ layer, uid }: { layer: 'under' | 'over'; uid: string }) {
  if (layer === 'over') {
    return (
      <g opacity={0.62} transform="rotate(-12 506 692)">
        <circle cx={506} cy={692} r={44} fill="none" stroke="#B4232C" strokeWidth={2} />
        <circle cx={506} cy={692} r={30} fill="none" stroke="#B4232C" strokeWidth={1} />
        <path id={`seal${uid}`} d="M 506 692 m -37 0 a 37 37 0 1 1 74 0 a 37 37 0 1 1 -74 0" fill="none" />
        <text fontFamily={SANS} fontSize={6.8} fill="#B4232C" letterSpacing={1.1}>
          <textPath href={`#seal${uid}`}>ADDL. DIST. SUB-REGISTRAR · ALIPORE · S. 24 PGS ·</textPath>
        </text>
        <text x={506} y={690} textAnchor="middle" fontFamily={MONO} fontSize={8} fill="#B4232C">
          14 MAR
        </text>
        <text x={506} y={700} textAnchor="middle" fontFamily={MONO} fontSize={8} fill="#B4232C">
          2019
        </text>
      </g>
    )
  }
  const body: [number, string][] = [
    [236, 'THIS INDENTURE OF SALE is made on this 14th day of March, Two Thousand Nineteen'],
    [252, 'BETWEEN SRI ANIRBAN MONDAL, son of Late Haripada Mondal, by faith Hindu, by'],
    [268, 'occupation Service, residing at 14/2 Raja Basanta Roy Road, Kolkata 700029,'],
    [308, 'hereinafter called the VENDOR (which expression shall include his heirs and'],
    [324, 'assigns) of the ONE PART;'],
    [344, 'AND SMT. RUPA DAS, wife of Sri Tapan Das, by faith Hindu, residing at 7 Lake'],
    [360, 'Place, Kolkata 700029, hereinafter called the PURCHASER of the OTHER PART;'],
    [404, 'WHEREAS the Vendor is the absolute owner of ALL THAT piece and parcel of land'],
    [420, 'measuring 2 Cottahs 8 Chittacks, more or less, in Mouza Kasba, J.L. No. 13,'],
    [436, 'R.S. Dag No. 412, L.R. Khatian No. 1187, within Kolkata Municipal Corporation'],
    [452, 'Ward No. 107, more fully described in the SCHEDULE written hereunder;'],
    [476, 'NOW THIS INDENTURE WITNESSETH that in consideration of the sum of Rupees Forty'],
    [492, 'Two Lakh (Rs. 42,00,000/-) paid by the Purchaser to the Vendor, the receipt'],
    [508, 'whereof the Vendor doth hereby admit, the Vendor doth hereby sell and convey.'],
    [540, 'IN WITNESS WHEREOF the parties have set and subscribed their respective hands'],
    [556, 'and left thumb impressions on the day, month and year first above written.'],
  ]
  return (
    <g>
      <rect x={36} y={24} width={528} height={92} fill="#EEF1E4" stroke="#C9CFB4" />
      <Guilloche x={36} y={24} w={528} h={92} />
      <text x={300} y={46} textAnchor="middle" fontFamily={SANS} fontSize={8.5} letterSpacing={2} fill="#4E5A3A">
        INDIA NON JUDICIAL · GOVERNMENT OF WEST BENGAL
      </text>
      <text x={300} y={72} textAnchor="middle" fontFamily={SERIF} fontSize={18} fill="#3E4A2C">
        e-Stamp
      </text>
      <text x={300} y={92} textAnchor="middle" fontFamily={MONO} fontSize={8.5} fill="#4E5A3A">
        Certificate No. IN-WB61530291745028X · Stamp duty Rs. 2,94,000
      </text>
      <text x={300} y={106} textAnchor="middle" fontFamily={MONO} fontSize={7.5} fill="#6E7A58">
        SYNTHETIC — FOR DEMONSTRATION ONLY
      </text>
      <text x={300} y={164} textAnchor="middle" fontFamily="'Instrument Serif', serif" fontSize={26} fill={INK}>
        Deed of Conveyance
      </text>
      <text x={300} y={186} textAnchor="middle" fontFamily="'Noto Serif Bengali', serif" fontSize={13} fill={INK}>
        কবালা দলিল
      </text>
      <text x={56} y={215} fontFamily={MONO} fontSize={9} fill="#5B554B">
        Deed No. I-1603-04182/2019 · Book I · Page 3 of 14
      </text>
      <text x={372} y={215} fontFamily={MONO} fontSize={9} fill="#5B554B">
        Query No.
      </text>
      {body.map(([y, t]) => (
        <text key={y} x={56} y={y} fontFamily={SERIF} fontSize={10.5} fill={INK}>
          {t}
        </text>
      ))}
      <text x={56} y={288} fontFamily={SERIF} fontSize={10.5} fill={INK}>
        PAN:
      </text>
      <text x={240} y={288} fontFamily={SERIF} fontSize={10.5} fill={INK}>
        Aadhaar No.:
      </text>
      <text x={56} y={380} fontFamily={SERIF} fontSize={10.5} fill={INK}>
        আধার নং (Aadhaar):
      </text>
      <line x1={40} x2={560} y1={588} y2={588} stroke="#D6CEBF" />
      <path d={SIG_A} fill="none" stroke={BLUE} strokeWidth={1.4} strokeLinecap="round" />
      <path d={SIG_B} fill="none" stroke={BLUE} strokeWidth={1.4} strokeLinecap="round" />
      <text x={241} y={720} textAnchor="middle" fontFamily={MONO} fontSize={8} fill="#5B554B">
        L.T.I.
      </text>
      <text x={511} y={720} textAnchor="middle" fontFamily={MONO} fontSize={8} fill="#5B554B">
        L.T.I.
      </text>
      <text x={60} y={746} fontFamily={SERIF} fontSize={10} fill={INK}>
        Signature of the VENDOR
      </text>
      <text x={60} y={760} fontFamily={SERIF} fontSize={9} fill="#5B554B">
        (Anirban Mondal)
      </text>
      <text x={334} y={746} fontFamily={SERIF} fontSize={10} fill={INK}>
        Signature of the PURCHASER
      </text>
      <text x={334} y={760} fontFamily={SERIF} fontSize={9} fill="#5B554B">
        (Rupa Das)
      </text>
      <Footer text="Page 3 of 14 · I-1603-04182/2019 · SYNTHETIC SPECIMEN — NOT A REAL DOCUMENT" />
    </g>
  )
}

function TenPrint({ layer }: { layer: 'under' | 'over' }) {
  if (layer === 'over') return null
  const people = [
    { name: 'SRI ANIRBAN MONDAL', role: 'Vendor (Executant)', sig: 'M150 172 C 160 152, 172 150, 176 166 S 190 188, 200 166 S 218 148, 226 170 M 152 184 C 190 180, 226 178, 262 176' },
    { name: 'SMT. RUPA DAS', role: 'Purchaser (Claimant)', sig: 'M150 172 C 156 156, 168 150, 172 164 C 176 182, 188 182, 194 162 C 200 146, 212 152, 210 170 M 152 184 C 186 180, 222 180, 256 178' },
  ]
  return (
    <g>
      <text x={300} y={40} textAnchor="middle" fontFamily="'Instrument Serif', serif" fontSize={22} fill={INK}>
        Photo and Ten Finger Print Sheet
      </text>
      <text x={300} y={60} textAnchor="middle" fontFamily="'Noto Serif Bengali', serif" fontSize={11.5} fill="#5B554B">
        ছবি ও দশ আঙুলের ছাপ · Deed No. I-1603-04182/2019
      </text>
      {TENPRINT_BLOCKS.map((b, i) => (
        <g key={b}>
          <rect x={30} y={b} width={540} height={334} fill="none" stroke="#D6CEBF" />
          <rect x={40} y={b + 14} width={84} height={96} fill="#E4DED2" stroke="#B9B1A2" />
          <circle cx={82} cy={b + 50} r={17} fill="#BDB4A4" />
          <path d={`M54 ${b + 110} C 58 ${b + 78}, 106 ${b + 78}, 110 ${b + 110} Z`} fill="#BDB4A4" />
          <text x={144} y={b + 34} fontFamily={SANS} fontSize={10} fill={INK} fontWeight={600}>
            {people[i].name}
          </text>
          <text x={144} y={b + 52} fontFamily={SANS} fontSize={9.5} fill="#5B554B">
            {people[i].role}
          </text>
          <g transform={`translate(0 ${b - 90})`}>
            <path d={people[i].sig} fill="none" stroke={BLUE} strokeWidth={1.3} strokeLinecap="round" />
          </g>
          <text x={144} y={b + 108} fontFamily={MONO} fontSize={8} fill="#7A7366">
            Signature
          </text>
          {[0, 1].map((row) => (
            <g key={row}>
              {FINGERS.map((f, col) => {
                const c = cellPos(i, row, col)
                return (
                  <g key={f}>
                    <rect x={c.x} y={c.y} width={100} height={96} fill="none" stroke="#CFC6B6" />
                    <text x={c.x + 6} y={c.y + 12} fontFamily={MONO} fontSize={7.5} fill="#7A7366">
                      {row === 0 ? 'L' : 'R'}. {f}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}
        </g>
      ))}
      <Footer text="Page 13 of 14 · I-1603-04182/2019 · SYNTHETIC SPECIMEN — NOT A REAL DOCUMENT" />
    </g>
  )
}

function Annex({ layer, uid }: { layer: 'under' | 'over'; uid: string }) {
  if (layer === 'over') return null
  return (
    <g>
      <text x={56} y={56} fontFamily="'Instrument Serif', serif" fontSize={22} fill={INK}>
        Annexure B
      </text>
      <text x={56} y={76} fontFamily={SANS} fontSize={10} fill="#5B554B">
        Self-attested copy of identity proof of the VENDOR
      </text>
      <g filter={`url(#copy${uid})`}>
        <rect x={70} y={100} width={460} height={290} rx={14} fill="#E7E4DE" stroke="#9A958C" />
        <rect x={70} y={100} width={460} height={42} rx={14} fill="#D6D2C9" />
        <rect x={70} y={128} width={460} height={14} fill="#D6D2C9" />
        <text x={100} y={127} fontFamily="'Noto Sans Devanagari', sans-serif" fontSize={13} fill="#3A3732">
          भारत सरकार
        </text>
        <text x={196} y={126} fontFamily={SANS} fontSize={11} fontWeight={600} letterSpacing={1.4} fill="#3A3732">
          GOVERNMENT OF INDIA
        </text>
        <Silhouette x={96} y={160} w={96} h={118} />
        <text x={212} y={180} fontFamily="'Noto Sans Devanagari', sans-serif" fontSize={12} fill="#3A3732">
          अनिर्बान मंडल
        </text>
        <text x={212} y={198} fontFamily={SANS} fontSize={12} fontWeight={600} fill="#3A3732">
          Anirban Mondal
        </text>
        <text x={212} y={220} fontFamily={SANS} fontSize={10} fill="#4A463F">
          जन्म तिथि / DOB: 02/07/1981
        </text>
        <text x={212} y={238} fontFamily={SANS} fontSize={10} fill="#4A463F">
          पुरुष / MALE
        </text>
        <text x={200} y={347} fontFamily={MONO} fontSize={10} fill="#3A3732">
          VID :
        </text>
        <line x1={90} x2={510} y1={362} y2={362} stroke="#B4232C" strokeWidth={1.2} opacity={0.7} />
        <text x={300} y={380} textAnchor="middle" fontFamily="'Noto Sans Devanagari', sans-serif" fontSize={11} fill="#3A3732">
          मेरा आधार, मेरी पहचान
        </text>
      </g>
      <text x={56} y={432} fontFamily={SERIF} fontSize={10.5} fill={INK}>
        Self-attested. I certify that this is a true copy of my Aadhaar.
      </text>
      <path d="M70 500 C 80 474, 94 472, 100 492 S 114 522, 126 492 S 144 468, 154 494 S 170 516, 186 484 M 76 512 C 116 506, 160 504, 202 500" fill="none" stroke={BLUE} strokeWidth={1.4} strokeLinecap="round" />
      <text x={70} y={540} fontFamily={SERIF} fontSize={10} fill={INK}>
        (Anirban Mondal) · Vendor
      </text>
      <text x={460} y={550} textAnchor="middle" fontFamily={MONO} fontSize={8} fill="#5B554B">
        L.T.I.
      </text>
      <Footer text="Page 14 of 14 · I-1603-04182/2019 · SYNTHETIC SPECIMEN — NOT A REAL DOCUMENT" />
    </g>
  )
}

export default function Decor({ decor, layer, uid }: { decor: Sample['decor']; layer: 'under' | 'over'; uid: string }) {
  if (decor === 'conveyance') return <Conveyance layer={layer} uid={uid} />
  if (decor === 'tenprint') return <TenPrint layer={layer} />
  return <Annex layer={layer} uid={uid} />
}
