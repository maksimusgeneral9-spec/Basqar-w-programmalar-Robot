import React, { useState } from 'react';
import { X, Compass } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const COMMANDS_REFERENCE = [
  {
    short: 'FD n',
    full: 'FORWARD n',
    desc: 'Robotdı házirgi baǵıtı boyınsha n qádem aldınǵa jıljıtadı.',
    example: 'FD 5',
    color: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
  },
  {
    short: 'BK n',
    full: 'BACKWARD n',
    desc: 'Robotdı burılmastan n qádem artqa jıljıtadı.',
    example: 'BK 3',
    color: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
  },
  {
    short: 'RT deg',
    full: 'RIGHT deg',
    desc: 'Robotdı saat tili baǵıtında (ońǵa) deg gradusqa buradı.',
    example: 'RT 90',
    color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    short: 'LT deg',
    full: 'LEFT deg',
    desc: 'Robotdı saat tiline qarama-qarsı (solǵa) deg gradusqa buradı.',
    example: 'LT 90',
    color: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
  },
  {
    short: 'REPEAT k [ ... ]',
    full: 'Tákirarlaw siklı',
    desc: 'Qawsırma ishindegi buyrıqlardı k márte tákirarlap orınlaydı.',
    example: 'REPEAT 4 [FD 3 RT 90]',
    color: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  },
];

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="bg-[#0E1525] border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-gradient-to-r from-[#131D35] via-[#111A2E] to-[#171936] border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="guide-modal-title"
              className="font-display text-lg font-bold text-white"
            >
              Basqarıw buyrıqları qollanbası
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              9-klass informatika · 50 tapsırma hám 0–20 Erkin maydan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Qollanbanı jabıw"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Textbook Figure Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 items-center bg-[#090F1E] border border-slate-800 rounded-xl p-4">
            <div className="sm:col-span-2 bg-white border border-slate-700 rounded-xl p-2 flex items-center justify-center">
              {!imgFailed ? (
                <img
                  src="/assets/aistudio/image_dd3e6045.png"
                  alt="6.11-súwret. Aldınǵa háreketleniw (FORWARD 5 / FD 5)"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-auto rounded object-contain max-h-44"
                />
              ) : (
                <div className="w-full h-36 bg-slate-800 rounded flex flex-col items-center justify-center text-slate-400 text-xs p-3 text-center">
                  <Compass className="w-6 h-6 mb-1.5 text-slate-500" />
                  <span>6.11-súwret · FD 5</span>
                </div>
              )}
            </div>
            <div className="sm:col-span-3 space-y-2">
              <h3 className="font-display text-sm font-bold text-white">
                Robot qalay háreketlenedi?
              </h3>
              <p className="text-xs leading-relaxed text-slate-300">
                Sabaqlıqta kórsetilgenindey, robot koordinata torı boylap
                háreketlenedi. Tolıq buyrıq ornına onıń qısqartırılǵan túrin
                jazıw qolaylı: máselen,{' '}
                <strong className="font-mono text-sky-300">FORWARD 5</strong>{' '}
                ornına <strong className="font-mono text-sky-300">FD 5</strong>{' '}
                jazıladı.
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                «Erkin maydan» bóliminde 0-den 20-ǵa shekemgi keńeytilgen tor
                berilgen — úlken figuralar hám sikllardı sınap kóriwge qolaylı.
              </p>
            </div>
          </div>

          {/* Command Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#090F1E] border-b border-slate-800 text-xs font-semibold text-slate-300">
                  <th className="py-2.5 px-4">Qısqartpa</th>
                  <th className="py-2.5 px-4">Tolıq atı</th>
                  <th className="py-2.5 px-4">Wazıypası</th>
                  <th className="py-2.5 px-4">Mısal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {COMMANDS_REFERENCE.map((item) => (
                  <tr key={item.short} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md border font-mono font-bold ${item.color}`}
                      >
                        {item.short}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 whitespace-nowrap">
                      {item.full}
                    </td>
                    <td className="py-3 px-4 text-slate-200 leading-relaxed">
                      {item.desc}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-cyan-300 whitespace-nowrap">
                      {item.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-[#090F1E] border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 text-xs font-bold rounded-lg transition-all cursor-pointer"
          >
            Túsinikli, oyınǵa qaytıw
          </button>
        </div>
      </div>
    </div>
  );
};
