export type Name = 'Ines' | 'Halden' | 'Juno' | 'Mina' | 'Teo' | 'Imre' | 'Odell' | 'Sol' | 'Rafi' | 'Nell' | 'Bea' | 'Ada' | 'Bo' | 'Cy'

const LOOKS: Record<Name, { coat: [string, string]; skin: string; hair: string }> = {
  Ines: { coat: ['#7FB08F', '#5C8E6E'], skin: '#A9744F', hair: '#F7F1E3' },
  Halden: { coat: ['#5F7D8C', '#46626F'], skin: '#E0B08C', hair: '#6B4A35' },
  Juno: { coat: ['#E58A6E', '#BF6247'], skin: '#F0C7A4', hair: '#3A2A24' },
  Mina: { coat: ['#C9A24B', '#A5823A'], skin: '#C08A5E', hair: '#8B8B8B' },
  Teo: { coat: ['#F4F1E8', '#C9C4B4'], skin: '#8A5A3C', hair: '#241C1A' },
  Imre: { coat: ['#8492C4', '#6171A9'], skin: '#E8BE9C', hair: '#B9793E' },
  Odell: { coat: ['#4E9BB0', '#3F8AA0'], skin: '#7A4B32', hair: '#2B2422' },
  Sol: { coat: ['#A888C2', '#8D6FA8'], skin: '#D9A47C', hair: '#4A3226' },
  Rafi: { coat: ['#E9907D', '#E0705A'], skin: '#B57C52', hair: '#1F1A18' },
  Nell: { coat: ['#F6C988', '#F2B25C'], skin: '#F0C7A4', hair: '#A04E3A' },
  Bea: { coat: ['#C9687F', '#A44A62'], skin: '#C98F67', hair: '#4A3226' },
  Ada: { coat: ['#4E9BB0', '#2F6C80'], skin: '#7A4B32', hair: '#2B2422' },
  Bo: { coat: ['#8492C4', '#4A588A'], skin: '#E8BE9C', hair: '#B9793E' },
  Cy: { coat: ['#B08AA5', '#704D67'], skin: '#C08A5E', hair: '#3A2A24' },
}

function Bust({ who }: { who: Name }) {
  const { coat, skin, hair } = LOOKS[who]
  return (
    <>
      <path d="M-8-12-5.5-33H0V-10Z" fill={coat[0]} />
      <path d="M8-12 5.5-33H0V-10Z" fill={coat[1]} />
      {who === 'Halden' && <path d="M-2.5-33H2.5L0-25Z" fill="#F7F1E3" />}
      <path d="M-5-38a5 5.5 0 0 1 10 0 5 5.5 0 0 1-10 0Z" fill={skin} />
      {(who === 'Mina' || who === 'Teo') && <path d="M-4.4-38.4h3.4v2.4h-3.4ZM1-38.4h3.4v2.4H1ZM-1-37.6h2" fill="none" stroke="#26343B" />}
      {(who === 'Juno' || who === 'Nell' || who === 'Bea') && <circle cy="-45.5" r="2.6" fill={hair} />}
      {who === 'Ines' ? (
        <path d="M-6-40a6 5.5 0 0 1 12 0l2 1.5H-6Z" fill={hair} />
      ) : (
        <path d="M-5.6-38.5a5.6 5.6 0 0 1 11.2 0c-2.6 0-3.6-2.2-5.2-2.2s-3.4 2.2-6 2.2Z" fill={hair} />
      )}
    </>
  )
}

export function Portrait({ who }: { who: Name }) {
  return (
    <svg className="portrait" viewBox="-11 -48 22 24" aria-hidden="true">
      <Bust who={who} />
    </svg>
  )
}
