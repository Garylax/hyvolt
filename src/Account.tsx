import { ProfilePhoto } from './ProfilePhoto'
import { UserRound, Gauge } from 'lucide-react'
import { Statistics } from './Statistics'
import type { Entry } from './storage'
import { goals } from './programs'
import { clock, maximumLabels, type Context } from './ui'

export function Avatar({ photo }: { photo: string }) {
  return (
    <span className="avatar">
      {photo ? <img src={photo} alt="" /> : <UserRound />}
    </span>
  )
}

export function Account({
  p,
  t,
  l,
  history,
  calibrate,
  photo,
  setPhoto,
}: Pick<Context, 'p' | 't' | 'l'> & {
  history: Entry[]
  calibrate: () => void
  photo: string
  setPhoto: (photo: string) => void
}) {
  return (
    <>
      <h1>{t('Mon profil', 'My profile')}</h1>
      <section className="stack account">
        <div className="row">
          <Avatar photo={photo} />
          <div>
            <small>{t('Objectif', 'Goal')}</small>
            <h2>{goals[p.goal].name[l]}</h2>
          </div>
        </div>
        <ProfilePhoto photo={photo} setPhoto={setPhoto} t={t} />
      </section>
      <h2>
        <Gauge />
        {t('Mes maximums', 'My maximums')}
      </h2>
      <section className="stack">
        <dl>
          {maximumLabels(t).map((name, i) => {
            const n = p.maxima[i]
            if (
              i === 1 &&
              n === null &&
              !p.places.some((place) => place.items.includes(2))
            )
              return null
            return (
              <div key={name} className="maximum">
                <dt>{name}</dt>
                <dd>
                  {n === null
                    ? '—'
                    : i === 3
                      ? clock(n)
                      : n + ' ' + t('rép.', 'reps')}
                </dd>
              </div>
            )
          })}
        </dl>
        <button className="primary" onClick={calibrate}>
          {t('Recalibrer mon niveau', 'Recalibrate')}
        </button>
      </section>
      <Statistics history={history} t={t} l={l} />
    </>
  )
}
