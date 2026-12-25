import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { zones } from './catalog'
import { resting } from './engine'
import { dateKey, offset } from './schedule'
import { type Context, Duration, Modal, Select } from './ui'

export function RestDays({
  days,
  set,
  t,
  l,
}: Pick<Context, 'l' | 't'> & { days: number; set: (n: number) => void }) {
  return (
    <>
      <strong>{t('Repos en jours', 'Rest days')}</strong>
      <Duration max={365} value={days} set={set} label={t('j', 'd')} />
      <p>
        {t('Reprise le ', 'Resume on ')}
        {offset(dateKey(), days).toLocaleDateString(l ? 'en-GB' : 'fr-FR')}
      </p>
    </>
  )
}

export function Injuries({ p, patch, l, t }: Context) {
  const today = dateKey()
  const [zone, edit] = useState<number>()
  const [days, set] = useState(7)
  const all = zones.map((_, i) => i)
  const active = all.filter((i) => resting(p, i, today))
  const available = all.filter((i) => !active.includes(i))
  const adding = zone != null && !active.includes(zone)
  const addLabel = t('Ajouter une blessure', 'Add injury')
  const close = () => edit(undefined)
  function save(i: number, end?: string) {
    const injuries = { ...p.injuries }
    if (end) injuries[i] = end
    else delete injuries[i]
    patch({ injuries, avoid: p.avoid.filter((n) => n !== i) })
    close()
  }
  function choose(i: number) {
    const remaining = (Date.parse(p.injuries[i]) - Date.parse(today)) / 86400000
    set(remaining > 0 ? Math.min(remaining, 365) : 7)
    edit(i)
  }
  return (
    <>
      <p>
        {t(
          'Pendant le repos, tes séances excluent les exercices de la zone blessée.',
          'Workouts skip exercises for the injured area while you rest.',
        )}
      </p>
      {active.map((i) => (
        <div className="row" key={i}>
          <button className="between" onClick={() => choose(i)}>
            <span>
              {zones[i][l]}
              <br />
              {p.injuries[i]
                ? t('Reprise le ', 'Resume on ') +
                  offset(p.injuries[i]).toLocaleDateString(
                    l ? 'en-GB' : 'fr-FR',
                  )
                : t('Durée à préciser', 'Set a duration')}
            </span>
            <Pencil size={18} />
          </button>
          <button
            className="icon"
            aria-label={t('Retirer ', 'Remove ') + zones[i][l]}
            onClick={() => save(i)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
      {!!available.length && (
        <button className="dashed" onClick={() => choose(available[0])}>
          <Plus />
          {addLabel}
        </button>
      )}
      {zone != null && (
        <Modal title={adding ? addLabel : zones[zone][l]} close={close}>
          {adding && (
            <Select
              label="Zone"
              items={available.map((i) => zones[i][l])}
              value={available.indexOf(zone)}
              set={(i) => edit(available[i])}
            />
          )}
          <RestDays days={days} set={set} l={l} t={t} />
          <div className="row">
            <button onClick={close}>{t('Annuler', 'Cancel')}</button>
            <button onClick={() => save(zone, dateKey(offset(today, days)))}>
              {t('Valider', 'Confirm')}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
