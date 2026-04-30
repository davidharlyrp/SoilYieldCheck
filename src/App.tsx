import { useState } from "react"
import { YieldGraphs, type MaterialModel } from "./components/YieldGraphs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { InlineMath } from "react-katex"

function App() {
  // Material Model Type
  const [modelType, setModelType] = useState<MaterialModel>('hardening-soil')

  // Common Parameters
  const [cohesion, setCohesion] = useState<number>(20)
  const [frictionAngle, setFrictionAngle] = useState<number>(15)
  const [sigma1, setSigma1] = useState<number>(100)
  const [sigma3, setSigma3] = useState<number>(50)
  const [maxStress, setMaxStress] = useState<number>(500)

  // Stiffness Parameters
  const [E_mc, setE_mc] = useState<number>(24000)
  const [E_50, setE_50] = useState<number>(20000)
  const [E_ur, setE_ur] = useState<number>(60000)
  const [m, setM] = useState<number>(0.9)
  const [lambda, setLambda] = useState<number>(0.06) // Soft Soil
  const [E_p, setE_p] = useState<number>(0.01)
  const [p_p, setP_p] = useState<number>(600)

  return (
    <div className="h-screen bg-neutral-50 text-neutral-900 p-4 font-sans flex flex-col gap-4 overflow-hidden">
      {/* Header */}
      <header className="shrink-0 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold text-neutral-800">Soil Yield Surface</h1>
          <p className="text-sm text-neutral-500">Geotechnical Material Model Visualization</p>
        </div>

        {/* Model Selector Toggle */}
        <div className="flex bg-neutral-200 p-1 rounded-md">
          <button
            onClick={() => setModelType('mohr-coulomb')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${modelType === 'mohr-coulomb'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Mohr-Coulomb
          </button>
          <button
            onClick={() => setModelType('hardening-soil')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${modelType === 'hardening-soil'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Hardening Soil
          </button>
          <button
            onClick={() => setModelType('soft-soil')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${modelType === 'soft-soil'
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Soft Soil
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-4">

        {/* Left Column: Controls */}
        <Card className="shrink-0 w-[480px] flex flex-col rounded-md shadow-sm border-neutral-200 overflow-hidden">
          <CardHeader className="p-3 pb-0 shrink-0">
            <CardTitle className="text-base font-medium">Parameters</CardTitle>
          </CardHeader>
          <CardContent className="p-3 flex-1 overflow-y-auto flex flex-col gap-8 scrollbar-thin">

            {/* Group: State & Control */}
            <div className="flex flex-col gap-4">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Stress State & Range</h4>
              <div className="grid grid-cols-2 gap-4">
                {/* Sigma 1 */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-[11px] font-medium text-neutral-600"><InlineMath math="\sigma_1" /> <InlineMath math="(kN/m^2)" /></Label>
                    <Input type="number" value={sigma1} onChange={(e) => setSigma1(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                  </div>
                  <Slider value={[sigma1]} min={0} max={1000} step={1} onValueChange={(vals: any) => setSigma1(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                </div>
                {/* Sigma 3 */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-[11px] font-medium text-neutral-600"><InlineMath math="\sigma_3" /> <InlineMath math="(kN/m^2)" /></Label>
                    <Input type="number" value={sigma3} onChange={(e) => setSigma3(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                  </div>
                  <Slider value={[sigma3]} min={0} max={1000} step={1} onValueChange={(vals: any) => setSigma3(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                </div>
              </div>
              {/* Max Range */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <Label className="text-[11px] font-medium text-neutral-600">Plot Range <InlineMath math="(kN/m^2)" /></Label>
                  <Input type="number" value={maxStress} onChange={(e) => setMaxStress(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                </div>
                <Slider value={[maxStress]} min={100} max={2000} step={50} onValueChange={(vals: any) => setMaxStress(Array.isArray(vals) ? vals[0] : (vals ?? 100))} />
              </div>
            </div>

            {/* Group: Strength Parameters (Common) */}
            <div className="flex flex-col gap-4">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Strength Parameters</h4>
              <div className="grid grid-cols-2 gap-4">
                {/* Cohesion */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-[11px] font-medium text-neutral-600">Cohesion, <InlineMath math="c" /><InlineMath math="(kN/m^2)" /></Label>
                    <Input type="number" value={cohesion} onChange={(e) => setCohesion(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                  </div>
                  <Slider value={[cohesion]} min={0} max={200} step={1} onValueChange={(vals: any) => setCohesion(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                </div>
                {/* Friction Angle */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-[11px] font-medium text-neutral-600">Friction, <InlineMath math="\phi" /><InlineMath math="(^{\circ})" /></Label>
                    <Input type="number" value={frictionAngle} onChange={(e) => setFrictionAngle(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                  </div>
                  <Slider value={[frictionAngle]} min={0} max={45} step={0.5} onValueChange={(vals: any) => setFrictionAngle(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                </div>
              </div>
            </div>

            {/* Group: Stiffness Parameters */}
            <div className="flex flex-col gap-4">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Stiffness Parameters</h4>
              {modelType === 'mohr-coulomb' && (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-[11px] font-medium text-neutral-600">Young's Modulus, <InlineMath math="E" /> <InlineMath math="(kN/m^2)" /></Label>
                    <Input type="number" value={E_mc} onChange={(e) => setE_mc(Number(e.target.value))} className="w-20 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                  </div>
                  <Slider value={[E_mc]} min={1000} max={100000} step={1000} onValueChange={(vals: any) => setE_mc(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                </div>
              )}
              {modelType === 'hardening-soil' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-medium text-neutral-600">Secant Modulus, <InlineMath math="E_{50}" /> <InlineMath math="(kN/m^2)" /></Label>
                      <Input type="number" value={E_50} onChange={(e) => setE_50(Number(e.target.value))} className="w-20 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                    </div>
                    <Slider value={[E_50]} min={1000} max={100000} step={1000} onValueChange={(vals: any) => setE_50(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-medium text-neutral-600">Unloading Modulus, <InlineMath math="E_{ur}^{ref}" /> <InlineMath math="(kN/m^2)," /> <InlineMath math="p_{ref}=100kpa" /> <InlineMath math="\sigma_3'=\sigma_3" /></Label>
                      <Input type="number" value={E_ur} onChange={(e) => setE_ur(Number(e.target.value))} className="w-20 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                    </div>
                    <Slider value={[E_ur]} min={1000} max={200000} step={1000} onValueChange={(vals: any) => setE_ur(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-medium text-neutral-600">Power Law, <InlineMath math="m" /></Label>
                      <Input type="number" value={m} onChange={(e) => setM(Number(e.target.value))} className="w-20 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                    </div>
                    <Slider value={[m]} min={0.5} max={1} step={0.01} onValueChange={(vals: any) => setM(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                  </div>
                </div>
              )}
              {modelType === 'soft-soil' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-medium text-neutral-600">Comp. Index, <InlineMath math="\lambda^*" /></Label>
                      <Input type="number" value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-20 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                    </div>
                    <Slider value={[lambda]} min={0.01} max={0.5} step={0.01} onValueChange={(vals: any) => setLambda(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                  </div>
                </div>
              )}
            </div>

            {/* Group: Hardening Soil Specific (Conditional) */}
            {(modelType === 'hardening-soil' || modelType === 'soft-soil') && (
              <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <h4 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Hardening Specifics</h4>

                <div className="grid grid-cols-1 gap-4">
                  {/* Preconsolidation p_p */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-medium text-neutral-600">Precon. Pressure <InlineMath math="p_p" /><InlineMath math="(kN/m^2)" /></Label>
                      <Input type="number" value={p_p} onChange={(e) => setP_p(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                    </div>
                    <Slider value={[p_p]} min={0} max={1000} step={1} onValueChange={(vals: any) => setP_p(Array.isArray(vals) ? vals[0] : (vals ?? 0))} />
                  </div>

                  {modelType === 'hardening-soil' && (
                    // Plastic Strain E_p
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-[11px] font-medium text-neutral-600">Plastic Strain, <InlineMath math="\epsilon_p" /></Label>
                        <Input type="number" value={E_p} onChange={(e) => setE_p(Number(e.target.value))} className="w-16 h-6 text-[11px] px-1 rounded-sm border-neutral-200" />
                      </div>
                      <Slider value={[E_p]} min={0.0001} max={0.01} step={0.0001} onValueChange={(vals: any) => setE_p(Array.isArray(vals) ? vals[0] : (vals ?? 0.0001))} />
                    </div>
                  )}
                </div>
              </div>
            )}

          </CardContent>
        </Card>

        {/* Right Column: Graphs */}
        <div className="flex-1 min-w-0 min-h-0">
          <YieldGraphs
            modelType={modelType}
            sigma1={sigma1}
            sigma3={sigma3}
            cohesion={cohesion}
            frictionAngle={frictionAngle}
            maxStress={maxStress}
            p_p={p_p}
            E_p={E_p}
            stiffness={modelType === 'mohr-coulomb' ? E_mc : E_50}
            E_ur_ref={E_ur}
            m={m}
            lambda={lambda}
          />
        </div>

      </div>
    </div>
  )
}

export default App
