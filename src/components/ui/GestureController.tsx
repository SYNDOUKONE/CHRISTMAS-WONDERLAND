import { useHandTracking } from '../../hooks/useHandTracking';

export default function GestureController() {
  const { videoRef, canvasRef, status, error, gestureLabel, calibrating, start, stop, calibrate } = useHandTracking();
  const active = status === 'active';

  return (
    <div className="flex flex-col items-end gap-2">
      <div className={active || status === 'requesting' ? 'flex flex-col items-end gap-1' : 'hidden'}>
        <div className="relative h-28 w-36 overflow-hidden rounded-2xl border border-gold/40 bg-night shadow-xl">
          <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>
        <span className="max-w-44 text-right text-[10px] leading-tight text-champagne">Traitement local · aucune image enregistrée</span>
      </div>
      {gestureLabel && active && <p className="max-w-52 rounded-full bg-night/85 px-3 py-1 text-right text-xs text-champagne" role="status">{gestureLabel}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        {active && <button type="button" onClick={calibrate} disabled={calibrating} className="rounded-full border border-champagne/40 px-3 py-2 text-xs text-champagne hover:bg-champagne hover:text-night disabled:opacity-50">{calibrating ? 'Calibration…' : 'Calibrer'}</button>}
        <button type="button" onClick={active || status === 'requesting' ? stop : start} disabled={status === 'requesting'} className="rounded-full border border-gold/60 px-4 py-2 text-xs font-semibold tracking-wide text-gold hover:bg-gold hover:text-night disabled:opacity-50">
          {status === 'requesting' ? 'Autorisation caméra…' : active ? 'DÉSACTIVER LES GESTES' : 'ACTIVER LES GESTES'}
        </button>
      </div>
      {error && <p role="alert" className="max-w-64 rounded-xl bg-festive/80 px-3 py-2 text-xs text-white">{error}</p>}
    </div>
  );
}
