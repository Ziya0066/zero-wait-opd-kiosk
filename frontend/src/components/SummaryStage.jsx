import { useMemo } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

export default function SummaryStage({ patient, triageResult, onRestart }) {
  const handlePrint = () => {
    window.print();
  };

  const urgencyColors = {
    Low: 'bg-green-500/20 text-green-400 border-green-500/30',
    Medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    High: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const urgencyClass =
    urgencyColors[triageResult.urgency] || urgencyColors.Medium;

  const conditions = triageResult.possible_conditions || [];

  const qrPayload = useMemo(
    () =>
      JSON.stringify({
        patient: {
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
        },
        triage: {
          summary: triageResult.summary,
          department: triageResult.department,
          urgency: triageResult.urgency,
          possible_conditions: conditions,
        },
        generatedAt: new Date().toISOString(),
      }),
    [patient, triageResult, conditions]
  );

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-8 py-12">
      <div className="no-print mb-6 text-center">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1 text-sm font-medium text-teal-400">
          Step 3 of 3 — Complete
        </div>
        <h1 className="text-3xl font-bold text-white">Your routing ticket is ready</h1>
      </div>

      <div className="flex w-full max-w-4xl flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center">
        <article
          id="routing-ticket"
          className="w-full max-w-2xl rounded-2xl border-2 border-slate-600 bg-white p-10 text-slate-900 shadow-2xl print:shadow-none"
        >
          <header className="border-b-2 border-slate-200 pb-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                  Zero-Wait OPD
                </p>
                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  Medical Routing Ticket
                </h2>
              </div>
              <div className="text-right text-sm text-slate-500">
                <p>{new Date().toLocaleDateString()}</p>
                <p>{new Date().toLocaleTimeString()}</p>
              </div>
            </div>
          </header>

          <section className="mt-8 grid grid-cols-2 gap-6">
            <Field label="Patient Name" value={patient.name} />
            <Field label="Age" value={`${patient.age}`} />
            <Field label="Gender" value={patient.gender} />
          </section>

          <section className="mt-8 rounded-xl bg-slate-50 p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Clinical Summary
            </h3>
            <p className="mt-3 text-lg leading-relaxed text-slate-800">
              {triageResult.summary}
            </p>
          </section>

          <section className="mt-8 grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Predicted Department
              </h3>
              <p className="mt-2 text-2xl font-bold text-teal-700">
                {triageResult.department}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Urgency Level
              </h3>
              <p
                className={`mt-2 inline-block rounded-lg border px-4 py-2 text-xl font-bold ${urgencyClass}`}
              >
                {triageResult.urgency}
              </p>
            </div>
          </section>

          {conditions.length > 0 && (
            <section className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-100/80 p-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                AI Triage Notes (For Doctor&apos;s Reference Only)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Not a diagnosis — possible conditions based on reported symptoms.
              </p>
              <ul className="mt-4 space-y-2">
                {conditions.map((condition, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2 text-base text-slate-500"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                    {condition}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <footer className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
            This ticket is for routing purposes only and does not constitute a medical diagnosis.
            Please present this ticket at the reception desk.
          </footer>
        </article>

        <div className="flex flex-col items-center rounded-2xl border border-slate-700 bg-slate-900/80 p-8 no-print">
          <QRCodeCanvas
            value={qrPayload}
            size={200}
            level="M"
            bgColor="#ffffff"
            fgColor="#0f172a"
            className="rounded-lg"
          />
          <p className="mt-4 max-w-[220px] text-center text-sm text-slate-400">
            Scan to send ticket to your phone.
          </p>
        </div>
      </div>

      <div className="no-print mt-8 flex gap-4">
        <button
          type="button"
          onClick={handlePrint}
          className="rounded-xl bg-teal-600 px-8 py-4 text-lg font-semibold text-white transition hover:bg-teal-500"
        >
          Save as PDF / Print
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="rounded-xl border border-slate-600 px-8 py-4 text-lg font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
        >
          New Patient
        </button>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
