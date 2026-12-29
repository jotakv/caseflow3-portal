import DateOnly from './DateOnly'
import DateTime from './DateTime'
import { getDecisionLabel, type Resolution } from '../services/resolutionService'

/** Resolución pública: decisión, mensaje oficial, fechas y vigencia (US-03.5). */
export default function ResolutionDetails({ resolution }: { resolution: Resolution }) {
  const hasPeriod = resolution.effectiveFrom || resolution.effectiveTo
  return (
    <dl className="details">
      <div>
        <dt>Decision</dt>
        <dd>
          <span className="status">{getDecisionLabel(resolution.decision)}</span>
        </dd>
      </div>
      <div>
        <dt>Published on</dt>
        <dd>
          <DateTime value={resolution.publishedOn ?? resolution.decidedOn} />
        </dd>
      </div>
      {hasPeriod && (
        <>
          <div>
            <dt>Effective from</dt>
            <dd>
              <DateOnly value={resolution.effectiveFrom} />
            </dd>
          </div>
          <div>
            <dt>Effective until</dt>
            <dd>
              <DateOnly value={resolution.effectiveTo} />
            </dd>
          </div>
        </>
      )}
      <div className="wide">
        <dt>Message</dt>
        <dd className="description" dir="auto">
          {resolution.publicMessage ?? '—'}
        </dd>
      </div>
    </dl>
  )
}
