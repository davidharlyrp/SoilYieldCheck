import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot
} from "recharts"
import { InlineMath } from "react-katex"

export type MaterialModel = 'mohr-coulomb' | 'hardening-soil' | 'soft-soil'

interface YieldGraphsProps {
  modelType: MaterialModel
  sigma1: number
  sigma3: number
  cohesion: number
  frictionAngle: number
  maxStress: number
  p_p: number
  E_p: number
  stiffness: number // E for MC, E50 for HS
  E_ur_ref: number // Unloading-reloading for HS surfaces
  m?: number // Hardening Soil
  lambda?: number // Soft Soil
}

export function YieldGraphs({
  modelType,
  sigma1,
  sigma3,
  cohesion,
  frictionAngle,
  maxStress,
  p_p,
  E_p,
  stiffness,
  E_ur_ref,
  m,
  lambda,
}: YieldGraphsProps) {
  // Common Geotechnical Parameters
  const p_current = (sigma1 + 2 * sigma3) / 3
  const q_current = (sigma1 - sigma3)
  const phiRad = (frictionAngle * Math.PI) / 180

  // Mohr Circle Constants
  const r_mc = (sigma1 - sigma3) / 2
  const p_mc = sigma3 + r_mc

  // internal constants
  const M = (6 * Math.sin(phiRad)) / (3 - Math.sin(phiRad))
  const q0 = (6 * cohesion * Math.cos(phiRad)) / (3 - Math.sin(phiRad))
  const R_f = 0.9 // Failure ratio for HS

  // Determine actual max stress for domain scaling
  const actualMaxStress = Math.max(
    maxStress,
    sigma1,
    p_current,
    q_current * 2,
    p_p
  )

  // --- DATA GENERATION ---
  const dataPoints = 100
  const step = actualMaxStress / dataPoints

  // 1. Failure Envelope & HS surfaces
  const failureEnvelopeData = []
  for (let i = 0; i <= dataPoints; i++) {
    const stress = i * step
    const tau = cohesion + stress * Math.tan(phiRad)
    const q_limit = M * stress + q0

    let qa = null
    let yf = null
    if (modelType === 'hardening-soil') {
      qa = q_limit / R_f
      const p_ref = 100
      const E_ur = E_ur_ref * ((cohesion * Math.cos(phiRad) - sigma3 * Math.sin(phiRad)) / (cohesion * Math.cos(phiRad) + p_ref * Math.sin(phiRad))) ** m
      yf = (E_ur * E_p * q_limit) / (qa + E_ur * E_p)
    }

    failureEnvelopeData.push({
      sigma: stress,
      p: stress,
      tau,
      q: q_limit,
      qa,
      yf
    })
  }

  // 2. Mohr Circle
  const mohrCircleData = []
  for (let i = 0; i <= 100; i++) {
    const angle = (i / 100) * Math.PI
    const theta = Math.PI - angle
    const s = p_mc + r_mc * Math.cos(theta)
    const t = Math.sqrt(Math.max(0, r_mc ** 2 - Math.pow(s - p_mc, 2)))
    mohrCircleData.push({ sigma: s, mohrCircle: t })
  }

  // 3. Yield Surface (Cap / Ellipse)
  const yieldSurfaceData = []
  if (modelType === 'hardening-soil') {
    const q_cap_peak = p_p * 0.5
    for (let i = 0; i <= 100; i++) {
      const p_val = (i / 100) * p_p
      const q_ellipse = q_cap_peak * Math.sqrt(1 - Math.pow(p_val / p_p, 2))
      const q_env = M * p_val + q0
      const qa_env = q_env / R_f
      const p_ref = 100
      const E_ur = E_ur_ref * ((cohesion * Math.cos(phiRad) - sigma3 * Math.sin(phiRad)) / (cohesion * Math.cos(phiRad) + p_ref * Math.sin(phiRad))) ** m
      const yf_limit = (E_ur * E_p * q_env) / (qa_env + E_ur * E_p)
      yieldSurfaceData.push({
        p: p_val,
        yieldSurface: Math.min(q_ellipse, yf_limit),
        ghostSurface: q_ellipse
      })
    }
  } else if (modelType === 'soft-soil') {
    // Soft Soil Ellipse: q = M * sqrt( p * (p_p - p) )
    // Clipped by the M-line (Critical State Line)
    for (let i = 0; i <= 100; i++) {
      const p_val = (i / 100) * p_p
      const q_ellipse = M * Math.sqrt(Math.max(0, p_val * (p_p - p_val)))
      const q_limit = M * p_val + q0

      yieldSurfaceData.push({
        p: p_val,
        yieldSurface: Math.min(q_ellipse, q_limit),
        ghostSurface: q_ellipse
      })
    }
  }

  // 4. Stress-Strain Curve
  const stressStrainData = []
  const q_f_current = M * sigma3 + q0
  let maxStrain = 0.05 // 5% strain
  if (modelType === 'soft-soil') maxStrain = 0.2

  if (modelType === 'hardening-soil') {
    const q_a = q_f_current / R_f
    const Ei = (2 * stiffness) / (2 - R_f)
    for (let i = 0; i <= 100; i++) {
      const eps = (i / 100) * maxStrain
      const q_val = eps / (1 / Ei + eps / q_a)
      stressStrainData.push({ eps: eps * 100, q: q_val })
    }
  } else if (modelType === 'soft-soil') {
    // Soft Soil Stress-Strain (Logarithmic type)
    // dEps_v = lambda* * dp/p
    // For a simplified visual, we use a curve governed by lambda* and kappa*
    const p0 = Math.max(1, sigma3) // initial p
    for (let i = 0; i <= 100; i++) {
      const eps = (i / 100) * maxStrain
      // p = p0 * exp(eps / lambda*)
      const p_val = p0 * Math.exp(eps / (lambda * 2)) // simplified scaling
      const q_val = Math.min(q_f_current, M * (p_val - p0))
      stressStrainData.push({ eps: eps * 100, q: q_val })
    }
  } else {
    // Mohr-Coulomb
    for (let i = 0; i <= 100; i++) {
      const eps = (i / 100) * maxStrain
      let q_val = stiffness * eps
      if (q_val > q_f_current) q_val = q_f_current
      stressStrainData.push({ eps: eps * 100, q: q_val })
    }
  }

  return (
    <div className="flex flex-col xl:flex-row gap-4 h-full overflow-hidden">

      {/* Column 1: Stress-Strain Graph */}
      <div className="flex-1 min-h-0 flex flex-col gap-2 p-3 bg-white border border-neutral-200 rounded-md shadow-sm">
        <h3 className="text-sm font-semibold text-neutral-800 flex items-center gap-1 shrink-0">
          Stress-Strain Curve (<InlineMath math="q - \varepsilon" />)
        </h3>
        <div className="flex-1 w-full relative min-h-0 flex items-center justify-center">
          <div className="h-full w-full relative">
            <div className="absolute top-1/2 -left-6 -translate-y-1/2 -rotate-90 text-[10px] text-neutral-500">
              Deviatoric Stress (<InlineMath math="q" />) <InlineMath math="(kN/m^2)" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-neutral-500">
              Axial Strain (<InlineMath math="\varepsilon" /> %)
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stressStrainData} margin={{ top: 10, right: 10, left: 20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="eps" type="number" domain={[0, maxStrain * 100]} tick={{ fontSize: 10 }} />
                <YAxis type="number" tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="q" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Column 2: Invariants and Space Graphs */}
      <div className="flex-1 min-h-0 flex flex-col gap-4">
        {/* Top Graph: Tau - Sigma */}
        <div className="flex-1 min-h-0 flex flex-col gap-2 p-3 bg-white border border-neutral-200 rounded-md shadow-sm">
          <h3 className="text-sm font-semibold text-neutral-800 shrink-0">
            Mohr-Coulomb (<InlineMath math="\tau - \sigma" />)
          </h3>
          <div className="flex-1 w-full relative min-h-0 flex items-center justify-center">
            <div className="h-full w-full relative max-w-full" style={{ aspectRatio: '2 / 1' }}>
              <div className="absolute top-1/2 -left-6 -translate-y-1/2 -rotate-90 text-[10px] text-neutral-500 whitespace-nowrap">
                Shear Stress (<InlineMath math="\tau" />) <InlineMath math="(kN/m^2)" />
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-neutral-500 whitespace-nowrap">
                Normal Stress (<InlineMath math="\sigma" />) <InlineMath math="(kN/m^2)" />
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={failureEnvelopeData} margin={{ top: 10, right: 10, left: 15, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="sigma" type="number" domain={[0, actualMaxStress]} tick={{ fontSize: 10 }} />
                  <YAxis type="number" domain={[0, actualMaxStress / 2]} allowDataOverflow={true} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="linear" dataKey="tau" stroke="#2563eb" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line data={mohrCircleData} type="linear" dataKey="mohrCircle" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Graph: p - q */}
        <div className="flex-1 min-h-0 flex flex-col gap-2 p-3 bg-white border border-neutral-200 rounded-md shadow-sm">
          <h3 className="text-sm font-semibold text-neutral-800 shrink-0">
            <InlineMath math="p-q" />
          </h3>
          <div className="flex-1 w-full relative min-h-0 flex items-center justify-center">
            <div className="h-full w-full relative max-w-full" style={{ aspectRatio: '2 / 1' }}>
              <div className="absolute top-1/2 -left-8 -translate-y-1/2 -rotate-90 text-[10px] text-neutral-500 whitespace-nowrap">
                Deviatoric Stress (<InlineMath math="q" />) <InlineMath math="(kN/m^2)" />
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-neutral-500 whitespace-nowrap">
                Mean Stress (<InlineMath math="p" />) <InlineMath math="(kN/m^2)" />
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={failureEnvelopeData} margin={{ top: 10, right: 10, left: 15, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="p" type="number" domain={[0, actualMaxStress]} tick={{ fontSize: 10 }} />
                  <YAxis type="number" domain={[0, actualMaxStress / 2]} allowDataOverflow={true} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="linear" dataKey="q" stroke="#16a34a" strokeWidth={2} dot={false} isAnimationActive={false} />
                  {(modelType === 'hardening-soil' || modelType === 'soft-soil') && (
                    <>
                      {/* Ghost Surface (Theoretical Ellipse) */}
                      {modelType !== 'hardening-soil' && (
                        <Line data={yieldSurfaceData} type="monotone" dataKey="ghostSurface" stroke="#cbcbcbff" strokeWidth={1} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                      )}
                      {/* Active Surface (Clipped) */}
                      <Line data={yieldSurfaceData} type="monotone" dataKey="yieldSurface" stroke="#130bf5" strokeWidth={1.5} dot={false} isAnimationActive={false} />

                      {modelType === 'hardening-soil' && (
                        <>
                          <Line type="linear" dataKey="yf" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
                          <Line type="linear" dataKey="qa" stroke="#3a3226" strokeWidth={1} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                        </>
                      )}
                    </>
                  )}
                  <ReferenceDot x={p_current} y={q_current} r={5} fill="#ef4444" stroke="none" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
