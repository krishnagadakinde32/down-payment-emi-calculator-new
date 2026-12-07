import { useMemo, useState } from 'react'
import { Calculator, CarFront, ChartNoAxesCombined, Clock3, GitCompareArrows, IndianRupee, Percent, Wallet } from 'lucide-react'

type Tab = 'emi' | 'down' | 'rate' | 'tenure' | 'compare'
const money = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0)
const num = (v: string) => Math.max(0, Number(v) || 0)
const emiFor = (p: number, annualRate: number, months: number) => {
  if (months <= 0) return 0
  const r = annualRate / 1200
  return r === 0 ? p / months : p * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1)
}
function Field({ label, value, onChange, suffix, min = 0 }: {label: string, value: string, onChange: (v:string)=>void, suffix?: string, min?: number}) {
  return <label className="field"><span>{label}</span><div className="input-wrap">{suffix && <b>{suffix}</b>}<input type="number" min={min} value={value} onChange={e=>onChange(e.target.value)} /></div></label>
}
function Result({ label, value, highlight=false }: {label:string, value:string, highlight?:boolean}) {
  return <div className={`result ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}</strong></div>
}
export default function App() {
  const [tab, setTab] = useState<Tab>('emi')
  const [principal, setPrincipal] = useState('800000')
  const [rate, setRate] = useState('10')
  const [years, setYears] = useState('5')
  const [monthsExtra, setMonthsExtra] = useState('0')
  const [days, setDays] = useState('0')
  const [price, setPrice] = useState('1000000')
  const [down, setDown] = useState('200000')
  const [compareP, setCompareP] = useState('800000')
  const [rate2, setRate2] = useState('11')
  const [tenure2, setTenure2] = useState('5')
  const [targetEmi, setTargetEmi] = useState('17000')

  const months = num(years) * 12 + num(monthsExtra) + num(days) / 30
  const p = num(principal), r = num(rate)
  const emi = useMemo(()=>emiFor(p,r,months),[p,r,months])
  const total = emi * months
  const interest = Math.max(0,total-p)
  const loan = Math.max(0,num(price)-num(down))
  const downPct = num(price)>0 ? num(down)/num(price)*100 : 0
  const downEmi = emiFor(loan,r,months)
  const compareA = emiFor(num(compareP),r,months)
  const compareB = emiFor(num(compareP),num(rate2),num(tenure2)*12)
  const impliedRate = useMemo(()=>{
    if (p<=0 || months<=0 || num(targetEmi)<=p/months) return 0
    let lo=0, hi=100
    for(let i=0;i<100;i++){ const mid=(lo+hi)/2; if(emiFor(p,mid,months)>num(targetEmi)) hi=mid; else lo=mid }
    return (lo+hi)/2
  },[p,months,targetEmi])

  const tabs = [
    {id:'emi' as Tab,label:'EMI',icon:Calculator},
    {id:'down' as Tab,label:'Down payment',icon:Wallet},
    {id:'rate' as Tab,label:'Interest rate',icon:Percent},
    {id:'tenure' as Tab,label:'Tenure',icon:Clock3},
    {id:'compare' as Tab,label:'Compare',icon:GitCompareArrows}
  ]
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand-icon"><Calculator size={23}/></div>
      <div><p className="eyebrow">SMART LOAN PLANNER</p><h1>Down Payment <span>EMI Calculator</span></h1></div>
    </header>
    <section className="hero">
      <div className="hero-copy"><span className="pill">SIMPLE • FAST • FREE</span><h2>Plan your loan<br/><em>with confidence.</em></h2><p>Calculate your monthly EMI, down payment, interest and loan duration in one place.</p></div>
      <div className="hero-art"><div className="art-circle"><IndianRupee size={48}/></div><div className="art-mini">₹ EMI<br/><b>Planner</b></div></div>
    </section>
    <nav className="tabs" aria-label="Calculator tools">
      {tabs.map(t=>{const Icon=t.icon;return <button key={t.id} className={tab===t.id?'active':''} onClick={()=>setTab(t.id)}><Icon size={17}/><span>{t.label}</span></button>})}
    </nav>
    <section className="workspace">
      <div className="section-heading"><div><p className="eyebrow">CALCULATOR</p><h2>{tabs.find(t=>t.id===tab)?.label} calculator</h2></div><span className="live-dot">● Ready</span></div>
      {tab==='emi' && <>
        <div className="form-grid"><Field label="Loan amount" value={principal} onChange={setPrincipal} suffix="₹"/><Field label="Annual interest rate" value={rate} onChange={setRate} suffix="%"/><Field label="Years" value={years} onChange={setYears}/><Field label="Extra months" value={monthsExtra} onChange={setMonthsExtra}/><Field label="Extra days" value={days} onChange={setDays}/></div>
        <div className="result-panel"><p className="eyebrow">YOUR MONTHLY PAYMENT</p><strong className="big-number">{money(emi)}</strong><div className="result-grid"><Result label="Principal amount" value={money(p)}/><Result label="Total interest" value={money(interest)}/><Result label="Total payment" value={money(total)} highlight/></div></div>
      </>}
      {tab==='down' && <>
        <div className="form-grid"><Field label="Vehicle / property price" value={price} onChange={setPrice} suffix="₹"/><Field label="Down payment" value={down} onChange={setDown} suffix="₹"/><Field label="Annual interest rate" value={rate} onChange={setRate} suffix="%"/><Field label="Years" value={years} onChange={setYears}/><Field label="Extra months" value={monthsExtra} onChange={setMonthsExtra}/></div>
        <div className="result-panel"><p className="eyebrow">LOAN SUMMARY</p><strong className="big-number">{money(loan)}</strong><p className="muted">Loan amount after down payment</p><div className="progress"><i style={{width:`${Math.min(100,downPct)}%`}}/></div><div className="result-grid"><Result label="Down payment" value={`${money(num(down))} (${downPct.toFixed(1)}%)`}/><Result label="Estimated EMI" value={money(downEmi)} highlight/><Result label="Total loan payment" value={money(downEmi*months)}/></div></div>
      </>}
      {tab==='rate' && <>
        <div className="form-grid"><Field label="Loan amount" value={principal} onChange={setPrincipal} suffix="₹"/><Field label="Monthly EMI you can pay" value={targetEmi} onChange={setTargetEmi} suffix="₹"/><Field label="Years" value={years} onChange={setYears}/><Field label="Extra months" value={monthsExtra} onChange={setMonthsExtra}/></div>
        <div className="result-panel"><p className="eyebrow">ESTIMATED ANNUAL INTEREST RATE</p><strong className="big-number">{impliedRate.toFixed(2)}%</strong><p className="muted">Estimated from the loan amount, EMI and duration.</p><div className="result-grid"><Result label="Loan amount" value={money(p)}/><Result label="Monthly EMI" value={money(num(targetEmi))}/></div></div>
      </>}
      {tab==='tenure' && <>
        <div className="form-grid"><Field label="Loan amount" value={principal} onChange={setPrincipal} suffix="₹"/><Field label="Annual interest rate" value={rate} onChange={setRate} suffix="%"/><Field label="Monthly EMI" value={targetEmi} onChange={setTargetEmi} suffix="₹"/></div>
        <TenureResult principal={p} annualRate={r} payment={num(targetEmi)}/>
      </>}
      {tab==='compare' && <>
        <div className="form-grid"><Field label="Loan amount" value={compareP} onChange={setCompareP} suffix="₹"/><Field label="Option A interest rate" value={rate} onChange={setRate} suffix="%"/><Field label="Option A years" value={years} onChange={setYears}/><Field label="Option B interest rate" value={rate2} onChange={setRate2} suffix="%"/><Field label="Option B years" value={tenure2} onChange={setTenure2}/></div>
        <div className="compare-cards"><div><span>OPTION A</span><b>{money(compareA)}</b><small>Monthly EMI</small></div><div><span>OPTION B</span><b>{money(compareB)}</b><small>Monthly EMI</small></div></div><div className="saving"><ChartNoAxesCombined size={20}/><span>{compareA>compareB?`Option B EMI is lower by ${money(compareA-compareB)} per month`:`Option A EMI is lower by ${money(compareB-compareA)} per month`}</span></div>
      </>}
    </section>
    <footer><div className="footer-icon"><CarFront size={18}/></div><span>Make informed borrowing decisions.</span><small>For estimates only • Verify lender terms</small></footer>
  </main>
}
function TenureResult({principal,annualRate,payment}:{principal:number,annualRate:number,payment:number}) {
  let balance=principal, count=0
  const monthlyRate=annualRate/1200
  if(payment>0 && (monthlyRate===0 || payment>principal*monthlyRate)) {
    while(balance>0 && count<1200) { const interest=balance*monthlyRate; balance-=payment-interest; count++ }
  }
  const valid=count>0 && count<1200
  const y=valid?Math.floor(count/12):0, m=valid?count%12:0
  return <div className="result-panel"><p className="eyebrow">ESTIMATED REPAYMENT TIME</p><strong className="big-number">{valid?`${y} yr ${m} mo`:'Not calculable'}</strong><p className="muted">{valid?`Approximately ${count} monthly payments.`:'Increase the EMI so it is greater than the monthly interest.'}</p><div className="result-grid"><Result label="Loan amount" value={money(principal)}/><Result label="Monthly EMI" value={money(payment)}/></div></div>
}
